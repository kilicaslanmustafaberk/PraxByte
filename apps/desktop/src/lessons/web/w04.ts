/** W04 Kutu modeli: içerik, iç boşluk, kenarlık, dış boşluk ve boyut hesabı. */
import {
  bolum,
  css,
  ders,
  dersler,
  ogren,
  pick,
  sayfa,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("w04-kutu-modeli", {
    neden:
      "Tarayıcı her öğeyi bir kutu olarak yerleştirir. Kutunun gerçek genişliğini hesaplayamazsan yan yana sığması gereken iki parça alt alta düşer.",
    nerede: "Kartlar, düğmeler, sütunlar; boyutu ve boşluğu olan her şey.",
    hedefler: [
      "İçerik, padding, border ve margin katmanlarını sırayla gösterir.",
      "Kutunun ekranda kapladığı genişliği hesaplar.",
    ],
    on: ["w03-css-kurali"],
    sure: 35,
    zorluk: 2,
    giris: [
      sayfa(
        "Dört katman",
        [
          "İçten dışa: içerik, iç boşluk (padding), kenarlık (border), dış boşluk (margin). Arka plan rengi iç boşluğu da boyar; dış boşluk her zaman saydamdır.",
          "“Laboratuvarda aç” düğmesine bas. Orada “Sayfadan öğe seç”e basıp kutuya tıklarsan katmanların ölçülerini görürsün.",
        ],
        {
          html: '<div class="kart">Kart</div>\n<div class="kart">İkinci kart</div>',
          css: ".kart {\n  width: 200px;\n  margin: 16px;\n  padding: 20px;\n  border: 5px solid #17531b;\n  background: #e4f0e2;\n}",
          ac: "css",
        },
        [
          [".kart", "g", 250],
          [".kart", "margin-top", "16px"],
        ],
      ),
      sayfa(
        "width neyin genişliği?",
        "Olağan durumda width yalnız içeriğin genişliğidir. Yukarıdaki kart 200 değil, 200 + 20 + 20 + 5 + 5 = 250 piksel yer kaplar. box-sizing: border-box ile width, kenarlık dahil toplam genişlik olur.",
        {
          html: '<div class="kutu">content-box: 250</div>\n<div class="kutu sinir">border-box: 200</div>',
          css: ".kutu {\n  width: 200px;\n  margin-bottom: 8px;\n  padding: 20px;\n  border: 5px solid #1a5aa8;\n}\n.sinir {\n  box-sizing: border-box;\n}",
          ac: "css",
        },
        [
          [".kutu", "g", 250],
          [".sinir", "g", 200],
        ],
      ),
      bolum(
        "Dört kenarı kısa yazmak",
        "padding ve margin birden dörde kadar değer alır. Dört değer saat yönünde okunur.",
        tablo(
          ["Yazım", "Üst", "Sağ", "Alt", "Sol"],
          ["10px", "10", "10", "10", "10"],
          ["10px 20px", "10", "20", "10", "20"],
          ["10px 20px 30px", "10", "20", "30", "20"],
          ["10px 20px 30px 40px", "10", "20", "30", "40"],
        ),
      ),
    ],
    ayrinti: [
      sayfa(
        "Dış boşluklar birleşir",
        "Alt alta duran iki bloğun dikey dış boşlukları toplanmaz; büyük olan geçerli olur. Aşağıda 30 ile 20 birleşir ve arada 30 piksel kalır.",
        {
          html: '<div class="a">A</div>\n<div class="b">B</div>',
          css: ".a {\n  height: 40px;\n  margin-bottom: 30px;\n  background: #e4f0e2;\n}\n.b {\n  height: 40px;\n  margin-top: 20px;\n  background: #dfe8f5;\n}",
          ac: "css",
        },
        [
          [".a", "y", 8],
          [".b", "y", 78],
        ],
      ),
      sayfa(
        "Taşan içerik",
        "Yüksekliği sabit kutuya sığmayan yazı dışarı taşar. overflow: auto gerektiğinde kaydırma çubuğu koyar. Çoğu durumda en iyisi yükseklik vermemektir; kutu içeriğe göre uzar.",
        {
          html: '<div class="dar">Bu kutunun yüksekliği sabit olduğu için uzun metin içine sığmaz ve kaydırma çubuğu gerekir.</div>',
          css: ".dar {\n  width: 160px;\n  height: 60px;\n  overflow: auto;\n  border: 1px solid #767f76;\n}",
          ac: "css",
        },
        [[".dar", "h", 62]],
      ),
      sayfa(
        "Yuvarlak köşe ve gölge",
        [
          "border-radius köşeleri yuvarlar. Değer büyüdükçe köşe yumuşar; kare bir kutuda 50% yazınca daire olur.",
          "box-shadow kutunun arkasına gölge koyar. Değerlerin sırası: yana kayma, aşağı kayma, bulanıklık, renk. İkisi de yalnız görünümü değiştirir: kutunun ölçüsü ve komşularının yeri aynı kalır.",
        ],
        {
          html: '<div class="kart">Kart</div>\n<div class="daire"></div>',
          css: ".kart {\n  width: 160px;\n  height: 60px;\n  margin-bottom: 20px;\n  border-radius: 12px;\n  box-shadow: 0 4px 10px #9aa39a;\n  background: #e4f0e2;\n}\n.daire {\n  width: 60px;\n  height: 60px;\n  border-radius: 50%;\n  background: #17531b;\n}",
          ac: "css",
        },
        [
          [".kart", "h", 60],
          [".kart", "border-top-left-radius", "12px"],
          [".daire", "y", 88],
        ],
      ),
      bolum(
        "Yaygın başlangıç satırı",
        "Birçok proje CSS dosyasına *, *::before, *::after { box-sizing: border-box; } ile başlar. Böylece width yazınca kutunun gerçek genişliğini yazmış olursun.",
      ),
    ],
    terimler: [
      [
        "kutu modeli",
        "box model",
        "Öğenin içerik, iç boşluk, kenarlık ve dış boşluktan oluşan yapısı.",
      ],
      ["iç boşluk", "padding", "İçerik ile kenarlık arasındaki boşluk."],
      ["kenarlık", "border", "İç boşluğun çevresindeki çizgi."],
      ["dış boşluk", "margin", "Kutunun komşularıyla arasındaki boşluk."],
      [
        "kutu ölçme biçimi",
        "box-sizing",
        "width değerinin neyi ölçtüğünü belirleyen özellik.",
      ],
    ],
    hatalar: [
      [
        "width: 100% yazıp padding eklemek.",
        "Toplam genişlik %100'ü aşar ve sayfa yana kayar.",
        "box-sizing: border-box kullan ya da width yazma.",
      ],
      [
        "İki kutu arasında iki margin'in toplanacağını sanmak.",
        "Dikey dış boşluklar birleşir; büyük olan kalır.",
        "Boşluğu tek yönden ver ya da flex/grid içinde gap kullan.",
      ],
    ],
    gercek: [
      "Düğmenin tıklanabilir alanı padding ile büyütülür; margin yalnız komşusunu uzaklaştırır, tıklanan alanı büyütmez.",
    ],
    kavram: [
      {
        s: "Kartın arka plan rengi hangi katmana kadar uzanır?",
        d: "Kenarlığa kadar; dış boşluk saydamdır",
        y: {
          "Yalnız yazının arkasına": "Arka plan iç boşluğu da boyar.",
          "Dış boşluğun sonuna": "margin her zaman saydamdır.",
          "Komşu öğeye": "Arka plan öğenin kendi kutusunda kalır.",
        },
        n: "padding boyanır, margin boyanmaz.",
        i: "Hangi boşluk kutunun içindedir?",
      },
      {
        s: "Düğmenin tıklanan alanını büyütmek için hangisi artırılır?",
        d: "padding",
        y: {
          margin: "Dış boşluk düğmenin parçası değildir; tıklanmaz.",
          "line-height: 0": "Yazı satırını daraltır.",
          color: "Yalnız yazı rengini değiştirir.",
        },
        n: "İç boşluk kutunun içindedir ve tıklanır.",
        i: "Kutunun içindeki boşluğu düşün.",
      },
      {
        s: "padding: 5px 15px yazılınca sol iç boşluk kaç olur?",
        d: "15 piksel",
        y: {
          "5 piksel": "İlk değer üst ve alt içindir.",
          "20 piksel": "Değerler toplanmaz.",
          "0 piksel": "İkinci değer hem sağ hem sol içindir.",
        },
        n: "İki değerde sıra: üst ve alt, sağ ve sol.",
        i: "İlk değer dikey, ikinci değer yatay.",
      },
    ],
    olcu: [
      (r) => {
        const w = pick(r, [150, 200, 240]);
        const p = pick(r, [10, 15, 20]);
        const b = pick(r, [1, 2, 5]);
        return {
          s: "Kutu ekranda kaç piksel genişlik kaplar? (Dış boşluğu sayma.)",
          html: '<div class="kutu">Kutu</div>',
          css: `.kutu {\n  width: ${w}px;\n  padding: ${p}px;\n  border: ${b}px solid black;\n}`,
          a: "Genişlik (piksel)",
          o: [".kutu", "g", w + 2 * p + 2 * b],
          n: `${w} + 2 × ${p} + 2 × ${b} = ${w + 2 * p + 2 * b}.`,
          i: "İç boşluk ve kenarlık iki tarafta da vardır.",
          t: [
            [w, "width yalnız içeriğin genişliğidir."],
            [w + p + b, "Boşluk ve kenarlık hem solda hem sağda var."],
            [w + 2 * p, "Kenarlığı da ekle."],
          ],
        };
      },
      (r) => {
        const w = pick(r, [180, 220, 300]);
        const p = pick(r, [12, 16, 24]);
        return {
          s: "box-sizing değişti. Kutu kaç piksel genişlik kaplar?",
          html: '<div class="kutu">Kutu</div>',
          css: `.kutu {\n  box-sizing: border-box;\n  width: ${w}px;\n  padding: ${p}px;\n  border: 4px solid black;\n}`,
          a: "Genişlik (piksel)",
          o: [".kutu", "g", w],
          n: `border-box ile width toplam genişliktir: ${w}. İçeriğe ${w - 2 * p - 8} piksel kalır.`,
          i: "border-box'ta width neyi ölçüyordu?",
          t: [
            [w + 2 * p + 8, "Bu, content-box hesabı."],
            [w - 2 * p - 8, "Bu, içeriğe kalan genişlik."],
          ],
        };
      },
      (r) => {
        const [a, b] = pick(r, [
          [30, 20],
          [12, 40],
          [25, 10],
        ]) as [number, number];
        const h = 50;
        return {
          s: "İki kutunun arasında kaç piksel boşluk kalır? Yanıt olarak ikinci kutunun üst kenarının sayfanın üstünden uzaklığını yaz. (body'nin 8 piksel dış boşluğu var; ilk kutu 8'de başlar ve 50 piksel yüksek.)",
          html: '<div class="a">A</div>\n<div class="b">B</div>',
          css: `.a {\n  height: ${h}px;\n  margin-bottom: ${a}px;\n}\n.b {\n  margin-top: ${b}px;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: [".b", "y", 8 + h + Math.max(a, b)],
          n: `Dikey dış boşluklar birleşir, büyük olan kalır: 8 + ${h} + ${Math.max(a, b)} = ${8 + h + Math.max(a, b)}.`,
          i: "Alt alta iki margin toplanır mı?",
          t: [
            [8 + h + a + b, "Dış boşluklar toplanmaz; büyük olan geçerlidir."],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "width, iç boşluk ve kenarlık dahil toplam genişliği versin.",
        alan: "css",
        yan: '<div class="k">Kutu</div>',
        k: ".k {\n  ___: border-box;\n  width: 300px;\n  padding: 30px;\n}",
        a: [["box-sizing"]],
        o: [[".k", "g", 300]],
        n: "box-sizing kutunun nasıl ölçüleceğini söyler.",
        i: "“Kutu” ve “boyutlandırma” sözcükleri, araya kısa çizgi.",
      },
      {
        s: "Yazı ile kenarlık arasına 12 piksel boşluk koy.",
        alan: "css",
        yan: '<p class="k">Metin</p>',
        k: ".k {\n  border: 1px solid black;\n  ___: 12px;\n}",
        a: [["padding"]],
        o: [[".k", "padding-left", "12px"]],
        n: "Kenarlığın içindeki boşluk padding'dir.",
        i: "Boşluk kenarlığın içinde mi, dışında mı?",
        t: [[0, ["margin"], "margin kenarlığın dışındadır."]],
      },
      {
        s: "Üst ve alt 10, sağ ve sol 24 piksel iç boşluk ver.",
        alan: "css",
        yan: "<button>Tamam</button>",
        k: "button {\n  padding: ___ ___;\n}",
        a: [["10px"], ["24px"]],
        o: [
          ["button", "padding-top", "10px"],
          ["button", "padding-left", "24px"],
        ],
        n: "İki değerde ilki dikey, ikincisi yataydır.",
        i: "Önce üst ve alt.",
        t: [[0, ["24px"], "İlk değer üst ve alt içindir."]],
      },
    ],
    kaynaklar: [
      ogren("Styling_basics/Box_model", "Kutu modeli"),
      css("Properties/box-sizing", "box-sizing"),
    ],
  }),
  ders("w04-blok-ve-satirici", {
    neden:
      "Bazı öğeler alt alta dizilir, bazıları yazının içinde yan yana durur. Bu farkı bilmeyince “genişlik verdim ama değişmedi” dersin.",
    nerede: "Metin içi etiketler, menü bağlantıları, gizlenip açılan bölümler.",
    hedefler: [
      "block, inline ve inline-block davranışını ayırır.",
      "Öğeyi gizleme yollarının farkını söyler.",
    ],
    on: ["w04-kutu-modeli"],
    sure: 25,
    zorluk: 2,
    giris: [
      sayfa(
        "Blok ve satır içi",
        "Blok öğe (p, div, h1) bulunduğu satırın tamamını kaplar. Satır içi öğe (a, span, strong) yalnız içeriği kadar yer kaplar ve width ile height değerlerini dikkate almaz.",
        {
          html: '<div class="b">Blok: satırın tamamı</div>\n<span class="s">Satır içi</span>\n<span class="s">yan yana</span>',
          css: ".b,\n.s {\n  background: #e4f0e2;\n  border: 1px solid #17531b;\n}\n.s {\n  width: 300px;\n}",
          ac: "css",
        },
        [
          [".b", "g", 584],
          [".s", "display", "inline"],
        ],
      ),
      sayfa(
        "inline-block",
        "inline-block yazı gibi yan yana durur ama genişlik, yükseklik ve dikey boşluk kabul eder. Etiketler ve küçük düğmeler için uygundur.",
        {
          html: '<a class="etiket" href="#a">HTML</a>\n<a class="etiket" href="#a">CSS</a>',
          css: ".etiket {\n  display: inline-block;\n  width: 100px;\n  padding: 6px;\n  background: #dfe8f5;\n  text-align: center;\n}",
          ac: "css",
        },
        [[".etiket", "g", 112]],
      ),
      sayfa(
        "Gizlemek",
        "display: none öğeyi yerinden de kaldırır. visibility: hidden görünmez yapar ama yeri boş kalır. İkisini de ekran okuyucu okumaz.",
        {
          html: '<p>Bir</p>\n<p class="yok">İki</p>\n<p class="gizli">Üç</p>\n<p>Dört</p>',
          css: ".yok {\n  display: none;\n}\n.gizli {\n  visibility: hidden;\n}",
          ac: "css",
        },
        [
          [".yok", "h", 0],
          [".gizli", "visibility", "hidden"],
        ],
      ),
    ],
    ayrinti: [
      sayfa(
        "Ortalamak",
        "Yazıyı ortalamak için text-align: center, genişliği belli bir bloğu ortalamak için margin: 0 auto kullanılır. auto, kalan boşluğu iki tarafa eşit böler.",
        {
          html: '<div class="orta">Ortadayım</div>',
          css: ".orta {\n  width: 200px;\n  margin: 0 auto;\n  background: #fff3c4;\n  text-align: center;\n}",
          ac: "css",
        },
        [[".orta", "x", 200]],
      ),
    ],
    terimler: [
      [
        "blok öğe",
        "block element",
        "Satırın tamamını kaplayan ve alt alta dizilen öğe.",
      ],
      [
        "satır içi öğe",
        "inline element",
        "Yazının içinde akan, içeriği kadar yer kaplayan öğe.",
      ],
      [
        "gösterim biçimi",
        "display",
        "Öğenin nasıl yerleşeceğini belirleyen özellik.",
      ],
    ],
    hatalar: [
      [
        "span ya da a öğesine width vermek.",
        "Satır içi öğe genişliği dikkate almaz.",
        "display: inline-block ya da block yap.",
      ],
      [
        "Genişlik vermeden margin: 0 auto yazmak.",
        "Blok zaten satırı doldurur; ortalanacak boşluk kalmaz.",
        "Önce width ya da max-width ver.",
      ],
    ],
    gercek: [
      "Açılır menüler kapalıyken display: none durumundadır; açılınca block ya da flex olur.",
    ],
    kavram: [
      {
        s: "Bir span öğesine width: 200px yazdın, değişmedi. Neden?",
        d: "span satır içi bir öğedir",
        y: {
          "width yalnız resimlere uygulanır": "Bloklara da uygulanır.",
          "span'ın sınıfı yok": "Sınıf gerekmez; öğe adıyla da seçilir.",
          "px geçersiz birim": "px geçerlidir.",
        },
        n: "Satır içi öğeler width değerini dikkate almaz; inline-block yapılabilir.",
        i: "span'ın hazır display değeri nedir?",
      },
      {
        s: "Öğe görünmesin ama yeri boş kalsın. Hangisi?",
        d: "visibility: hidden",
        y: {
          "display: none": "Bu, yeri de kaldırır.",
          "display: inline": "Öğe görünmeye devam eder.",
          "width: 0": "Yazı yine taşarak görünür.",
        },
        n: "visibility yerleşimi değiştirmez.",
        i: "“Görünürlük” sözcüğünün İngilizcesi.",
      },
      {
        s: "Hangisi başlangıçta satırın tamamını kaplar?",
        d: "p",
        y: {
          a: "a satır içidir.",
          strong: "strong satır içidir.",
          span: "span satır içidir.",
        },
        n: "Paragraf blok öğedir.",
        i: "Hangisi her zaman yeni satırda başlar?",
      },
    ],
    olcu: [
      (r) => {
        const w = pick(r, [100, 120, 140]);
        const p = pick(r, [5, 10, 12]);
        return {
          s: "Etiketin kapladığı genişlik kaç pikseldir?",
          html: '<span class="e">Yeni</span>',
          css: `.e {\n  display: inline-block;\n  width: ${w}px;\n  padding: ${p}px;\n}`,
          a: "Genişlik (piksel)",
          o: [".e", "g", w + 2 * p],
          n: `inline-block genişliği kabul eder: ${w} + 2 × ${p} = ${w + 2 * p}.`,
          i: "Kutu modeli burada da geçerli.",
          t: [[w, "İç boşluğu iki yandan ekle."]],
        };
      },
      (r) => {
        const w = pick(r, [200, 300, 400]);
        return {
          s: "Sayfa 600 piksel ve body'nin dış boşluğu 0. Kutunun solunda kaç piksel boşluk kalır?",
          html: '<div class="k">Kutu</div>',
          css: `body {\n  margin: 0;\n}\n.k {\n  width: ${w}px;\n  margin: 0 auto;\n}`,
          a: "Soldan uzaklık (piksel)",
          o: [".k", "x", (600 - w) / 2],
          n: `Kalan ${600 - w} piksel iki yana eşit bölünür: ${(600 - w) / 2}.`,
          i: "Kalan boşluğu bul, ikiye böl.",
          t: [
            [600 - w, "Boşluk iki tarafa bölünür."],
            [0, "auto kutuyu ortalar."],
          ],
        };
      },
      (r) => {
        const h = pick(r, [30, 40, 50]);
        return {
          s: "body'nin dış boşluğu 0, her satır aynı yükseklikte. Üçüncü div üstten kaç piksel uzaktadır?",
          html: '<div>Bir</div>\n<div class="yok">İki</div>\n<div id="uc">Üç</div>',
          css: `body {\n  margin: 0;\n}\ndiv {\n  height: ${h}px;\n}\n.yok {\n  display: none;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: ["#uc", "y", h],
          n: `display: none olan kutu yer kaplamaz; üstte yalnız ilk kutu vardır: ${h}.`,
          i: "Gizlenen kutunun yeri kalır mı?",
          t: [[2 * h, "display: none kutunun yerini de kaldırır."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Bağlantı yan yana kalsın ama genişlik kabul etsin.",
        alan: "css",
        yan: '<a href="#a">Aç</a> <a href="#b" class="b">Kapat</a>',
        k: "a {\n  display: ___;\n  width: 150px;\n}",
        a: [["inline-block"]],
        o: [
          ["a", "g", 150],
          [".b", "y", 8],
        ],
        n: "inline-block yazı akışında kalır, boyut alır.",
        i: "İki gösterim biçiminin birleşimi.",
        t: [
          [0, ["inline"], "Satır içi öğe genişliği dikkate almaz."],
          [
            0,
            ["block"],
            "Genişliği alır ama yeni satıra geçer; yan yana kalmaz.",
          ],
        ],
      },
      {
        s: "Bölümü yeriyle birlikte gizle.",
        alan: "css",
        yan: '<p>Görünen</p>\n<p class="kapali">Gizli</p>',
        k: ".kapali {\n  ___: none;\n}",
        a: [["display"]],
        o: [[".kapali", "h", 0]],
        n: "display: none öğeyi yerleşimden çıkarır.",
        i: "Gösterim biçimini belirleyen özellik.",
        t: [
          [
            0,
            ["visibility"],
            "visibility için değer hidden olur; ayrıca yer boş kalır.",
          ],
        ],
      },
      {
        s: "400 piksellik kutuyu yatayda ortala.",
        alan: "css",
        yan: '<div class="k">Orta</div>',
        k: "body {\n  margin: 0;\n}\n.k {\n  width: 400px;\n  margin: 0 ___;\n}",
        a: [["auto"]],
        o: [[".k", "x", 100]],
        n: "auto, kalan boşluğu iki yana eşit böler.",
        i: "“Kendiliğinden” anlamına gelen kısa sözcük.",
        t: [[0, ["center"], "center margin için geçerli bir değer değildir."]],
      },
    ],
    kaynaklar: [
      ogren("Styling_basics/Box_model", "Blok ve satır içi kutular"),
      css("Properties/display", "display"),
    ],
  }),
);
