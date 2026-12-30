/** W03 CSS'ye başlangıç: kural, seçici, öncelik, renk ve yazı. */
import {
  bolum,
  css,
  ders,
  dersler,
  int,
  ogren,
  pick,
  sayfa,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("w03-css-kurali", {
    neden:
      "Görünümü içerikten ayırınca yüz sayfanın rengini tek satırla değiştirebilirsin. CSS kuralı bu satırın yazılış biçimidir.",
    nerede:
      "Bütün sitelerin renkleri, yazı boyutları, boşlukları ve yerleşimi.",
    hedefler: [
      "Bir CSS kuralında seçici, özellik ve değeri gösterir.",
      "Öğe, sınıf ve kimlik seçicisini ayırır.",
    ],
    on: ["w01-anlamli-yapi"],
    sure: 30,
    zorluk: 1,
    giris: [
      sayfa(
        "Kuralın parçaları",
        "Kural “hangi öğe, nasıl görünsün” der. Seçici öğeyi bulur; süslü ayraç içindeki her satır bir özellik ve değerdir. Her satır noktalı virgülle biter.",
        {
          html: "<h1>Hava durumu</h1>\n<p>Bugün güneşli.</p>\n<p>Yarın yağmurlu.</p>",
          css: "p {\n  color: #1a5aa8;\n  font-size: 18px;\n}",
          ac: "css",
        },
        [
          ["p", "font-size", "18px"],
          ["p", "color", "rgb(26, 90, 168)"],
        ],
      ),
      sayfa(
        "Sınıf seçicisi",
        "Aynı görünümü seçtiğin öğelere vermek için class kullanılır. HTML'de class=\"uyari\", CSS'de .uyari yazılır. Bir sınıf istediğin kadar öğede kullanılabilir.",
        {
          html: '<p>Kapı saat 9\'da açılır.</p>\n<p class="uyari">Son giriş 17.30.</p>\n<p class="uyari">Pazartesi kapalı.</p>',
          css: ".uyari {\n  background: #fff3c4;\n  padding: 8px;\n}",
          ac: "css",
        },
        [
          [".uyari", "say", 2],
          [".uyari", "padding-left", "8px"],
        ],
      ),
      bolum(
        "Üç temel seçici",
        "Görünüm için sınıf en kullanışlı olandır. id sayfada bir kez kullanılır; daha çok bağlantı ve JavaScript içindir.",
        tablo(
          ["Seçici", "HTML", "Neyi seçer?"],
          ["p", "<p>", "Bütün paragrafları"],
          [".uyari", 'class="uyari"', "O sınıfı taşıyan öğeleri"],
          ["#baslik", 'id="baslik"', "O kimliği taşıyan tek öğeyi"],
          ["h1, h2", "<h1>, <h2>", "İkisini birden"],
        ),
      ),
    ],
    ayrinti: [
      sayfa(
        "İçteki öğeyi seçmek",
        "Boşlukla ayrılan seçiciler iç içe öğeleri bulur: nav a, nav içindeki bağlantılar demektir. > işareti yalnız doğrudan çocuğu seçer.",
        {
          html: '<nav><a href="#a">Menü</a></nav>\n<p>Metindeki <a href="#a">bağlantı</a></p>',
          css: "nav a {\n  font-weight: 700;\n}",
          ac: "css",
        },
        [
          ["nav a", "font-weight", "700"],
          ["p a", "font-weight", "400"],
        ],
      ),
      sayfa(
        "Duruma göre: hover ve focus-visible",
        "İki noktayla başlayan sözde sınıflar öğenin durumunu seçer. :hover işaretçi üstündeyken, :focus-visible klavyeyle gelindiğinde uygulanır. Klavye kullanan kişi nerede olduğunu bu görünümden anlar.",
        {
          html: "<button>Kaydet</button>",
          css: "button:hover {\n  background: #dfe8df;\n}\nbutton:focus-visible {\n  outline: 3px solid #1a5aa8;\n  outline-offset: 2px;\n}",
          ac: "css",
        },
        [["button", "say", 1]],
      ),
    ],
    terimler: [
      ["CSS", "Cascading Style Sheets", "Sayfanın görünümünü belirleyen dil."],
      [
        "CSS seçicisi",
        "selector",
        "Kuralın hangi öğelere uygulanacağını söyleyen bölüm.",
      ],
      [
        "CSS özelliği",
        "property",
        "Değiştirilen görünüm: renk, boşluk, genişlik.",
      ],
      [
        "sınıf seçicisi",
        "class selector",
        "Nokta ile başlayan ve class değerine bakan seçici.",
      ],
      [
        "sözde sınıf",
        "pseudo-class",
        "Öğenin durumunu seçen, iki noktayla başlayan yazım.",
      ],
    ],
    hatalar: [
      [
        "Sınıf seçicisinde noktayı unutmak.",
        "Tarayıcı uyari adlı bir HTML öğesi arar ve bulamaz.",
        ".uyari yaz.",
      ],
      [
        "Noktalı virgülü unutmak.",
        "Tarayıcı iki satırı tek değer sanır; ikisi de uygulanmaz.",
        "Son satır dahil her satırı noktalı virgülle bitir.",
      ],
      [
        "Bağlantının odak çizgisini outline: none ile silmek.",
        "Klavye kullanan kişi hangi bağlantıda olduğunu göremez.",
        "Çerçeveyi kaldırma; :focus-visible ile kendi görünümünü ver.",
      ],
    ],
    gercek: [
      "Bir marka rengini değiştirince şirketin bütün sayfaları aynı anda yenilenir; çünkü renk tek CSS dosyasındadır.",
    ],
    kavram: [
      {
        s: "Şu kuralda seçici hangisidir?",
        k: ".fiyat {\n  color: green;\n}",
        d: ".fiyat",
        y: {
          color: "color özelliktir.",
          green: "green değerdir.",
          "{ }": "Süslü ayraç kuralın satırlarını sarar.",
        },
        n: "Seçici, süslü ayraçtan önce yazılan bölümdür.",
        i: "Kuralın hangi öğeye uygulanacağını hangi parça söylüyor?",
      },
      {
        s: "Yalnız menünün (nav) içindeki bağlantıları hangi seçici bulur?",
        d: "nav a",
        y: {
          "nav, a":
            "Virgül “ve” demektir: bütün nav'ları ve bütün bağlantıları seçer.",
          a: "Sayfadaki bütün bağlantıları seçer.",
          ".nav a": 'class="nav" olan öğenin içine bakar; nav öğesinin değil.',
        },
        n: "Boşluk “içindeki” anlamına gelir.",
        i: "Boşlukla virgülün farkını düşün.",
      },
      {
        s: "Bu kural neden uygulanmaz?",
        k: '<p class="not">Yarın sınav var.</p>\n\nnot {\n  color: red;\n}',
        d: "Seçicinin başında nokta yok",
        y: {
          "red geçerli bir renk değil": "red geçerli bir renk adıdır.",
          "class yerine id yazılmalı": "class doğru; seçicisi eksik yazılmış.",
          "p öğesine renk verilemez": "Her metin öğesinin rengi değişebilir.",
        },
        n: "Noktasız not, <not> adlı bir öğe arar.",
        i: "Sınıf seçicisi hangi işaretle başlar?",
      },
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 3);
        const m = int(r, 2, 4);
        return {
          s: ".secili kuralı kaç öğeye uygulanır?",
          html: `<ul>\n${'  <li class="secili">Dolu</li>\n'.repeat(n)}${"  <li>Boş</li>\n".repeat(m)}</ul>`,
          css: ".secili {\n  font-weight: 700;\n}",
          a: "Öğe sayısı",
          o: [".secili", "say", n],
          n: `class="secili" yazan ${n} li var.`,
          i: "Yalnız sınıfı taşıyanları say.",
          t: [
            [
              n + m,
              "Kural bütün li öğelerine değil, sınıfı taşıyanlara uygulanır.",
            ],
          ],
        };
      },
      (r) => {
        const a = int(r, 1, 3);
        const b = int(r, 1, 3);
        return {
          s: "menu > a seçicisi kaç bağlantı bulur? (> yalnız doğrudan çocuk demektir.)",
          html: `<div class="menu">\n${'  <a href="#a">A</a>\n'.repeat(a)}  <p>\n${'    <a href="#b">B</a>\n'.repeat(b)}  </p>\n</div>`,
          css: ".menu > a {\n  color: green;\n}",
          a: "Bağlantı sayısı",
          o: [".menu > a", "say", a],
          n: `Doğrudan çocuk olan ${a} bağlantı seçilir. p içindeki ${b} bağlantı torundur.`,
          i: "Hangi bağlantılar .menu'nün hemen içinde?",
          t: [[a + b, "p içindeki bağlantılar doğrudan çocuk değildir."]],
        };
      },
      (r) => {
        const a = pick(r, [18, 20, 24]);
        const b = pick(r, [13, 14, 15]);
        return {
          s: "İkinci paragrafın yazı boyutu kaç pikseldir?",
          html: '<p>Birinci</p>\n<p class="kucuk">İkinci</p>',
          css: `p {\n  font-size: ${a}px;\n}\n.kucuk {\n  font-size: ${b}px;\n}`,
          a: "font-size (piksel)",
          o: [".kucuk", "font-size", b],
          n: `İki kural da uygulanabilir; sınıf seçicisi öğe seçicisinden güçlüdür. Sonuç ${b} piksel.`,
          i: "Hangi seçici daha belirli?",
          t: [[a, "p kuralı da geçerli ama sınıf seçicisi ondan güçlü."]],
        };
      },
    ],
    bosluk: [
      {
        s: "duyuru sınıfını taşıyan öğeleri seç.",
        alan: "css",
        yan: '<p>Metin</p>\n<p class="duyuru">Yarın tatil</p>',
        k: "___ {\n  color: rgb(255, 0, 0);\n}",
        a: [[".duyuru", "p.duyuru"]],
        o: [
          [".duyuru", "color", "rgb(255, 0, 0)"],
          ["p", "color", "rgb(0, 0, 0)"],
        ],
        n: "Sınıf seçicisi nokta ve sınıf adıdır.",
        i: "Sınıfın önüne bir işaret gelir.",
        t: [
          [0, ["duyuru"], "Nokta olmadan <duyuru> adlı öğe aranır."],
          [0, ["#duyuru"], "# kimlik (id) seçicisidir."],
        ],
      },
      {
        s: "Paragrafların yazı rengi mavi olsun.",
        alan: "css",
        yan: "<p>Deniz</p>",
        k: "p {\n  ___: blue;\n}",
        a: [["color"]],
        o: [["p", "color", "rgb(0, 0, 255)"]],
        n: "color yazının rengidir.",
        i: "“Renk” sözcüğünün Amerikan İngilizcesindeki yazımı.",
        t: [
          [
            0,
            ["background", "background-color"],
            "Bu, yazının değil arka planın rengidir.",
          ],
        ],
      },
      {
        s: "Kural hem h1 hem h2 öğelerine uygulansın.",
        alan: "css",
        yan: "<h1>Bir</h1>\n<h2>İki</h2>",
        k: "h1___ h2 {\n  font-weight: 400;\n}",
        a: [[","]],
        o: [
          ["h1", "font-weight", "400"],
          ["h2", "font-weight", "400"],
        ],
        n: "Virgül, seçicileri yan yana sayar: ikisi de seçilir.",
        i: "Listede iki adı hangi işaretle ayırırsın?",
        t: [[0, [">"], "> h1'in doğrudan içindeki h2'yi arar."]],
      },
    ],
    kaynaklar: [
      ogren("Styling_basics/Getting_started", "CSS'ye başlangıç"),
      ogren("Styling_basics/Basic_selectors", "Temel seçiciler"),
    ],
  }),
  ders("w03-oncelik-ve-kalitim", {
    neden:
      "“Yazdım ama değişmiyor” sorununun en sık nedeni, başka bir kuralın öne geçmesidir. Hangisinin kazandığını bilince tahmin etmeyi bırakırsın.",
    nerede: "Büyük sitelerde, hazır tema üzerine yazarken, hata ararken.",
    hedefler: [
      "İki kuraldan hangisinin uygulandığını söyler.",
      "Hangi özelliklerin çocuk öğelere geçtiğini ayırır.",
    ],
    on: ["w03-css-kurali"],
    sure: 30,
    zorluk: 3,
    giris: [
      sayfa(
        "Aynı güçteyse son yazılan",
        "İki kural aynı öğeye aynı özelliği verirse ve seçicileri eşit güçteyse, dosyada sonra gelen uygulanır.",
        {
          html: "<p>Hangi renkteyim?</p>",
          css: "p {\n  color: red;\n}\np {\n  color: green;\n}",
          ac: "css",
        },
        [["p", "color", "rgb(0, 128, 0)"]],
      ),
      sayfa(
        "Belirli olan kazanır",
        "Sıra yalnız eşitlikte önemlidir. Kimlik sınıftan, sınıf öğe adından güçlüdür. Aşağıda p kuralı en sonda ama .onemli kazanır.",
        {
          html: '<p class="onemli">Sınıf kazanır.</p>',
          css: ".onemli {\n  color: green;\n}\np {\n  color: red;\n}",
          ac: "css",
        },
        [[".onemli", "color", "rgb(0, 128, 0)"]],
      ),
      bolum(
        "Gücü saymak",
        "Seçicideki kimlik, sınıf ve öğe adlarını ayrı ayrı say. Soldan başlayarak karşılaştır; ilk farkta büyük olan kazanır.",
        tablo(
          ["Seçici", "Kimlik", "Sınıf", "Öğe"],
          ["p", "0", "0", "1"],
          ["nav a", "0", "0", "2"],
          [".uyari", "0", "1", "0"],
          ["p.uyari", "0", "1", "1"],
          ["#menu a", "1", "0", "1"],
        ),
      ),
      sayfa(
        "Kalıtım",
        "Yazıyla ilgili özellikler (color, font-size, line-height) üst öğeden çocuklara geçer. Kutuyla ilgili olanlar (border, padding, margin) geçmez.",
        {
          html: "<section>\n  <p>Rengi üstten aldım, çerçeveyi almadım.</p>\n</section>",
          css: "section {\n  color: rgb(26, 90, 168);\n  border: 2px solid rgb(26, 90, 168);\n}",
          ac: "css",
        },
        [
          ["p", "color", "rgb(26, 90, 168)"],
          ["p", "border-top-width", "0px"],
        ],
      ),
    ],
    ayrinti: [
      bolum(
        "!important neden son çaredir?",
        "!important bütün güç hesabını atlar. Bir kez kullanınca onu geçmek için ikinciyi yazarsın ve kural sırası anlamını yitirir. Önce seçicinin gücünü düzelt.",
      ),
      sayfa(
        "CSS değişkeni",
        "İki çizgiyle başlayan özel özellikler değeri bir yerde tutar. Kalıtımla bütün sayfaya geçer; var() ile okunur.",
        {
          html: '<h2>Başlık</h2>\n<a href="#a">Bağlantı</a>',
          css: ":root {\n  --marka: rgb(23, 83, 27);\n}\nh2,\na {\n  color: var(--marka);\n}",
          ac: "css",
        },
        [
          ["h2", "color", "rgb(23, 83, 27)"],
          ["a", "color", "rgb(23, 83, 27)"],
        ],
      ),
    ],
    terimler: [
      [
        "basamaklama",
        "cascade",
        "Aynı özelliği veren kurallardan hangisinin uygulanacağını belirleyen sıra.",
      ],
      [
        "seçici gücü",
        "specificity",
        "Seçicideki kimlik, sınıf ve öğe sayısından çıkan öncelik.",
      ],
      [
        "CSS kalıtımı",
        "CSS inheritance",
        "Üst öğedeki bazı özelliklerin çocuklara geçmesi.",
      ],
      [
        "CSS değişkeni",
        "custom property",
        "-- ile başlayan ve var() ile okunan değer.",
      ],
    ],
    hatalar: [
      [
        "Kural uygulanmayınca hemen !important eklemek.",
        "Sonraki değişiklik için daha güçlü bir !important gerekir.",
        "Hangi kuralın kazandığına bak; seçiciyi ya da sırayı düzelt.",
      ],
      [
        "Görünüm için id seçicisi kullanmak.",
        "Çok güçlüdür; sınıfla değiştirilemez.",
        "Görünümü sınıflara yaz.",
      ],
    ],
    gercek: [
      "Tarayıcının geliştirici araçları, uygulanmayan satırların üstünü çizer; kazanan kural en üstte görünür.",
    ],
    kavram: [
      {
        s: "Paragraf hangi renkte görünür?",
        k: '<p class="a">Metin</p>\n\n.a { color: blue; }\np { color: red; }',
        d: "Mavi, çünkü sınıf öğe adından güçlüdür",
        y: {
          "Kırmızı, çünkü sonda yazılmış":
            "Sıra yalnız güçler eşitse önemlidir.",
          "Siyah, çünkü kurallar çakışıyor":
            "Çakışınca ikisi de atılmaz; biri kazanır.",
          "İkisinin karışımı": "Renkler karışmaz; tek kural uygulanır.",
        },
        n: "Önce güce bakılır; .a kazanır.",
        i: "Seçicilerin gücü eşit mi?",
      },
      {
        s: "Hangi özellik üst öğeden çocuğa geçer?",
        d: "color",
        y: {
          border: "Geçseydi her iç öğenin ayrı çerçevesi olurdu.",
          padding: "Kutunun boşluğudur, kalıtılmaz.",
          width: "Genişlik kalıtılmaz.",
        },
        n: "Yazıyla ilgili özellikler kalıtılır.",
        i: "Hangisi yazıyla ilgili?",
      },
      {
        s: "En güçlü seçici hangisidir?",
        d: "#menu a",
        y: {
          ".menu .baglanti a":
            "İki sınıf var ama hiç kimlik yok; kimlik önce sayılır.",
          "nav ul li a": "Dört öğe adı, bir sınıfı bile geçemez.",
          "a.secili": "Bir sınıf ve bir öğe; kimlik yok.",
        },
        n: "Kimlik sayısı ilk karşılaştırılan değerdir.",
        i: "Tabloda en soldaki sütuna bak.",
      },
    ],
    olcu: [
      (r) => {
        const [a, b, c] = pick(r, [
          [14, 18, 22],
          [16, 20, 12],
          [24, 15, 19],
        ]) as [number, number, number];
        return {
          s: "Paragrafın yazı boyutu kaç pikseldir?",
          html: '<p id="ozel" class="not">Metin</p>',
          css: `#ozel {\n  font-size: ${a}px;\n}\n.not {\n  font-size: ${b}px;\n}\np {\n  font-size: ${c}px;\n}`,
          a: "font-size (piksel)",
          o: ["p", "font-size", a],
          n: `Kimlik en güçlü seçicidir: ${a} piksel.`,
          i: "Kimlik, sınıf, öğe: güç sırası nasıldı?",
          t: [
            [c, "Son yazılan kural bu ama en zayıf seçici de bu."],
            [b, "Sınıf öğeden güçlü, kimlikten zayıftır."],
          ],
        };
      },
      (r) => {
        const a = pick(r, [20, 22, 26]);
        return {
          s: "strong öğesinin yazı boyutu kaç pikseldir?",
          html: "<article>\n  <p>Çok <strong>önemli</strong> bir not.</p>\n</article>",
          css: `article {\n  font-size: ${a}px;\n  padding: 10px;\n}`,
          a: "font-size (piksel)",
          o: ["strong", "font-size", a],
          n: `font-size kalıtılır: article, p, strong sırasıyla ${a} piksel alır.`,
          i: "Yazı boyutu çocuklara geçer mi?",
          t: [
            [
              16,
              "Üst öğede yazı boyutu verilmiş; tarayıcının hazır değeri kullanılmaz.",
            ],
          ],
        };
      },
      (r) => {
        const a = pick(r, [10, 12, 20]);
        return {
          s: "İçteki p öğesinin sol iç boşluğu (padding-left) kaç pikseldir?",
          html: "<section>\n  <p>Metin</p>\n</section>",
          css: `section {\n  padding: ${a}px;\n  color: green;\n}`,
          a: "padding-left (piksel)",
          o: ["p", "padding-left", 0],
          n: "padding kalıtılmaz; p kendi değerini (0) kullanır. color ise geçer.",
          i: "Kutuyla ilgili özellikler kalıtılıyor muydu?",
          t: [[a, "Bu, section'ın iç boşluğu; çocuğa geçmez."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Değişkeni okuyarak başlığa rengi ver.",
        alan: "css",
        yan: "<h1>Marka</h1>",
        k: ":root {\n  --ana: rgb(0, 100, 0);\n}\nh1 {\n  color: ___;\n}",
        a: [["var(--ana)"]],
        o: [["h1", "color", "rgb(0, 100, 0)"]],
        n: "Özel özelliğin değeri var() ile okunur.",
        i: "“Variable” sözcüğünün kısaltması bir işlev gibi yazılır.",
        t: [
          [
            0,
            ["--ana"],
            "Ad tek başına yazılınca değer okunmaz; var() gerekir.",
          ],
        ],
      },
      {
        s: "Değişkeni bütün sayfa kullanabilsin diye kök öğeye yaz.",
        alan: "css",
        yan: "<p>Metin</p>",
        k: "___ {\n  --yazi: 20px;\n}\np {\n  font-size: var(--yazi);\n}",
        a: [[":root", "html"]],
        o: [["p", "font-size", "20px"]],
        n: ":root belgenin en üst öğesidir; değer kalıtımla hepsine geçer.",
        i: "“Kök” sözcüğünün İngilizcesi, iki noktayla.",
        t: [[0, ["root"], "İki nokta olmadan <root> adlı öğe aranır."]],
      },
      {
        s: "Kuralı güçlendirmek için sınıf seçicisini öne al: yalnız “ana” sınıflı paragraf yeşil olsun.",
        alan: "css",
        yan: '<p class="ana">Yeşil</p>\n<p>Kırmızı</p>',
        k: "___ {\n  color: rgb(0, 128, 0);\n}\np {\n  color: rgb(255, 0, 0);\n}",
        a: [[".ana", "p.ana"]],
        o: [[".ana", "color", "rgb(0, 128, 0)"]],
        n: "Sınıf, öğe adından güçlü olduğu için sonra gelen p kuralını geçer.",
        i: "HTML'deki class değerini kullan.",
        t: [[0, ["p"], "Aynı güçte olur; sonraki kural kazanır."]],
      },
    ],
    kaynaklar: [
      ogren("Styling_basics/Handling_conflicts", "Çakışan kurallar"),
      css("Properties/--*", "Özel özellikler"),
    ],
  }),
  ders("w03-renk-ve-yazi", {
    neden:
      "Okunmayan bir sayfanın içeriği ne kadar iyi olursa olsun işe yaramaz. Yazı boyutu, satır aralığı ve karşıtlık okumayı doğrudan etkiler.",
    nerede: "Makale sayfaları, düğmeler, uyarılar, tablo ve form metinleri.",
    hedefler: [
      "Rengi hex ve rgb biçiminde yazar.",
      "px, em ve rem birimlerini ayırır.",
      "Yazı ile zemin arasındaki karşıtlığı denetler.",
    ],
    on: ["w03-oncelik-ve-kalitim"],
    sure: 30,
    zorluk: 2,
    giris: [
      sayfa(
        "Rengi yazmak",
        "#1a5aa8 ile rgb(26, 90, 168) aynı renktir. İkişer hanelik üç sayı kırmızı, yeşil ve mavi miktarını 00–ff (0–255) arasında verir.",
        {
          html: '<p class="hex">Hex ile</p>\n<p class="rgb">rgb ile</p>',
          css: ".hex {\n  color: #1a5aa8;\n}\n.rgb {\n  color: rgb(26, 90, 168);\n}",
          ac: "css",
        },
        [
          [".hex", "color", "rgb(26, 90, 168)"],
          [".rgb", "color", "rgb(26, 90, 168)"],
        ],
      ),
      sayfa(
        "Boyut birimleri",
        [
          "px sabittir. em, öğenin kendi yazı boyutuna göre hesaplanır; font-size içinde kullanılırsa üst öğenin yazı boyutuna bakar. rem ise her yerde kök öğenin yazı boyutuna bakar. Kök boyut genellikle 16 pikseldir; 1.5rem = 24 piksel olur.",
          "Kullanıcı tarayıcıda yazıyı büyütürse rem ile yazılan boyutlar da büyür, px ile yazılanlar büyümez.",
        ],
        {
          html: '<p class="a">24 piksel</p>\n<p class="b">1.5rem</p>',
          css: ".a {\n  font-size: 24px;\n}\n.b {\n  font-size: 1.5rem;\n}",
          ac: "css",
        },
        [[".b", "font-size", "24px"]],
      ),
      sayfa(
        "Rahat okuma",
        "line-height satır aralığıdır; birimsiz 1.5, yazı boyutunun bir buçuk katı demektir. max-width: 60ch satırı yaklaşık 60 karakterle sınırlar; uzun satırda göz bir sonraki satırı bulmakta zorlanır.",
        {
          html: "<p>Uzun bir metni okurken göz, satırın sonundan bir sonraki satırın başına döner. Satır çok uzunsa bu dönüş zorlaşır; satırlar çok sıkışıksa göz aynı satırı yeniden okur.</p>",
          css: "p {\n  max-width: 60ch;\n  font-family: Georgia, serif;\n  font-size: 18px;\n  line-height: 1.5;\n}",
          ac: "css",
        },
        [["p", "line-height", "27px"]],
      ),
    ],
    ayrinti: [
      sayfa(
        "Karşıtlık",
        "Olağan yazıda zeminle karşıtlık oranı en az 4,5 olmalıdır. Açık gri yazı tasarımda hoş görünse de güneşte ya da zayıf gözle okunmaz.",
        {
          html: '<p class="zayif">Karşıtlık 1,9: zor okunur</p>\n<p class="iyi">Karşıtlık 10,9: rahat okunur</p>',
          css: ".zayif {\n  background: #ffffff;\n  color: #bbbbbb;\n}\n.iyi {\n  background: #ffffff;\n  color: #3b3b3b;\n}",
          ac: "css",
        },
        [[".zayif", "color", "rgb(187, 187, 187)"]],
      ),
      bolum(
        "Yazı tipi listesi",
        "font-family birden çok ad alır. Tarayıcı bilgisayarda bulunan ilk yazı tipini kullanır. Listenin sonuna serif, sans-serif ya da monospace gibi genel bir ad yazılır; o her zaman bulunur.",
      ),
      sayfa(
        "Renk geçişi, saydamlık ve alt çizgi",
        [
          "linear-gradient iki ya da daha çok renk arasında yumuşak geçiş çizer. Renk değil resim sayıldığı için background-color ile değil background ya da background-image ile yazılır. Geçişin üstündeki yazının her noktada okunması gerekir.",
          "opacity öğenin tamamını, içindeki yazıyla birlikte saydamlaştırır. Yalnız zemin saydam olsun istersen rgb(0 0 0 / 40%) gibi saydam bir renk kullan. text-decoration bağlantının altındaki çizgiyi yönetir; metin içindeki bağlantıdan çizgiyi kaldırırsan bağlantı olduğu yalnız renkten anlaşılır, bu da herkes için yeterli değildir.",
        ],
        {
          html: '<p class="serit">Bahar indirimi</p>\n<p class="soluk">Bu ürün tükendi</p>\n<p><a href="#kurs">Kurs listesi</a></p>',
          css: ".serit {\n  padding: 12px;\n  color: white;\n  background: linear-gradient(to right, #17531b, #1a5aa8);\n}\n.soluk {\n  opacity: 0.7;\n}\na {\n  text-decoration: underline;\n}",
          ac: "css",
        },
        [
          [
            ".serit",
            "background-image",
            "linear-gradient(to right, rgb(23, 83, 27), rgb(26, 90, 168))",
          ],
          [".soluk", "opacity", 0.7],
          ["a", "text-decoration-line", "underline"],
        ],
      ),
    ],
    terimler: [
      [
        "onaltılık renk",
        "hex color",
        "# ile başlayan, kırmızı yeşil mavi miktarını yazan altı hane.",
      ],
      [
        "karşıtlık oranı",
        "contrast ratio",
        "Yazı ile zeminin parlaklık farkını gösteren sayı; 1 ile 21 arasındadır.",
      ],
      [
        "satır yüksekliği",
        "line height",
        "Alt alta iki satırın taban çizgileri arasındaki uzaklık.",
      ],
      ["kök em", "rem", "Kök öğenin yazı boyutuna göre ölçülen birim."],
    ],
    hatalar: [
      [
        "line-height değerini px ile yazmak.",
        "Yazı büyüyünce satırlar üst üste biner.",
        "Birimsiz sayı kullan: line-height: 1.5.",
      ],
      [
        "Bilgiyi yalnız renkle vermek.",
        "Renk körü kişi kırmızı ile yeşili ayıramayabilir.",
        "Rengin yanına yazı ya da simge ekle.",
      ],
    ],
    gercek: [
      "Haber siteleri yazı sütununu geniş ekranda bile dar tutar; satır uzunluğu okumayı hızlandırır.",
    ],
    kavram: [
      {
        s: "#ff0000 hangi renktir?",
        d: "Kırmızı",
        y: {
          Yeşil: "Yeşil ortadaki iki hanedir: #00ff00.",
          Mavi: "Mavi son iki hanedir: #0000ff.",
          Siyah: "Siyahta bütün haneler sıfırdır.",
        },
        n: "İlk iki hane kırmızının miktarıdır; ff en yüksek değerdir.",
        i: "Sıra: kırmızı, yeşil, mavi.",
      },
      {
        s: "Kullanıcı tarayıcı ayarından yazıyı büyütünce hangisi onunla birlikte büyür?",
        d: "font-size: 1.25rem",
        y: {
          "font-size: 20px": "px sabittir; ayardan etkilenmez.",
          "width: 300px": "Bu bir yazı boyutu değil, sabit genişliktir.",
          "border: 1px solid": "Çizgi kalınlığıdır ve sabittir.",
        },
        n: "rem kök yazı boyutuna bağlıdır; kullanıcının ayarı kök boyutu değiştirir.",
        i: "Hangi birim başka bir boyuta göre hesaplanıyor?",
      },
      {
        s: "Beyaz zeminde açık gri yazı neden sorundur?",
        d: "Karşıtlık düşük olduğu için okunması zordur",
        y: {
          "Gri geçerli bir renk değildir": "Geçerlidir; sorun okunurluktur.",
          "Tarayıcı griyi göstermez": "Gösterir.",
          "Yazıcı gri basamaz": "Sorun ekranda okurken başlar.",
        },
        n: "Olağan yazıda karşıtlık en az 4,5 olmalıdır.",
        i: "Güneş altında telefona baktığını düşün.",
      },
    ],
    olcu: [
      (r) => {
        const k = pick(r, [1.25, 1.5, 2, 2.5]);
        return {
          s: "Kök yazı boyutu 16 pikseldir. Başlık kaç piksel olur?",
          html: "<h2>Başlık</h2>",
          css: `h2 {\n  font-size: ${k}rem;\n}`,
          a: "font-size (piksel)",
          o: ["h2", "font-size", 16 * k],
          n: `${k} × 16 = ${16 * k} piksel.`,
          i: "rem sayısını kök boyutla çarp.",
          t: [
            [24, "24, h2'nin tarayıcıdaki hazır boyutudur; rem ile hesapla."],
          ],
        };
      },
      (r) => {
        const f = pick(r, [16, 20, 24]);
        const l = pick(r, [1.5, 1.25]);
        return {
          s: "Satır yüksekliği kaç pikseldir?",
          html: "<p>Metin</p>",
          css: `p {\n  font-size: ${f}px;\n  line-height: ${l};\n}`,
          a: "line-height (piksel)",
          o: ["p", "line-height", f * l],
          n: `Birimsiz değer yazı boyutuyla çarpılır: ${f} × ${l} = ${f * l}.`,
          i: "Birimsiz line-height bir çarpandır.",
          t: [[f, "Bu yazı boyutu; satır yüksekliği onun katıdır."]],
        };
      },
      (r) => {
        const a = pick(r, [20, 30]);
        const e = pick(r, [0.5, 2]);
        return {
          s: "small öğesinin yazı boyutu kaç pikseldir? (font-size içindeki em, üst öğenin yazı boyutuna göredir.)",
          html: "<p>Metin <small>ek bilgi</small></p>",
          css: `p {\n  font-size: ${a}px;\n}\nsmall {\n  font-size: ${e}em;\n}`,
          a: "font-size (piksel)",
          o: ["small", "font-size", a * e],
          n: `Üst öğe ${a} piksel: ${a} × ${e} = ${a * e}.`,
          i: "Çarpılacak sayı kök boyut değil, p'nin boyutu.",
          t: [[16 * e, "16 kök boyuttur; em üst öğeye, rem köke bakar."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Yazının satır aralığını yazı boyutunun 1,5 katı yap.",
        alan: "css",
        yan: "<p>Metin</p>",
        k: "p {\n  font-size: 20px;\n  ___: 1.5;\n}",
        a: [["line-height"]],
        o: [["p", "line-height", "30px"]],
        n: "line-height satır yüksekliğidir: 20 × 1,5 = 30 piksel.",
        i: "“Satır” ve “yükseklik” sözcükleri, araya kısa çizgi.",
        t: [[0, ["letter-spacing"], "letter-spacing harflerin arasını açar."]],
      },
      {
        s: "Kök boyut 16 pikselken yazı 32 piksel olsun; kullanıcının ayarına uysun.",
        alan: "css",
        yan: "<h1>Büyük</h1>",
        k: "h1 {\n  font-size: ___;\n}",
        a: [["2rem"]],
        o: [
          ["h1", "font-size", "32px"],
          // Kullanıcı kök yazı boyutunu 20 piksele çıkarırsa başlık da büyür.
          ["h1", "kok 20", "40px"],
        ],
        n: "2 × 16 = 32 piksel.",
        i: "Köke bağlı birimle, 32 ÷ 16.",
        t: [
          [0, ["32px"], "Boyut doğru ama px kullanıcının yazı ayarına uymaz."],
        ],
      },
      {
        s: "Tam yeşil rengi hex ile yaz.",
        alan: "css",
        yan: "<p>Yeşil</p>",
        k: "p {\n  color: #___;\n}",
        a: [["00ff00", "0f0"]],
        o: [["p", "color", "rgb(0, 255, 0)"]],
        n: "Kırmızı 00, yeşil ff, mavi 00.",
        i: "Ortadaki iki hane yeşildir.",
        t: [
          [0, ["ff0000"], "Bu kırmızı."],
          [0, ["0000ff"], "Bu mavi."],
        ],
      },
    ],
    kaynaklar: [
      ogren("Styling_basics/Values_and_units", "Değerler ve birimler"),
      ogren("Text_styling/Fundamentals", "Yazı biçimleri"),
    ],
  }),
);
