/** W20 Seçiciler ve öncelik (0.9.6). */
import {
  bc,
  bolum,
  css,
  ders,
  dersler,
  int,
  kodlu,
  kv,
  ogren,
  ornek,
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("w20-css-ekleme-yollari", {
    neden:
      "“CSS yazdım, sayfa değişmedi” sorununun ilk nedeni dosyanın bağlanmamış olmasıdır. Yolu bilen kişi bunu bir dakikada bulur.",
    nerede: "Her sitenin baş bölümü.",
    hedefler: [
      "CSS'yi üç yoldan ekler ve hangisinin ne zaman uygun olduğunu söyler.",
      "Bir kuralın parçalarını adlandırır.",
    ],
    on: ["w03-css-kurali"],
    sure: 20,
    zorluk: 1,
    giris: [
      kodlu(
        "Ayrı dosya: her zamanki yol",
        "Baş bölüme bir link yazılır. Aynı dosya bütün sayfalara bağlandığı için bir rengi tek yerde değiştirirsin; tarayıcı dosyayı saklayıp sonraki sayfada yeniden indirmez.",
        '<head>\n  <link rel="stylesheet" href="css/style.css">\n</head>',
      ),
      ornek(
        "Sayfanın içinde: style öğesi",
        "Tek sayfalık denemede ya da e-posta şablonunda işe yarar. Kurallar yalnız o sayfayı etkiler.",
        [
          "<style>\n  h1 {\n    color: rgb(23, 83, 27);\n  }\n</style>\n<h1>Bahçe günlüğü</h1>",
        ],
        [["h1", "color", "rgb(23, 83, 27)"]],
      ),
      ornek(
        "Öğenin üzerinde: style niteliği",
        "Yalnız o öğeyi etkiler ve dosyadaki kuralları geçer. Yinelenemediği ve sonradan bulunması zor olduğu için elle yazılan sayfada kaçınılır; programların hesapladığı tek değerler için uygundur.",
        [
          '<p>Olağan</p>\n<p class="t" style="color: rgb(163, 32, 32)">Tek öğe</p>',
          "p {\n  color: rgb(34, 34, 34);\n}",
        ],
        [
          [".t", "color", "rgb(163, 32, 32)"],
          ["p", "color", "rgb(34, 34, 34)"],
        ],
      ),
      bolum(
        "Kuralın parçaları",
        "h1 { color: green; } kuralında:",
        tablo(
          ["Parça", "Adı", "Görevi"],
          ["h1", "seçici", "Kimi etkileyeceğini söyler"],
          ["color", "özellik", "Neyin değişeceğini söyler"],
          ["green", "değer", "Neye dönüşeceğini söyler"],
          ["color: green;", "bildirim", "Özellik ve değer çifti"],
        ),
      ),
    ],
    ayrinti: [
      bolum("Çalışmıyorsa sırayla bak", [
        '1. link etiketinde rel="stylesheet" var mı, href yolu doğru mu? Tarayıcının geliştirici araçlarında Ağ sekmesi 404 gösteriyorsa yol yanlıştır.',
        "2. Dosyayı kaydettin mi?",
        "3. Süslü ayraçlar ve noktalı virgüller tam mı?",
        "4. Seçici sayfada bir öğeyi buluyor mu?",
        "5. Daha öncelikli bir kural seninkini geçiyor mu?",
      ]),
      ornek(
        "Açıklama ve yanlış satır",
        "CSS açıklaması /* ile başlar, */ ile biter; // geçerli değildir. Tarayıcı anlamadığı bildirimi atlar ve kalanları uygular; hata penceresi açılmaz.",
        [
          "<p>Metin</p>",
          "p {\n  /* yanlış yazılan özellik atlanır */\n  renk: red;\n  color: rgb(26, 90, 168);\n}",
        ],
        [["p", "color", "rgb(26, 90, 168)"]],
      ),
    ],
    terimler: [
      ["biçem dosyası", "stylesheet", "CSS kurallarını taşıyan dosya."],
      ["bildirim", "declaration", "Özellik ve değer çifti."],
      [
        "satır içi biçem",
        "inline style",
        "Öğenin style niteliğine yazılan CSS.",
      ],
    ],
    hatalar: [
      [
        'rel="stylesheet" yazmayı unutmak.',
        "Tarayıcı dosyanın CSS olduğunu bilmez ve uygulamaz.",
        "link öğesinde rel ve href'i birlikte yaz.",
      ],
      [
        "Her öğeye style niteliği yazmak.",
        "Renk değişince yüzlerce yer düzeltilir.",
        "Sınıf ver, kuralı dosyada bir kez yaz.",
      ],
    ],
    gercek: [
      "Büyük sitelerde birkaç CSS dosyası yayına alınırken birleştirilip küçültülür; geliştirici yine ayrı dosyalarda çalışır.",
    ],
    kavram: [
      kv(
        "On sayfalık sitede ortak görünüm için hangi yol uygundur?",
        "Ayrı CSS dosyası",
        {
          "Her sayfada style öğesi": "Aynı kurallar on kez yazılır.",
          "Her öğede style niteliği": "Bakımı en zor yoldur.",
          "Resim olarak eklemek": "CSS resim değildir.",
        },
        "Tek dosya bütün sayfalara bağlanır.",
        "Bir rengi kaç yerde değiştirmek istersin?",
      ),
      kv(
        "color: green; yazımında green nedir?",
        "Değer",
        {
          Seçici: "Seçici kuralın başındadır.",
          Özellik: "Özellik color'dır.",
          Öğe: "Öğe HTML'dedir.",
        },
        "Özellik neyin, değer neye dönüşeceğini söyler.",
        "İki noktanın sağında ne var?",
      ),
      kv(
        "CSS'de yanlış yazılmış bir özellik ne yapar?",
        "Yalnız o bildirim atlanır",
        {
          "Bütün dosya çalışmaz": "Kalan kurallar uygulanır.",
          "Sayfa açılmaz": "CSS hatası sayfayı durdurmaz.",
          "Tarayıcı doğrusunu tahmin eder": "Tahmin etmez, atlar.",
        },
        "Bu yüzden hata sessizdir; geliştirici araçlarında üstü çizili görünür.",
        "Tarayıcı anlamadığını ne yapar?",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 12, 20);
        const b = int(r, 24, 36);
        return {
          s: "İkinci paragrafın yazı boyutu kaç pikseldir?",
          html: `<p>Bir</p>\n<p class="i" style="font-size: ${b}px">İki</p>`,
          css: `p {\n  font-size: ${a}px;\n}`,
          a: "Yazı boyutu (piksel)",
          o: [".i", "font-size", b],
          n: `Öğenin üzerindeki style, dosyadaki p kuralını geçer: ${b}.`,
          i: "Hangisi öğeye daha yakın yazılmış?",
          t: [[a, "Bu ilk paragrafın boyutu."]],
        };
      },
      (r) => {
        const a = int(r, 10, 30);
        const b = int(r, 31, 60);
        return {
          s: "Kutunun iç boşluğu soldan kaç pikseldir? (Bir satırda yazım yanlışı var.)",
          html: '<div class="k">Kutu</div>',
          css: `.k {\n  padding-left: ${a}px;\n  paddin-left: ${b}px;\n}`,
          a: "Sol iç boşluk (piksel)",
          o: [".k", "padding-left", a],
          n: `paddin-left diye bir özellik yok; satır atlanır ve ${a} kalır.`,
          i: "İkinci satırı harf harf oku.",
          t: [[b, "Bu satır yanlış yazıldığı için uygulanmaz."]],
        };
      },
      (r) => {
        const n = int(r, 2, 5);
        const m = int(r, 1, 3);
        return {
          s: "Kural kaç öğeyi etkiler?",
          html: `${Array.from({ length: n }, (_, i) => `<p>Paragraf ${i + 1}</p>`).join("\n")}\n${Array.from({ length: m }, (_, i) => `<h2>Başlık ${i + 1}</h2>`).join("\n")}`,
          css: "p {\n  color: green;\n}",
          a: "Etkilenen öğe",
          o: ["p", "say", n],
          n: `Seçici p; sayfada ${n} paragraf var.`,
          i: "Seçiciye uyan öğeleri say.",
          t: [[n + m, "Başlıklar p değildir."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Paragrafların yazı rengi yeşil (green) olsun.",
        "<p>Merhaba</p>",
        "p {\n  ___: green;\n}",
        [["color"]],
        [["p", "color", "rgb(0, 128, 0)"]],
        "color yazı rengidir.",
        "“Renk” sözcüğünün Amerikan İngilizcesi.",
        [
          [
            0,
            ["colour", "font-color", "text-color"],
            "Özelliğin adı color'dır.",
          ],
        ],
      ),
      bc(
        "Seçiciyi yaz: bütün h2 başlıkları 30 piksel olsun.",
        "<h2>Haberler</h2>\n<p>Metin</p>",
        "___ {\n  font-size: 30px;\n}",
        [["h2"]],
        [
          ["h2", "font-size", "30px"],
          ["p", "font-size", "16px"],
        ],
        "Öğe seçicisi, öğenin adıdır.",
        "Öğenin adını işaretsiz yaz.",
        [[0, [".h2", "#h2"], "Nokta sınıf, # kimlik seçer."]],
      ),
      bc(
        "Kuralın ikinci satırı açıklama olsun.",
        "<p>Metin</p>",
        "p {\n  ___ ana yazı rengi */\n  color: rgb(26, 90, 168);\n}",
        [["/*"]],
        [["p", "color", "rgb(26, 90, 168)"]],
        "CSS açıklaması /* ile başlar.",
        "Bitişin ters çevrilmişi.",
        [[0, ["//", "<!--"], "Bu açıklama biçimi CSS'ye ait değildir."]],
      ),
    ],
    kaynaklar: [
      ogren("Styling_basics/Getting_started", "CSS'ye başlangıç"),
      ogren("Styling_basics/Debugging_CSS", "CSS hatalarını bulmak"),
    ],
  }),
  ders("w20-birlesik-seciciler", {
    neden:
      "Her öğeye sınıf vermek gerekmez. “Menünün içindeki bağlantılar” gibi bir cümleyi doğrudan seçiciyle söyleyebilirsin.",
    nerede: "Menü, kart, makale gövdesi, tablo.",
    hedefler: [
      "Boşluk, >, + ve ~ birleştiricilerini ayırır.",
      "Bitişik ve boşluklu yazımın farkını söyler.",
    ],
    on: ["w20-css-ekleme-yollari"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "İçindeki ve doğrudan çocuğu",
        "Boşluk “içinde herhangi bir derinlikte” demektir. > ise yalnız bir alt düzeyi, yani doğrudan çocuğu seçer.",
        [
          '<div class="kutu">\n  <p class="a">Çocuk</p>\n  <section>\n    <p class="b">Torun</p>\n  </section>\n</div>',
          ".kutu p {\n  color: rgb(26, 90, 168);\n}\n.kutu > p {\n  font-weight: 700;\n}",
        ],
        [
          [".a", "font-weight", "700"],
          [".b", "font-weight", "400"],
          [".b", "color", "rgb(26, 90, 168)"],
        ],
      ),
      ornek(
        "Kardeşler",
        "+ hemen ardından gelen kardeşi, ~ sonradan gelen bütün kardeşleri seçer. Kardeş, aynı üst öğeyi paylaşan öğedir. Seçici yalnız ileri bakar; önceki kardeşi seçmez.",
        [
          '<h2>Başlık</h2>\n<p class="ilk">Giriş paragrafı</p>\n<p class="son">İkinci paragraf</p>',
          "h2 + p {\n  font-size: 20px;\n}\nh2 ~ p {\n  color: rgb(23, 83, 27);\n}",
        ],
        [
          [".ilk", "font-size", "20px"],
          [".son", "font-size", "16px"],
          [".son", "color", "rgb(23, 83, 27)"],
        ],
      ),
      bolum(
        "Boşluğa dikkat",
        "Tek bir boşluk anlamı değiştirir.",
        tablo(
          ["Seçici", "Kimi seçer?"],
          [".kart.yeni", "Hem kart hem yeni sınıfı olan öğe"],
          [".kart .yeni", "kart'ın içindeki yeni sınıflı öğe"],
          [".kart, .yeni", "İki sınıftan birini taşıyan bütün öğeler"],
          ["p.yeni", "yeni sınıfı olan paragraf"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Boşluğu yalnız aralara koymak",
        "“Her öğeden sonra gelen öğe” seçicisi (* + *) yalnız araları açar; ilk öğenin üstünde boşluk kalmaz. Bu kalıp makale gövdesinde çok kullanılır.",
        [
          '<div class="yazi">\n  <p>Bir</p>\n  <p>İki</p>\n  <p>Üç</p>\n</div>',
          ".yazi > * {\n  margin: 0;\n  height: 20px;\n}\n.yazi > * + * {\n  margin-top: 10px;\n}",
        ],
        [[".yazi", "h", 80]],
      ),
      bolum(
        "Uzun zincirden kaçın",
        "body main div ul li a gibi bir seçici HTML'nin düzenine sıkı bağlanır; araya bir kapsayıcı girince bozulur. Bir ya da iki adım yeter; gerekiyorsa sınıf ver.",
      ),
    ],
    terimler: [
      [
        "birleştirici",
        "combinator",
        "İki seçici arasındaki ilişkiyi belirten boşluk ya da işaret.",
      ],
      [
        "alt öğe",
        "descendant",
        "Bir öğenin içindeki, herhangi bir derinlikteki öğe.",
      ],
      ["çocuk", "child", "Bir öğenin hemen bir altındaki öğe."],
      ["kardeş", "sibling", "Aynı üst öğeyi paylaşan öğe."],
    ],
    hatalar: [
      [
        "İki sınıfı da taşıyan öğe için araya boşluk koymak.",
        ".kart .yeni içerideki öğeyi arar, aynı öğeyi değil.",
        ".kart.yeni diye bitişik yaz.",
      ],
      [
        "h2, p a yazıp bağlantıların hepsini seçtiğini sanmak.",
        "Virgül iki ayrı seçici yapar: bütün h2'ler ve p içindeki bağlantılar.",
        "h2 a, p a yaz.",
      ],
    ],
    gercek: [
      "Blog yazılarında gövde bir editörden gelir ve sınıfsızdır; .yazi h2, .yazi p gibi seçicilerle biçimlenir.",
    ],
    kavram: [
      kv(
        "nav > a hangi bağlantıları seçer?",
        "nav'ın doğrudan çocuğu olanları",
        {
          "nav içindeki bütün bağlantıları":
            "Bunun için boşluk kullanılır: nav a.",
          "nav'dan sonra gelen bağlantıyı": "Bunun için + kullanılır.",
          "Bütün bağlantıları": "nav koşulu var.",
        },
        "> tek düzey aşağı iner.",
        "Araya ul girseydi seçilir miydi?",
      ),
      kv(
        "Aynı öğede hem dugme hem ana sınıfı var. Hangisi onu seçer?",
        ".dugme.ana",
        {
          ".dugme .ana": "dugme'nin içinde ana arar.",
          ".dugme > .ana": "dugme'nin çocuğunda ana arar.",
          "dugme ana": "Nokta olmayınca öğe adı arar.",
        },
        "Bitişik yazım “ve” demektir.",
        "Araya boşluk girmeli mi?",
      ),
      kv(
        "label + input neyi seçer?",
        "label'ın hemen ardından gelen input'u",
        {
          "label'ın içindeki input'u": "Bunun için label input yazılır.",
          "input'tan önceki label'ı": "Seçilen her zaman sağdaki öğedir.",
          "Bütün input'ları": "Koşul var.",
        },
        "+ bitişik kardeşi gösterir; seçilen sondakidir.",
        "Seçicinin sonunda hangi öğe var?",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 4);
        return {
          s: ".kutu > p seçicisi kaç öğeyi seçer?",
          html: `<div class="kutu">\n${Array.from({ length: a }, (_, i) => `  <p>Çocuk ${i + 1}</p>`).join("\n")}\n  <section>\n${Array.from({ length: b }, (_, i) => `    <p>Torun ${i + 1}</p>`).join("\n")}\n  </section>\n</div>`,
          a: "Seçilen öğe",
          o: [".kutu > p", "say", a],
          n: `Yalnız doğrudan çocuklar: ${a}. section içindekiler bir düzey aşağıdadır.`,
          i: "> kaç düzey iner?",
          t: [[a + b, "Bu .kutu p seçicisinin sonucu."]],
        };
      },
      (r) => {
        const n = int(r, 2, 5);
        const k = int(r, 1, 3);
        return {
          s: "h2 ~ p seçicisi kaç paragrafı seçer?",
          html: `${Array.from({ length: k }, (_, i) => `<p>Önce ${i + 1}</p>`).join("\n")}\n<h2>Başlık</h2>\n${Array.from({ length: n }, (_, i) => `<p>Sonra ${i + 1}</p>`).join("\n")}`,
          a: "Seçilen paragraf",
          o: ["h2 ~ p", "say", n],
          n: `~ yalnız sonra gelen kardeşleri seçer: ${n}.`,
          i: "Başlıktan öncekiler seçilir mi?",
          t: [
            [n + k, "Başlıktan önceki paragraflar seçilmez."],
            [1, "Bu h2 + p seçicisinin sonucu."],
          ],
        };
      },
      (r) => {
        const n = int(r, 3, 6);
        const h = int(r, 2, 4) * 10;
        const m = int(r, 1, 3) * 5;
        return {
          s: "Liste kutusu kaç piksel yüksektir?",
          html: `<ul>\n${Array.from({ length: n }, (_, i) => `  <li>Madde ${i + 1}</li>`).join("\n")}\n</ul>`,
          css: `ul {\n  margin: 0;\n}\nli {\n  height: ${h}px;\n}\nli + li {\n  margin-top: ${m}px;\n}`,
          a: "Yükseklik (piksel)",
          o: ["ul", "h", n * h + (n - 1) * m],
          n: `${n} × ${h} + ${n - 1} × ${m} = ${n * h + (n - 1) * m}. İlk maddenin öncesinde li yoktur.`,
          i: "Boşluk kaç arada var?",
          t: [[n * (h + m), "İlk maddeye boşluk uygulanmaz."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Yalnız .menu'nün doğrudan çocuğu olan bağlantılar kalın olsun.",
        '<div class="menu"><a class="c" href="#">Bir</a><p><a class="t" href="#">İki</a></p></div>',
        ".menu ___ a {\n  font-weight: 700;\n}",
        [[">"]],
        [
          [".c", "font-weight", "700"],
          [".t", "font-weight", "400"],
        ],
        "> doğrudan çocuğu seçer.",
        "Bir ok gibi görünen işaret.",
        [[0, ["+", "~"], "Bu işaret kardeşleri seçer."]],
      ),
      bc(
        "Başlıktan hemen sonraki paragraf 20 piksel olsun.",
        '<h2>Başlık</h2>\n<p class="i">İlk</p>\n<p class="s">Son</p>',
        "h2 ___ p {\n  font-size: 20px;\n}",
        [["+"]],
        [
          [".i", "font-size", "20px"],
          [".s", "font-size", "16px"],
        ],
        "+ bitişik kardeşi seçer.",
        "Toplama işareti.",
        [[0, ["~"], "~ sonraki bütün kardeşleri seçer."]],
      ),
      bc(
        "Hem kart hem secili sınıfını taşıyan öğe seçilsin.",
        '<p class="kart">Bir</p>\n<p class="kart secili">İki</p>',
        ".kart___ {\n  color: rgb(163, 32, 32);\n}",
        [[".secili"]],
        [[".secili", "color", "rgb(163, 32, 32)"]],
        "Sınıflar bitişik yazılınca ikisi birden aranır.",
        "Boşluk bırakmadan ikinci sınıfı noktasıyla yaz.",
        [[0, ["secili"], "Noktayı unutma."]],
      ),
    ],
    kaynaklar: [
      ogren("Styling_basics/Combinators", "Birleştiriciler"),
      css("Selectors/Child_combinator", "Çocuk birleştiricisi"),
    ],
  }),
  ders("w20-nitelik-secicileri", {
    neden:
      "HTML'de zaten yazılı olan bilgiyi (alanın türü, bağlantının adresi) seçici olarak kullanırsan fazladan sınıf yazmazsın.",
    nerede: "Form alanları, dış bağlantılar, dosya bağlantıları.",
    hedefler: [
      "Niteliğin varlığına, tam değerine ve bir bölümüne göre seçer.",
      "Dış bağlantıya ve dosya türüne göre görünüm verir.",
    ],
    on: ["w20-birlesik-seciciler"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "Var mı, değeri ne?",
        "Köşeli ayraç içine yalnız ad yazılırsa niteliğin bulunması yeter. Eşittir ile tam değer istenir.",
        [
          '<p><label>Ad <input class="a" type="text" required></label></p>\n<p><label>E-posta <input class="b" type="email"></label></p>',
          "input[required] {\n  border-color: rgb(163, 32, 32);\n}\ninput[type='email'] {\n  background-color: rgb(232, 241, 251);\n}",
        ],
        [
          [".a", "border-top-color", "rgb(163, 32, 32)"],
          [".b", "background-color", "rgb(232, 241, 251)"],
        ],
      ),
      ornek(
        "Başı, sonu, içi",
        "^= ile başlayan, $= ile biten, *= ise içinde geçen değeri arar.",
        [
          '<p><a class="d" href="https://ornek.com">Dış site</a></p>\n<p><a class="p" href="fiyatlar.pdf">Fiyat listesi</a></p>\n<p><a class="i" href="iletisim.html">İletişim</a></p>',
          "a[href^='https'] {\n  color: rgb(23, 83, 27);\n}\na[href$='.pdf'] {\n  font-weight: 700;\n}",
        ],
        [
          [".d", "color", "rgb(23, 83, 27)"],
          [".p", "font-weight", "700"],
          [".i", "font-weight", "400"],
        ],
      ),
      bolum(
        "İşaretler",
        "Tırnak kullanmak her zaman güvenlidir.",
        tablo(
          ["Yazım", "Anlamı"],
          ["[disabled]", "Nitelik var"],
          ["[type='email']", "Değer tam olarak email"],
          ["[href^='https']", "https ile başlıyor"],
          ["[href$='.pdf']", ".pdf ile bitiyor"],
          ["[href*='kurs']", "İçinde kurs geçiyor"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "data- ile durum göstermek",
        "Bir öğenin durumu data- niteliğinde tutulursa görünüm yalnız CSS ile verilir. JavaScript yalnız değeri değiştirir.",
        [
          '<p data-durum="tamam">Ödeme alındı</p>\n<p data-durum="bekliyor">Kargo bekliyor</p>',
          "[data-durum='tamam'] {\n  color: rgb(23, 83, 27);\n}\n[data-durum='bekliyor'] {\n  color: rgb(122, 91, 0);\n}",
        ],
        [["[data-durum='bekliyor']", "color", "rgb(122, 91, 0)"]],
      ),
      bolum(
        "Büyük-küçük harf",
        "Değer karşılaştırması çoğu nitelikte harfe duyarlıdır: .PDF ile biten bağlantı [href$='.pdf'] ile seçilmez. Kapanış ayracından önce i yazılırsa duyarlılık kalkar: [href$='.pdf' i].",
      ),
    ],
    terimler: [
      [
        "nitelik seçici",
        "attribute selector",
        "Öğeyi niteliğine göre seçen köşeli ayraçlı yazım.",
      ],
      ["değer", "attribute value", "Niteliğin eşittirden sonraki bölümü."],
    ],
    hatalar: [
      [
        "[type=email] input yazmak.",
        "Boşluk “içindeki” demektir; email türündeki öğenin içinde input aranır.",
        "input[type='email'] diye bitişik yaz.",
      ],
      [
        "[class='kart'] kullanmak.",
        "Öğenin ikinci bir sınıfı varsa değer artık “kart” değildir.",
        "Sınıf için .kart yaz.",
      ],
    ],
    gercek: [
      "Kurum siteleri PDF bağlantılarının yanına “PDF” notunu $='.pdf' seçicisiyle ekler; yazarların ayrıca bir şey yapması gerekmez.",
    ],
    kavram: [
      kv(
        "Sonu .pdf olan bağlantıları hangisi seçer?",
        "a[href$='.pdf']",
        {
          "a[href^='.pdf']": "^= başlangıca bakar.",
          "a[href='.pdf']": "Değerin tamamı .pdf olmalıdır.",
          "a.pdf": "pdf sınıfını arar.",
        },
        "$= değerin sonunu karşılaştırır.",
        "“Son” işareti hangisi?",
      ),
      kv(
        "input[required] neyi seçer?",
        "required yazılmış bütün input öğelerini",
        {
          "Değeri required olan alanları":
            "value değil, niteliğin varlığı aranır.",
          "Boş bırakılmış alanları": "Bunun için sözde sınıf gerekir.",
          "required sınıfı olanları": "Sınıf nokta ile aranır.",
        },
        "Eşittir yoksa niteliğin bulunması yeter.",
        "Ayracın içinde eşittir var mı?",
      ),
      kv(
        "[class='kart'] neden çoğu zaman yanlış seçimdir?",
        'class="kart yeni" yazan öğeyi bulmaz',
        {
          "Köşeli ayraç sınıfta yasaktır":
            "Yasak değildir, ama tam değeri arar.",
          "Yalnız ilk öğeyi bulur": "Uyan bütün öğeleri bulur.",
          "JavaScript gerektirir": "Yalnız CSS'dir.",
        },
        "Tam değer karşılaştırması ek sınıfı kabul etmez; .kart eder.",
        "Öğenin ikinci sınıfı olsa ne olur?",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 3);
        return {
          s: "a[href$='.pdf'] kaç bağlantı seçer?",
          html: `${Array.from({ length: a }, (_, i) => `<a href="belge${i + 1}.pdf">Belge ${i + 1}</a>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `<a href="pdf-bilgi${i + 1}.html">Bilgi ${i + 1}</a>`).join("\n")}`,
          a: "Seçilen bağlantı",
          o: ["[data-pb-href$='.pdf']", "say", a],
          n: `$= sona bakar: ${a}. Adında pdf geçen ${b} bağlantı .html ile biter.`,
          i: "Adreslerin yalnız sonunu karşılaştır.",
          t: [[a + b, "Bu a[href*='pdf'] seçicisinin sonucu olurdu."]],
        };
      },
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 4);
        return {
          s: "input[required] kaç alanı seçer?",
          html: `${Array.from({ length: a }, (_, i) => `<input name="z${i + 1}" required>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `<input name="s${i + 1}">`).join("\n")}`,
          a: "Seçilen alan",
          o: ["input[required]", "say", a],
          n: `required yazan ${a} alan var.`,
          i: "Niteliği taşıyanları say.",
          t: [[a + b, "required olmayanlar seçilmez."]],
        };
      },
      (r) => {
        const g = int(r, 10, 40) * 10;
        const k = int(r, 5, 9) * 10;
        return {
          s: "Metin alanı kaç piksel genişliktedir?",
          html: '<input type="number" value="3">\n<input class="m" type="text">',
          css: `input {\n  box-sizing: border-box;\n  width: ${g}px;\n}\ninput[type='number'] {\n  width: ${k}px;\n}`,
          a: "Genişlik (piksel)",
          o: [".m", "g", g],
          n: `İkinci kural yalnız sayı alanını etkiler; metin alanı ${g} kalır.`,
          i: "Alanın türü hangi seçiciye uyuyor?",
          t: [[k, "Bu sayı alanının genişliği."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Yalnız e-posta alanının yazısı yeşil olsun.",
        '<input class="m" type="text">\n<input class="e" type="email">',
        "input[___='email'] {\n  color: rgb(23, 83, 27);\n}",
        [["type"]],
        [[".e", "color", "rgb(23, 83, 27)"]],
        "Alanın türü type niteliğindedir.",
        "HTML'de email değerini taşıyan nitelik.",
        [[0, ["name", "class"], "Bu niteliğin değeri email değil."]],
      ),
      bc(
        "Adında “kurs” geçen data-konu değerlerini seç.",
        '<p class="a" data-konu="yaz-kursu">Yaz kursu</p>\n<p class="b" data-konu="duyuru">Duyuru</p>',
        "[data-konu___='kurs'] {\n  font-weight: 700;\n}",
        [["*"]],
        [
          [".a", "font-weight", "700"],
          [".b", "font-weight", "400"],
        ],
        "*= değerin içinde arar.",
        "Yıldız işareti.",
        [[0, ["^"], "^= yalnız başlangıca bakar; değer “yaz” ile başlıyor."]],
      ),
      bc(
        "Kapalı (disabled) düğmeler yarı saydam olsun.",
        '<button disabled>Kapalı</button>\n<button class="acik">Açık</button>',
        "button[___] {\n  opacity: 0.5;\n}",
        [["disabled"]],
        [
          ["button:disabled", "opacity", "0.5"],
          [".acik", "opacity", "1"],
        ],
        "Eşittir yazılmazsa niteliğin bulunması yeter.",
        "HTML'de yazan nitelik.",
      ),
    ],
    kaynaklar: [
      ogren("Styling_basics/Attribute_selectors", "Nitelik seçicileri"),
      css("Selectors/Attribute_selectors", "Yazım başvurusu"),
    ],
  }),
  ders("w20-durum-siniflari", {
    neden:
      "Düğmenin üzerine gelince renginin değişmesi, zorunlu alanın işaretlenmesi, tablonun satırlarının sırayla boyanması için HTML'ye tek harf eklemene gerek yoktur.",
    nerede: "Düğme, bağlantı, form, tablo, liste.",
    hedefler: [
      "Kullanıcının etkileşimine göre biçim verir.",
      "nth-child kalıplarını okur ve öğeye sıraya göre ulaşır.",
    ],
    on: ["w20-nitelik-secicileri"],
    sure: 35,
    zorluk: 3,
    giris: [
      ornek(
        "Etkileşim durumları",
        [
          ":hover fare üzerindeyken, :focus-visible klavyeyle gelindiğinde, :active basılı tutulurken uygulanır.",
          "Telefonda fare yoktur; önemli bilgiyi yalnız :hover ile gösterme. Odak çizgisini silersen yerine görünen başka bir işaret koy.",
        ],
        [
          "<button>Kaydet</button>",
          "button {\n  border: 2px solid rgb(23, 83, 27);\n  background-color: rgb(255, 255, 255);\n}\nbutton:hover {\n  background-color: rgb(223, 240, 224);\n}\nbutton:focus-visible {\n  outline: 3px solid rgb(26, 90, 168);\n  outline-offset: 2px;\n}",
        ],
        [["button", "background-color", "rgb(255, 255, 255)"]],
      ),
      ornek(
        "Sıraya göre seçmek",
        "nth-child içindeki kalıp, öğenin üst öğe içindeki sırasını anlatır: odd tek, even çift, 3n her üçüncü, -n+2 ilk iki. first-child ve last-child uçları seçer.",
        [
          "<ul>\n  <li>Bir</li>\n  <li>İki</li>\n  <li>Üç</li>\n  <li>Dört</li>\n</ul>",
          "li:nth-child(even) {\n  background-color: rgb(238, 242, 238);\n}\nli:last-child {\n  font-weight: 700;\n}",
        ],
        [
          ["li:nth-child(2)", "background-color", "rgb(238, 242, 238)"],
          ["li:nth-child(3)", "background-color", "rgba(0, 0, 0, 0)"],
          ["li:nth-child(4)", "font-weight", "700"],
        ],
      ),
      bolum(
        "Form durumları",
        "Alanın değerine ve niteliklerine göre kendiliğinden değişirler.",
        tablo(
          ["Seçici", "Ne zaman?"],
          [":checked", "Kutu ya da düğme işaretli"],
          [":disabled", "Alan kapalı"],
          [":required", "Zorunlu alan"],
          [":user-invalid", "Kullanıcı yazdıktan sonra değer geçersiz"],
          [":placeholder-shown", "Alan boş, örnek metin görünüyor"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Dışarıda bırakmak ve gruplamak",
        ":not() uymayanı seçer. :is() seçenekleri kısaltır: :is(h1, h2, h3) a üç seçicinin yerini tutar. :has() içindekine göre üst öğeyi seçer.",
        [
          '<div class="kart"><img src="dag.svg" alt="Dağ" width="80" height="50"><p>Resimli</p></div>\n<div class="kart b"><p>Resimsiz</p></div>',
          ".kart:has(img) {\n  border: 2px solid rgb(23, 83, 27);\n}\n.kart:not(:has(img)) {\n  border: 2px dashed rgb(118, 127, 118);\n}",
        ],
        [
          [".kart", "border-top-style", "solid"],
          [".b", "border-top-style", "dashed"],
        ],
      ),
      ornek(
        "Sözde öğeler",
        "İki iki noktayla yazılır ve öğenin bir parçasını seçer: ::first-line ilk satır, ::placeholder örnek metin, ::marker liste işareti. ::before ve ::after ise CSS'nin eklediği süs parçalarıdır; content yazılmazsa oluşmaz. Önemli metni content içine yazma.",
        [
          '<p class="yeni">Seramik kursu</p>',
          ".yeni::before {\n  content: '★ ';\n  color: rgb(122, 91, 0);\n}",
        ],
        [[".yeni", "metin", "Seramik kursu"]],
      ),
    ],
    terimler: [
      [
        "sözde sınıf",
        "pseudo-class",
        "Öğenin durumunu ya da sırasını seçen yazım (:hover, :nth-child).",
      ],
      [
        "sözde öğe",
        "pseudo-element",
        "Öğenin bir parçasını ya da eklenen süsü seçen yazım (::before).",
      ],
      [
        "klavye odağı",
        "focus-visible",
        "Odağın görünür gösterilmesi gereken durum.",
      ],
    ],
    hatalar: [
      [
        "outline: none yazıp yerine bir şey koymamak.",
        "Klavye kullanan kişi nerede olduğunu göremez.",
        ":focus-visible için belirgin bir çizgi tanımla.",
      ],
      [
        "p:first-child ile “ilk paragrafı” seçtiğini sanmak.",
        "Öğe hem ilk çocuk hem p olmalıdır; önünde h2 varsa seçilmez.",
        "p:first-of-type kullan.",
      ],
    ],
    gercek: [
      "Uzun tablolarda satırların sırayla boyanması tbody tr:nth-child(even) kuralıyla yapılır; satır eklenince renkler kendiliğinden kayar.",
    ],
    kavram: [
      kv(
        "li:nth-child(3n) altı maddelik listede hangilerini seçer?",
        "3. ve 6. maddeyi",
        {
          "İlk üç maddeyi": "Bunun için -n+3 yazılır.",
          "Yalnız 3. maddeyi": "Bunun için 3 yazılır.",
          "3. maddeden sonrakileri": "Bunun için n+4 yazılır.",
        },
        "3n, üçün katlarıdır.",
        "Üçer say.",
      ),
      kv(
        "Bir bölümde önce h2, sonra p var. p:first-child bu paragrafı seçer mi?",
        "Hayır; ilk çocuk h2'dir",
        {
          "Evet; ilk paragraftır":
            "first-child türe değil, bütün çocuklar içindeki sıraya bakar.",
          "Evet; h2 sayılmaz": "Bütün öğeler sayılır.",
          "Yalnız fare üzerindeyken": "Etkileşimle ilgisi yok.",
        },
        "Türe göre ilk için p:first-of-type yazılır.",
        "İlk çocuk hangi öğe?",
      ),
      kv(
        "Klavyeyle gezen kullanıcı için hangi kural gereklidir?",
        ":focus-visible",
        {
          ":hover": "Yalnız fare içindir.",
          ":active": "Yalnız basılı tutulurken geçerlidir.",
          ":visited": "Ziyaret edilmiş bağlantıyı gösterir.",
        },
        "Odağın yeri görünmelidir.",
        "Tab ile gelince ne olur?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 5, 12);
        const k = pick(r, [2, 3]);
        return {
          s: `li:nth-child(${k}n) kaç maddeyi seçer?`,
          html: `<ul>\n${Array.from({ length: n }, (_, i) => `  <li>Madde ${i + 1}</li>`).join("\n")}\n</ul>`,
          a: "Seçilen madde",
          o: [`li:nth-child(${k}n)`, "say", Math.floor(n / k)],
          n: `1 ile ${n} arasında ${k} sayısının ${Math.floor(n / k)} katı var.`,
          i: `${k}, ${2 * k}, ${3 * k}… diye say.`,
          t: [[k, "Bu adım; seçilen sayı değil."]],
        };
      },
      (r) => {
        const n = int(r, 4, 9);
        const h = int(r, 2, 4) * 10;
        const e = int(r, 1, 3) * 10;
        return {
          s: "Liste kaç piksel yüksektir?",
          html: `<ul>\n${Array.from({ length: n }, (_, i) => `  <li>Madde ${i + 1}</li>`).join("\n")}\n</ul>`,
          css: `ul {\n  margin: 0;\n}\nli {\n  height: ${h}px;\n}\nli:first-child {\n  height: ${h + e}px;\n}`,
          a: "Yükseklik (piksel)",
          o: ["ul", "h", n * h + e],
          n: `${n} × ${h} + ${e} = ${n * h + e}. Yalnız ilk madde daha yüksek.`,
          i: "Kaç madde olağan yükseklikte?",
          t: [[n * h, "İlk maddenin fazlasını ekle."]],
        };
      },
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 4);
        return {
          s: ".kart:not(.kapali) kaç öğe seçer?",
          html: `${Array.from({ length: a }, (_, i) => `<p class="kart">Açık ${i + 1}</p>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `<p class="kart kapali">Kapalı ${i + 1}</p>`).join("\n")}`,
          a: "Seçilen öğe",
          o: [".kart:not(.kapali)", "say", a],
          n: `kapali sınıfı olmayan ${a} kart var.`,
          i: ":not içindekini dışarıda bırak.",
          t: [[b, "Bunlar dışarıda bırakılanlar."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Çift sıradaki maddeler kalın olsun.",
        '<ul>\n  <li class="b">Bir</li>\n  <li class="i">İki</li>\n</ul>',
        "li:nth-child(___) {\n  font-weight: 700;\n}",
        [["even", "2n"]],
        [
          [".i", "font-weight", "700"],
          [".b", "font-weight", "400"],
        ],
        "even çift, odd tek sıradır.",
        "“Çift” sözcüğünün İngilizcesi ya da 2'nin katları.",
        [[0, ["odd"], "odd tek sıradakileri seçer."]],
      ),
      bc(
        "Kapalı alanın zemini gri olsun.",
        '<input class="k" disabled>\n<input class="a">',
        "input:___ {\n  background-color: rgb(221, 221, 221);\n}",
        [["disabled"]],
        [[".k", "background-color", "rgb(221, 221, 221)"]],
        ":disabled kapalı alanı seçer.",
        "HTML niteliğiyle aynı ad.",
        [[0, ["enabled"], "enabled açık alanları seçer."]],
      ),
      bc(
        "İçinde resim olan kart çerçeveli olsun.",
        '<div class="kart r"><img src="kahve.svg" alt="Kahve" width="40" height="40"></div>\n<div class="kart y">Yazı</div>',
        ".kart:___(img) {\n  border: 2px solid rgb(23, 83, 27);\n}",
        [["has"]],
        [
          [".r", "border-top-width", "2px"],
          [".y", "border-top-width", "0px"],
        ],
        ":has() öğeyi içindekine göre seçer.",
        "“Var” anlamındaki üç harfli İngilizce sözcük.",
        [[0, ["is", "not"], "Bu sözde sınıf öğenin içine bakmaz."]],
      ),
    ],
    kaynaklar: [
      ogren(
        "Styling_basics/Pseudo_classes_and_elements",
        "Sözde sınıflar ve öğeler",
      ),
      css("Selectors/:nth-child", ":nth-child"),
    ],
  }),
  ders("w20-ozgulluk-hesabi", {
    neden:
      "İki kural aynı öğeye farklı renk verirse biri kazanır. Hangisinin neden kazandığını hesaplayamayan kişi !important yazar ve sorun büyür.",
    nerede: "Birden çok kişinin yazdığı her CSS dosyası.",
    hedefler: [
      "Seçicinin önceliğini üç sayı olarak hesaplar.",
      "Eşitlikte ve !important durumunda kazananı bulur.",
    ],
    on: ["w03-oncelik-ve-kalitim", "w20-durum-siniflari"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Üç basamaklı puan",
        "Her seçicinin puanı (kimlik, sınıf, öğe) sırasıyla yazılır. Karşılaştırma soldan başlar: tek bir kimlik, yüz sınıftan güçlüdür.",
        tablo(
          ["Seçici", "Kimlik", "Sınıf, nitelik, sözde sınıf", "Öğe, sözde öğe"],
          ["p", "0", "0", "1"],
          [".not", "0", "1", "0"],
          ["ul li.secili", "0", "1", "2"],
          ["#menu a:hover", "1", "1", "1"],
          ["*", "0", "0", "0"],
        ),
      ),
      ornek(
        "Puanı yüksek olan kazanır",
        "Aşağıda p kuralı daha sonra yazıldı ama .not daha puanlıdır; yazı yeşil kalır. Yalnız çakışan özellikler yarışır: yazı boyutu p kuralından gelir.",
        [
          '<p class="not">Toplantı salı günü</p>',
          ".not {\n  color: rgb(23, 83, 27);\n}\np {\n  color: rgb(163, 32, 32);\n  font-size: 20px;\n}",
        ],
        [
          [".not", "color", "rgb(23, 83, 27)"],
          [".not", "font-size", "20px"],
        ],
      ),
      ornek(
        "Eşitlikte sonuncu kazanır",
        'Puanlar aynıysa dosyada sonra yazılan geçerlidir. HTML\'deki class sırası (class="b a") hiçbir şeyi değiştirmez.',
        [
          '<p class="b a">Metin</p>',
          ".a {\n  color: rgb(26, 90, 168);\n}\n.b {\n  color: rgb(122, 91, 0);\n}",
        ],
        [["p", "color", "rgb(122, 91, 0)"]],
      ),
    ],
    ayrinti: [
      bolum("Sıralamanın tamamı", [
        "Tarayıcı bir özellik için kuralları şu sırayla eler: önce !important olanlar, sonra öğenin style niteliği, sonra katman sırası, sonra seçicinin puanı, en son yazım sırası.",
        "!important normal sırayı bozar; onu geçmek için yine !important gerekir. Başkasının yazdığı ve değiştiremediğin bir kuralı geçmek dışında kullanma.",
      ]),
      ornek(
        "Puanı sıfırlayan :where()",
        ":is() içindeki en yüksek puanı alır; :where() ise puan eklemez. Kolayca geçilebilmesini istediğin başlangıç kurallarını :where() ile yaz.",
        [
          '<p id="x" class="k">Metin</p>',
          ":where(#x) {\n  color: rgb(163, 32, 32);\n}\np {\n  color: rgb(23, 83, 27);\n}",
        ],
        [["p", "color", "rgb(23, 83, 27)"]],
      ),
      ornek(
        "Katmanlar",
        "@layer ile kurallar adlandırılmış katmanlara ayrılır. Sonra gelen katman, önceki katmandaki daha puanlı seçiciyi bile geçer. Hiçbir katmana konmamış kural ise bütün katmanları geçer. Büyük projelerde taban, bileşen ve yardımcı kurallar böyle ayrılır.",
        [
          '<p id="x">Metin</p>',
          "@layer taban, bilesen;\n@layer taban {\n  #x {\n    color: rgb(163, 32, 32);\n  }\n}\n@layer bilesen {\n  p {\n    color: rgb(23, 83, 27);\n  }\n}",
        ],
        [["p", "color", "rgb(23, 83, 27)"]],
      ),
    ],
    terimler: [
      ["özgüllük", "specificity", "Seçicinin öncelik puanı."],
      ["basamaklanma", "cascade", "Çakışan kurallardan birini seçme süreci."],
      [
        "katman",
        "cascade layer",
        "Kuralların önceliğini gruplayan @layer bölümü.",
      ],
    ],
    hatalar: [
      [
        "Kazanmak için seçiciyi uzattıkça uzatmak.",
        "Bir sonraki değişiklik daha da uzun seçici ister.",
        "Tek sınıflı seçicilerle yaz, sırayı düzenle.",
      ],
      [
        "Biçim için kimlik seçicisi kullanmak.",
        "Sınıfla geçilemez.",
        "Kimliği bağlantı hedefi ve label için sakla.",
      ],
    ],
    gercek: [
      "Geliştirici araçlarında kaybeden bildirimlerin üstü çizilidir; kazanan en üsttedir. Hata ararken önce oraya bakılır.",
    ],
    kavram: [
      kv(
        "#menu a ile .menu .bag a.secili çakışırsa hangisi kazanır?",
        "#menu a",
        {
          ".menu .bag a.secili":
            "Üç sınıf var ama kimlik daha soldaki basamaktır.",
          "Daha uzun olan": "Uzunluk değil, puan sayılır.",
          "Sonra yazılan": "Sıra yalnız puanlar eşitse önemlidir.",
        },
        "(1,0,1), (0,3,1)'den büyüktür.",
        "Önce kimlik basamağını karşılaştır.",
      ),
      kv(
        'class="kirmizi mavi" yazan öğede iki sınıfın renk kuralları eşit puanlı. Ne belirler?',
        "Kuralların CSS'deki sırası",
        {
          "Sınıfların HTML'deki sırası": "class içindeki sıra önemsizdir.",
          "Alfabetik sıra": "Ada bakılmaz.",
          "Rengin koyuluğu": "Değere bakılmaz.",
        },
        "Eşitlikte sonra yazılan kural geçerlidir.",
        "Sıra hangi dosyada aranır?",
      ),
      kv(
        "ul li.secili seçicisinin puanı nedir?",
        "(0,1,2)",
        {
          "(0,3,0)": "ul ve li öğedir, sınıf değil.",
          "(1,0,2)": "Kimlik yok.",
          "(0,1,1)": "İki öğe adı var.",
        },
        "Bir sınıf, iki öğe.",
        "Sınıfları ve öğeleri ayrı say.",
      ),
    ],
    olcu: [
      (r) => {
        const [a, b, c] = [int(r, 12, 18), int(r, 20, 26), int(r, 28, 36)];
        return {
          s: "Paragrafın yazı boyutu kaç pikseldir?",
          html: '<div id="ana"><p class="not">Metin</p></div>',
          css: `#ana p {\n  font-size: ${b}px;\n}\n.not {\n  font-size: ${a}px;\n}\np {\n  font-size: ${c}px;\n}`,
          a: "Yazı boyutu (piksel)",
          o: ["p", "font-size", b],
          n: `#ana p (1,0,1) en yüksek puandır: ${b}.`,
          i: "Hangi seçicide kimlik var?",
          t: [
            [c, "Son yazılan ama en düşük puanlı."],
            [a, "Sınıf, kimlikten zayıftır."],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 5, 20), int(r, 21, 40)];
        const ters = int(r, 0, 1) === 1;
        const [x, y] = ters ? [b, a] : [a, b];
        return {
          s: "Kutunun iç boşluğu soldan kaç pikseldir?",
          html: '<p class="iki bir">Metin</p>',
          css: `.bir {\n  padding-left: ${x}px;\n}\n.iki {\n  padding-left: ${y}px;\n}`,
          a: "Sol iç boşluk (piksel)",
          o: ["p", "padding-left", y],
          n: `Puanlar eşit; sonra yazılan .iki geçerlidir: ${y}.`,
          i: "Puanlar eşitse ne belirler?",
          t: [[x, "HTML'deki sınıf sırası önemli değildir."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 10, 30) * 10, int(r, 31, 50) * 10];
        return {
          s: "Kutu kaç piksel genişliktedir?",
          html: '<div id="k" class="kutu">Kutu</div>',
          css: `.kutu {\n  width: ${a}px !important;\n}\n#k {\n  width: ${b}px;\n}`,
          a: "Genişlik (piksel)",
          o: ["#k", "g", a],
          n: `!important olan bildirim önce gelir: ${a}.`,
          i: "Puandan önce ne aranır?",
          t: [[b, "Kimlik daha puanlı ama ötekinde !important var."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Yazı yeşil olsun; p kuralını silmeden, .not sınıfını kullan.",
        '<p class="not">Metin</p>',
        "p {\n  color: rgb(163, 32, 32);\n}\n___ {\n  color: rgb(23, 83, 27);\n}",
        [[".not", "p.not"]],
        [["p", "color", "rgb(23, 83, 27)"]],
        "Sınıf seçicisi öğe seçicisinden puanlıdır.",
        "Sınıf hangi işaretle başlar?",
        [[0, ["not"], "Nokta olmadan not adlı öğe aranır."]],
      ),
      bc(
        "Başlangıç kuralı puan eklemesin.",
        '<ul id="u"><li>Bir</li></ul>',
        ":___(#u) {\n  padding-left: 0;\n}\nul {\n  padding-left: 20px;\n}",
        [["where"]],
        [["ul", "padding-left", "20px"]],
        ":where() puanı sıfırdır; ul kuralı onu geçer.",
        "“Nerede” sözcüğünün İngilizcesi.",
        [[0, ["is"], ":is() içindeki kimliğin puanını alır."]],
      ),
      bc(
        "Kuralı bilesen katmanına koy.",
        "<p>Metin</p>",
        "@layer taban, bilesen;\n@___ bilesen {\n  p {\n    color: rgb(23, 83, 27);\n  }\n}\n@layer taban {\n  p {\n    color: rgb(163, 32, 32);\n  }\n}",
        [["layer"]],
        [["p", "color", "rgb(23, 83, 27)"]],
        "Katman sırasını ilk satır belirler; bilesen sonra geldiği için kazanır.",
        "İlk satırdaki sözcük.",
      ),
    ],
    kaynaklar: [
      ogren("Styling_basics/Handling_conflicts", "Çakışan kurallar"),
      css("At-rules/@layer", "@layer"),
    ],
  }),
  ders("w20-ozel-degerler", {
    neden:
      "Bazı özellikler üst öğeden kendiliğinden geçer, bazıları geçmez. Geçmeyeni geçirmek ya da geçeni sıfırlamak için dört hazır sözcük yeter.",
    nerede:
      "Düğme ve form alanlarının yazı tipi, bağlantı rengi, bileşen sıfırlama.",
    hedefler: [
      "Hangi özelliklerin devralındığını tahmin eder.",
      "inherit, initial, unset ve revert değerlerini ayırır.",
    ],
    on: ["w20-ozgulluk-hesabi"],
    sure: 25,
    zorluk: 3,
    giris: [
      ornek(
        "Neler devralınır?",
        "Yazıyla ilgili özellikler (color, font-size, line-height, text-align) içteki öğelere geçer. Kutuyla ilgili olanlar (border, padding, width, background) geçmez; geçseydi her iç öğe ayrı çerçeve alırdı.",
        [
          '<div class="kutu">\n  <p>Metin</p>\n</div>',
          ".kutu {\n  color: rgb(23, 83, 27);\n  border: 2px solid rgb(23, 83, 27);\n}",
        ],
        [
          ["p", "color", "rgb(23, 83, 27)"],
          ["p", "border-top-width", "0px"],
        ],
      ),
      ornek(
        "inherit: üsttekini al",
        "Düğme ve form alanları yazı tipini kendiliğinden devralmaz; tarayıcının küçük yazısını kullanır. font: inherit bunu düzeltir.",
        [
          '<div class="form">\n  <button class="a">Hazır</button>\n  <button class="b">Devralan</button>\n</div>',
          ".form {\n  font-size: 20px;\n}\n.b {\n  font: inherit;\n}",
        ],
        [
          [".b", "font-size", "20px"],
          [".a", "font-size", "13.3333px"],
        ],
      ),
      bolum(
        "Dört sözcük",
        "Her özellikte kullanılabilirler.",
        tablo(
          ["Değer", "Sonuç"],
          ["inherit", "Üst öğenin değeri"],
          [
            "initial",
            "Özelliğin CSS'deki ilk değeri (color için siyah, display için inline)",
          ],
          ["unset", "Devralınan özellikte inherit, ötekinde initial"],
          ["revert", "Tarayıcının hazır biçemi (h1 yine büyük ve kalın olur)"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "initial ile revert farkı",
        "Tarayıcı div öğesine display: block verir; ama display özelliğinin ilk değeri inline'dır. Bu yüzden initial div'i satır içi yapar, revert ise block bırakır.",
        [
          '<div class="i">initial</div>\n<div class="r">revert</div>',
          ".i {\n  display: initial;\n}\n.r {\n  display: revert;\n}",
        ],
        [
          [".i", "display", "inline"],
          [".r", "display", "block"],
        ],
      ),
      ornek(
        "all ile hepsini birden",
        "all özelliği neredeyse bütün özellikleri etkiler. all: unset düğmeyi çıplak bırakır; odak çizgisi de gider, onu yeniden yazmayı unutma.",
        [
          "<button>Sade düğme</button>",
          "button {\n  all: unset;\n  cursor: pointer;\n}\nbutton:focus-visible {\n  outline: 2px solid rgb(26, 90, 168);\n}",
        ],
        [["button", "border-top-width", "0px"]],
      ),
    ],
    terimler: [
      ["devralma", "inheritance", "Değerin üst öğeden içteki öğeye geçmesi."],
      [
        "ilk değer",
        "initial value",
        "Özelliğin hiçbir kural yokken aldığı değer.",
      ],
      [
        "tarayıcı biçemi",
        "user agent stylesheet",
        "Tarayıcının hazır CSS kuralları.",
      ],
    ],
    hatalar: [
      [
        "“Sıfırlamak” için h1'e font-size: initial yazıp eski boyutu beklemek.",
        "initial 16 piksellik ilk değere döner, başlığın hazır boyutuna değil.",
        "revert kullan.",
      ],
      [
        "Kenarlığın içteki öğelere de geçeceğini sanmak.",
        "Kutu özellikleri devralınmaz.",
        "Gerekiyorsa iç öğeye ayrıca yaz ya da inherit kullan.",
      ],
    ],
    gercek: [
      "Neredeyse her sitenin CSS'sinin başında button, input, select, textarea için font: inherit satırı bulunur.",
    ],
    kavram: [
      kv(
        "Hangisi içteki öğelere kendiliğinden geçer?",
        "color",
        {
          border: "Kutu özelliğidir; geçmez.",
          padding: "Kutu özelliğidir; geçmez.",
          "background-color":
            "Geçmez; arkası saydam olduğu için üstteki renk görünür.",
        },
        "Yazı özellikleri devralınır.",
        "Hangisi yazıyla ilgili?",
      ),
      kv(
        "Bağlantı, bulunduğu paragrafın renginde olsun. Hangisi?",
        "a { color: inherit; }",
        {
          "a { color: initial; }": "Siyah olur, paragrafın rengi değil.",
          "a { color: revert; }": "Tarayıcının mavisine döner.",
          "p { color: inherit; }": "Paragrafı değiştirir, bağlantıyı değil.",
        },
        "Tarayıcı a öğesine renk verdiği için devralma açıkça istenir.",
        "“Üsttekini al” hangi sözcük?",
      ),
      kv(
        "unset, color özelliğinde neye eşittir?",
        "inherit",
        {
          initial: "Devralınmayan özelliklerde öyledir.",
          revert: "revert tarayıcı biçemine döner.",
          none: "color'da none değeri yoktur.",
        },
        "color devralınan bir özelliktir.",
        "color devralınıyor mu?",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 18, 32);
        return {
          s: "span'ın yazı boyutu kaç pikseldir?",
          html: "<div><p>Metin <span>vurgu</span></p></div>",
          css: `div {\n  font-size: ${a}px;\n  padding: 12px;\n}`,
          a: "Yazı boyutu (piksel)",
          o: ["span", "font-size", a],
          n: `font-size div'den p'ye, oradan span'a geçer: ${a}.`,
          i: "Yazı boyutu devralınır mı?",
          t: [
            [16, "Üstte verilen boyut geçer."],
            [12, "Bu iç boşluk."],
          ],
        };
      },
      (r) => {
        const a = int(r, 5, 25);
        return {
          s: "Paragrafın sol iç boşluğu kaç pikseldir?",
          html: '<div class="k"><p>Metin</p></div>',
          css: `.k {\n  padding-left: ${a}px;\n}`,
          a: "Sol iç boşluk (piksel)",
          o: ["p", "padding-left", 0],
          n: "padding devralınmaz; p öğesinin kendi iç boşluğu 0'dır.",
          i: "Kutu özellikleri geçer mi?",
          t: [[a, "Bu dıştaki kutunun iç boşluğu."]],
        };
      },
      (r) => {
        const a = int(r, 5, 25);
        return {
          s: "Paragrafın sol iç boşluğu kaç pikseldir?",
          html: '<div class="k"><p>Metin</p></div>',
          css: `.k {\n  padding-left: ${a}px;\n}\np {\n  padding-left: inherit;\n}`,
          a: "Sol iç boşluk (piksel)",
          o: ["p", "padding-left", a],
          n: `inherit açıkça istendiği için üstteki değer alınır: ${a}.`,
          i: "inherit ne yapar?",
          t: [[0, "inherit yazılmasaydı 0 olurdu."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Düğme, bulunduğu yerin yazı tipini kullansın.",
        '<div class="d"><button>Tamam</button></div>',
        ".d {\n  font-size: 22px;\n}\nbutton {\n  font: ___;\n}",
        [["inherit", "unset"]],
        [["button", "font-size", "22px"]],
        "inherit üst öğenin değerini alır; font devralınan bir özellik olduğu için unset de aynı sonucu verir.",
        "“Miras almak” sözünün İngilizcesi.",
        [[0, ["initial"], "initial 16 piksellik ilk değere döner."]],
      ),
      bc(
        "Başlık, tarayıcının hazır görünümüne dönsün.",
        "<h1>Başlık</h1>",
        "h1 {\n  font-size: 12px;\n  font-size: ___;\n}",
        [["revert"]],
        [["h1", "font-size", "32px"]],
        "revert tarayıcı biçemindeki 2em değerine döner.",
        "“Geri dönmek” sözünün İngilizcesi.",
        [
          [
            0,
            ["initial", "unset", "inherit"],
            "Bu değer başlığı 16 piksel yapar.",
          ],
        ],
      ),
      bc(
        "Düğmenin bütün hazır biçemini tek satırda kaldır.",
        "<button>Sade</button>",
        "button {\n  ___: unset;\n}",
        [["all"]],
        [["button", "border-top-width", "0px"]],
        "all bütün özelliklere birden değer verir.",
        "“Hepsi” sözcüğünün İngilizcesi.",
      ),
    ],
    kaynaklar: [
      ogren("Styling_basics/Handling_conflicts", "Devralma ve çakışma"),
      css("Values/revert", "revert"),
      css("Properties/all", "all"),
    ],
  }),
);
