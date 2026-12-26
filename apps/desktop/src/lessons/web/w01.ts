/** W01 Sayfanın yapısı: listeler, tablolar ve anlamlı bölümler. */
import {
  bolum,
  ders,
  dersler,
  html,
  int,
  ogren,
  pick,
  sayfa,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("w01-listeler-ve-tablolar", {
    neden:
      "Birbirine benzeyen bilgiler liste ya da tablo olunca hem göz hem ekran okuyucu kaç öğe olduğunu ve hangi değerin neye ait olduğunu bilir.",
    nerede: "Alışveriş listeleri, menüler, ders programları, fiyat tabloları.",
    hedefler: [
      "ul ile ol arasında anlama göre seçim yapar.",
      "Başlık hücreleri olan bir veri tablosu kurar.",
    ],
    on: ["w00-basliklar-ve-metin"],
    sure: 35,
    zorluk: 2,
    giris: [
      sayfa(
        "Sırasız ve sıralı liste",
        "Sıra değişince anlam bozulmuyorsa ul, bozuluyorsa ol kullan. Her madde bir li öğesidir. ol numaraları kendisi koyar; araya madde eklersen yeniden sayar.",
        {
          html: "<h2>Malzemeler</h2>\n<ul>\n  <li>Un</li>\n  <li>Süt</li>\n  <li>Yumurta</li>\n</ul>\n<h2>Yapılışı</h2>\n<ol>\n  <li>Malzemeleri karıştır.</li>\n  <li>Tavayı ısıt.</li>\n  <li>Hamuru dök.</li>\n</ol>",
        },
        [
          ["ul > li", "say", 3],
          ["ol", "list-style-type", "decimal"],
        ],
      ),
      sayfa(
        "Liste içinde liste",
        "Alt liste, ait olduğu maddenin (li) içine yazılır; iki maddenin arasına değil.",
        {
          html: "<ul>\n  <li>Meyve\n    <ul>\n      <li>Elma</li>\n      <li>Armut</li>\n    </ul>\n  </li>\n  <li>Sebze</li>\n</ul>",
        },
        [
          ["body > ul > li", "say", 2],
          ["ul ul > li", "say", 2],
        ],
      ),
      sayfa(
        "Veri tablosu",
        [
          "table satırlardan (tr), satırlar hücrelerden oluşur. th başlık, td veri hücresidir. scope, başlığın sütuna mı satıra mı ait olduğunu söyler.",
          "caption tablonun adıdır. thead başlık satırını, tbody veri satırlarını toplar.",
        ],
        {
          html: '<table>\n  <caption>Haftalık program</caption>\n  <thead>\n    <tr>\n      <th scope="col">Gün</th>\n      <th scope="col">Ders</th>\n      <th scope="col">Saat</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <th scope="row">Salı</th>\n      <td>HTML</td>\n      <td>10.00</td>\n    </tr>\n    <tr>\n      <th scope="row">Perşembe</th>\n      <td>CSS</td>\n      <td>14.00</td>\n    </tr>\n  </tbody>\n</table>',
          css: "table {\n  border-collapse: collapse;\n}\nth,\ntd {\n  padding: 6px 12px;\n  border: 1px solid #767f76;\n  text-align: start;\n}",
        },
        [
          ["tbody tr", "say", 2],
          ["th", "say", 5],
          ["td", "say", 4],
        ],
      ),
    ],
    ayrinti: [
      sayfa(
        "Hücre birleştirme",
        "colspan bir hücreyi yana doğru, rowspan aşağı doğru genişletir. Birleşen hücrenin kapladığı yerlere ayrıca hücre yazılmaz.",
        {
          html: '<table border="1">\n  <tr>\n    <th colspan="2">Ada Yılmaz</th>\n  </tr>\n  <tr>\n    <td>Matematik</td>\n    <td>85</td>\n  </tr>\n</table>',
        },
        [
          ["tr:first-child > *", "say", 1],
          ["tr:last-child > *", "say", 2],
        ],
      ),
      bolum(
        "Tablo sayfa düzeni için değildir",
        "Eskiden sütunlu sayfalar tabloyla kurulurdu. Bugün bunun için CSS'de grid ve flexbox vardır. Tablo yalnız satır ve sütunu olan veri içindir.",
      ),
    ],
    terimler: [
      [
        "sırasız liste",
        "unordered list",
        "Sırası önemli olmayan maddeler; ul ile yazılır.",
      ],
      [
        "sıralı liste",
        "ordered list",
        "Sırası önemli olan maddeler; ol ile yazılır.",
      ],
      [
        "başlık hücresi",
        "table header cell",
        "Sütunun ya da satırın adını taşıyan th hücresi.",
      ],
      ["tablo açıklaması", "caption", "Tablonun adını veren öğe."],
    ],
    hatalar: [
      [
        "Maddeleri li olmadan ul içine yazmak.",
        "ul'nin doğrudan çocuğu yalnız li olmalıdır; ekran okuyucu madde sayısını söyleyemez.",
        "Her maddeyi <li>…</li> içine al.",
      ],
      [
        "Başlık satırında td kullanıp yazıyı kalın yapmak.",
        "Kalın görünür ama hangi hücrenin başlık olduğu bilinmez.",
        "Başlık için th kullan, scope ile yönünü söyle.",
      ],
    ],
    gercek: [
      "Sitelerin üst menüleri çoğunlukla ul ile yazılır, noktaları CSS ile gizlenir; ekran okuyucu “5 öğeli liste” der.",
    ],
    kavram: [
      {
        s: "Bir yemek tarifinin adımları için hangi öğe uygundur?",
        d: "ol",
        y: {
          ul: "Adımların sırası önemlidir; ul sırayı önemsiz sayar.",
          table: "Satır ve sütunlu veri yok, yalnız sıralı adımlar var.",
          p: "Adımlar tek paragrafta ayrı ayrı görünmez.",
        },
        n: "Sırası önemli maddeler sıralı listeye (ol) yazılır.",
        i: "Adımların yeri değişirse tarif bozulur mu?",
      },
      {
        s: "Tablonun sütun başlığı nasıl yazılır?",
        d: '<th scope="col">Fiyat</th>',
        y: {
          "<td>Fiyat</td>": "td veri hücresidir.",
          "<td><strong>Fiyat</strong></td>":
            "Kalın görünür ama başlık olduğu bildirilmez.",
          "<h2>Fiyat</h2>": "h2 sayfanın bölüm başlığıdır.",
        },
        n: 'th başlık hücresidir; scope="col" sütuna ait olduğunu söyler.',
        i: "Table header sözünün kısaltmasını ara.",
      },
      {
        s: "Alt liste nereye yazılır?",
        d: "Ait olduğu li öğesinin içine",
        y: {
          "İki li öğesinin arasına":
            "ul'nin doğrudan çocuğu yalnız li olabilir.",
          "Listenin dışına, hemen altına":
            "O zaman ayrı bir liste olur, alt liste olmaz.",
          "ul öğesinin niteliğine": "Nitelikler içerik taşımaz.",
        },
        n: "Alt liste bir maddenin parçasıdır; o maddenin içinde durur.",
        i: "Alt liste kime ait?",
      },
    ],
    olcu: [
      (r) => {
        const a = int(r, 2, 4);
        const b = int(r, 1, 3);
        return {
          s: "Dıştaki listenin doğrudan kaç maddesi vardır?",
          html: `<ul id="ana">\n  <li>Kitap\n    <ul>\n${Array.from({ length: a }, (_, i) => `      <li>Kitap ${i + 1}</li>`).join("\n")}\n    </ul>\n  </li>\n${Array.from({ length: b }, (_, i) => `  <li>Eşya ${i + 1}</li>`).join("\n")}\n</ul>`,
          a: "Madde sayısı",
          o: ["#ana > li", "say", b + 1],
          n: `Dıştaki listede “Kitap” ve ${b} eşya var: ${b + 1}. İçteki ${a} madde alt listenindir.`,
          i: "İçteki listenin maddeleri kimin çocuğu?",
          t: [[a + b + 1, "Alt listenin maddelerini de saydın."]],
        };
      },
      (r) => {
        const s = int(r, 2, 4);
        const k = int(r, 2, 4);
        return {
          s: "Tabloda kaç veri hücresi (td) vardır?",
          html: `<table>\n  <tr>${"<th>B</th>".repeat(k)}</tr>\n${Array.from({ length: s }, () => `  <tr>${"<td>x</td>".repeat(k)}</tr>`).join("\n")}\n</table>`,
          a: "td sayısı",
          o: ["td", "say", s * k],
          n: `${s} veri satırının her birinde ${k} hücre var: ${s} × ${k} = ${s * k}. Başlık satırındaki hücreler th'dir.`,
          i: "Başlık satırını ayır, kalan satırları sütun sayısıyla çarp.",
          t: [[(s + 1) * k, "Başlık satırındaki th hücrelerini de saydın."]],
        };
      },
      (r) => {
        const k = int(r, 2, 5);
        return {
          s: "İlk satırdaki hücre bütün tabloyu kaplasın diye colspan değeri kaç olmalıysa o yazılmış. İkinci satırda kaç hücre vardır?",
          html: `<table>\n  <tr><th colspan="${k}">Sonuçlar</th></tr>\n  <tr>${"<td>1</td>".repeat(k)}</tr>\n</table>`,
          a: "Hücre sayısı",
          o: ["tr:last-child > td", "say", k],
          n: `colspan="${k}", hücrenin ${k} sütun kapladığını söyler; alttaki satırda ${k} hücre vardır.`,
          i: "colspan, kaplanan sütun sayısıdır.",
          t: [[1, "Bu, ilk satırdaki hücre sayısı."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Numaralı liste oluştur.",
        alan: "html",
        k: "<___>\n  <li>Fişi tak.</li>\n  <li>Düğmeye bas.</li>\n</___>",
        a: [["ol"], ["ol"]],
        o: [["ol > li", "say", 2]],
        n: "ol, maddeleri kendiliğinden numaralar.",
        i: "Ordered list.",
        t: [[0, ["ul"], "ul numara koymaz; adımların sırası önemlidir."]],
      },
      {
        s: "Başlık hücresini tamamla.",
        alan: "html",
        k: '<table>\n  <tr><___ scope="col">Ürün</___></tr>\n  <tr><td>Defter</td></tr>\n</table>',
        a: [["th"], ["th"]],
        o: [["th[scope=col]", "metin", "Ürün"]],
        n: "Sütunun adı th hücresine yazılır.",
        i: "td veri hücresiydi; başlık hücresinin ikinci harfi farklı.",
        t: [[0, ["td"], "td veri hücresidir; başlık olduğu bilinmez."]],
      },
      {
        s: "Başlık hücresi üç sütunu kaplasın.",
        alan: "html",
        k: "<table>\n  <tr><th ___>Notlar</th></tr>\n  <tr><td>70</td><td>85</td><td>90</td></tr>\n</table>",
        a: [['colspan="3"', "colspan=3", "colspan='3'"]],
        o: [['th[colspan="3"]', "say", 1]],
        n: "colspan yana doğru kaplanan sütun sayısıdır.",
        i: "Column (sütun) ve span (kaplamak) sözcüklerinden oluşur.",
        t: [[0, ['rowspan="3"'], "rowspan aşağı doğru, satırları kaplar."]],
      },
    ],
    kaynaklar: [
      ogren("Structuring_content/Lists", "Listeler"),
      ogren("Structuring_content/HTML_table_basics", "HTML tabloları"),
    ],
  }),
  ders("w01-anlamli-yapi", {
    neden:
      "Her şeyi div ile yazarsan sayfa ekranda düzgün görünebilir ama menünün, asıl içeriğin ve alt bilginin yeri belli olmaz. Anlamlı öğeler bu bölümlere ad verir.",
    nerede: "Her sitenin üst bölümü, menüsü, ana içeriği ve alt bilgisi.",
    hedefler: [
      "header, nav, main, section, article ve footer öğelerini yerinde kullanır.",
      "div öğesini yalnız düzen için kullanır.",
    ],
    on: ["w00-baglantilar-ve-resimler", "w01-listeler-ve-tablolar"],
    sure: 30,
    zorluk: 2,
    giris: [
      sayfa(
        "Sayfanın bölgeleri",
        "Ekran okuyucu bu bölgelerin listesini verir; kullanıcı menüyü atlayıp doğrudan ana içeriğe geçer. main sayfada bir tane olur.",
        {
          html: '<header>\n  <p>Çınar Sineması</p>\n  <nav aria-label="Ana menü">\n    <a href="#film">Filmler</a>\n    <a href="#bilet">Bilet</a>\n  </nav>\n</header>\n<main>\n  <h1 id="film">Bu hafta</h1>\n  <p>Üç film gösterimde.</p>\n</main>\n<footer>\n  <p>Lale Sokak 5, İzmir</p>\n</footer>',
          css: "header,\nmain,\nfooter {\n  margin-bottom: 8px;\n  padding: 12px;\n  border: 1px solid #767f76;\n}",
        },
        [
          ["main", "say", 1],
          ["nav > a", "say", 2],
        ],
      ),
      sayfa(
        "article ve section",
        "article tek başına alınıp başka yere konsa da anlamlı kalan içeriktir: haber, ürün, yorum. section ise bir konunun bölümüdür ve genellikle kendi başlığı vardır.",
        {
          html: "<main>\n  <h1>Haberler</h1>\n  <section>\n    <h2>Spor</h2>\n    <article>\n      <h3>Yüzme yarışı bitti</h3>\n      <p>Takımımız üçüncü oldu.</p>\n    </article>\n    <article>\n      <h3>Yeni salon açılıyor</h3>\n      <p>Açılış cumartesi günü.</p>\n    </article>\n  </section>\n</main>",
        },
        [["section > article", "say", 2]],
      ),
      sayfa(
        "div ve span ne zaman?",
        "div ve span'ın anlamı yoktur. Uygun bir öğe yoksa, yalnız CSS ile düzen ya da renk vermek için kullanılırlar: div blok, span satır içi parçadır.",
        {
          html: '<p>Kalan bilet: <span class="sayi">12</span></p>\n<div class="kutular">\n  <p>A salonu</p>\n  <p>B salonu</p>\n</div>',
          css: ".sayi {\n  color: #a3180f;\n  font-weight: 700;\n}\n.kutular {\n  display: flex;\n  gap: 24px;\n}",
        },
        [
          [".sayi", "display", "inline"],
          [".kutular", "display", "flex"],
        ],
      ),
    ],
    ayrinti: [
      sayfa(
        "Düğme mi, bağlantı mı?",
        "Başka bir yere götürüyorsa a, bu sayfada bir iş yapıyorsa button. div'i tıklanır yapmak klavye kullananı dışarıda bırakır: div Tab tuşuyla seçilemez, Enter ile basılamaz.",
        {
          html: '<a href="#sepet">Sepete git</a>\n<button type="button">Sepete ekle</button>\n<p id="sepet">Sepetin boş.</p>',
        },
        [
          ["button", "say", 1],
          ["a", "say", 1],
        ],
      ),
      bolum(
        "Hangi öğeyi seçmeliyim?",
        "Aşağıdaki soruları sırayla sor; ilk uyan öğeyi kullan.",
        tablo(
          ["Soru", "Öğe"],
          ["Ana bağlantılar mı?", "nav"],
          ["Sayfanın asıl içeriği mi?", "main"],
          ["Tek başına da anlamlı mı?", "article"],
          ["Başlığı olan bir bölüm mü?", "section"],
          ["Asıl konuyla dolaylı ilgili ek bilgi mi?", "aside"],
          ["Yalnız düzen için mi gerekiyor?", "div"],
        ),
      ),
    ],
    terimler: [
      [
        "anlamlı HTML",
        "semantic HTML",
        "Öğeyi görünümüne göre değil, içeriğin anlamına göre seçmek.",
      ],
      [
        "sayfa bölgesi",
        "landmark",
        "Ekran okuyucunun atlayarak gidebildiği bölüm: main, nav, header, footer.",
      ],
      ["gezinme bölümü", "navigation", "Ana bağlantıları toplayan nav öğesi."],
      [
        "genel kapsayıcı",
        "generic container",
        "Anlam taşımayan div ve span öğeleri.",
      ],
    ],
    hatalar: [
      [
        "Her bölümü div ile yazmak.",
        "Sayfanın bölgeleri bilinmez; menüyü atlamak mümkün olmaz.",
        "Önce anlamlı öğe var mı diye bak, yoksa div kullan.",
      ],
      [
        "Tıklanan div yapmak.",
        "Klavyeyle ulaşılamaz ve ekran okuyucu düğme olduğunu söylemez.",
        "İş yapan öğe için button kullan.",
      ],
      [
        "Bir sayfaya iki main koymak.",
        "“Ana içeriğe geç” komutu nereye gideceğini bilemez.",
        "Asıl içeriği tek main içinde topla.",
      ],
    ],
    gercek: [
      "Tarayıcıların okuma görünümü, reklam ve menüleri atıp yazıyı bulmak için article ve main öğelerinden yararlanır.",
    ],
    kavram: [
      {
        s: "Sitenin ana menüsünü hangi öğe sarmalıdır?",
        d: "nav",
        y: {
          main: "main sayfanın asıl içeriğidir.",
          article: "article tek başına anlamlı içeriktir; menü öyle değildir.",
          div: "Çalışır ama menü olduğu anlaşılmaz.",
        },
        n: "Ana bağlantılar nav (navigation) öğesinde toplanır.",
        i: "“Gezinme” sözcüğünün İngilizcesinin kısaltması.",
      },
      {
        s: "Bir forumda her kullanıcının yorumu hangi öğeyle yazılmalıdır?",
        d: "article",
        y: {
          footer: "footer kapanış bilgileri içindir.",
          span: "span satır içi, anlamsız bir parçadır.",
          nav: "nav bağlantı listesi içindir.",
        },
        n: "Yorum tek başına da anlamlıdır; article bunun içindir.",
        i: "İçerik başka bir sayfaya konsa anlamını korur mu?",
      },
      {
        s: "“Karanlık görünüme geç” işini yapan öğe hangisi olmalıdır?",
        d: "button",
        y: {
          a: "Başka bir yere gidilmiyor; bağlantı değil.",
          div: "Klavyeyle kullanılamaz.",
          p: "Paragraf tıklanacak bir denetim değildir.",
        },
        n: "Bu sayfada bir iş yapıldığı için button doğru öğedir.",
        i: "Bir yere mi gidiliyor, bir iş mi yapılıyor?",
      },
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 5);
        return {
          s: "Ana içerikte kaç bağımsız içerik (article) vardır?",
          html: `<header><p>Blog</p></header>\n<main>\n${Array.from({ length: n }, (_, i) => `  <article><h2>Yazı ${i + 1}</h2></article>`).join("\n")}\n</main>\n<footer><p>2026</p></footer>`,
          a: "article sayısı",
          o: ["main > article", "say", n],
          n: `main içinde ${n} article var; header ve footer onun dışındadır.`,
          i: "Yalnız main öğesinin içine bak.",
          t: [[n + 2, "header ve footer article değildir."]],
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Klavyede Tab tuşuyla bu öğelerin kaçına ulaşılır?",
          html: `<div class="dugme">Sil</div>\n${Array.from({ length: n }, (_, i) => `<button>İşlem ${i + 1}</button>`).join("\n")}\n<a href="#ust">Yukarı</a>`,
          a: "Ulaşılan öğe",
          o: ["button, a[href]", "say", n + 1],
          n: `${n} button ve 1 bağlantıya ulaşılır. div odak almaz.`,
          i: "div klavyeyle seçilebilir mi?",
          t: [
            [n + 2, "div'e Tab tuşuyla ulaşılamaz."],
            [n, "href'i olan bağlantıya da Tab ile ulaşılır."],
          ],
        };
      },
      (r) => {
        const n = int(r, 1, 3);
        const m = pick(r, [1, 2]);
        return {
          s: "Sayfada anlam taşımayan kaç genel kapsayıcı (div) vardır?",
          html: `<main>\n  <section><h2>A</h2></section>\n${"  <div>Kutu</div>\n".repeat(n)}${"  <aside>Not</aside>\n".repeat(m)}</main>`,
          a: "div sayısı",
          o: ["div", "say", n],
          n: `${n} div var. section, aside ve main anlam taşır.`,
          i: "Yalnız adı div olanları say.",
          t: [[n + m, "aside anlamı olan bir öğedir: ek bilgi."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Sayfanın asıl içeriğini saran öğeyi yaz.",
        alan: "html",
        k: "<header>Kütüphane</header>\n<___>\n  <h1>Yeni kitaplar</h1>\n</___>",
        a: [["main"], ["main"]],
        o: [["main > h1", "metin", "Yeni kitaplar"]],
        n: "main, sayfanın asıl içeriğidir ve bir tane olur.",
        i: "“Ana” sözcüğünün İngilizcesi.",
        t: [
          [
            0,
            ["body"],
            "body bütün sayfadır; menü ve alt bilgi de onun içindedir.",
          ],
        ],
      },
      {
        s: "Menüyü anlamlı öğeyle sar.",
        alan: "html",
        k: '<___ aria-label="Ana menü">\n  <a href="#a">Ana sayfa</a>\n  <a href="#b">İletişim</a>\n</___>',
        a: [["nav"], ["nav"]],
        o: [["nav > a", "say", 2]],
        n: "nav, ana bağlantıların bölgesidir.",
        i: "Navigation sözcüğünün ilk üç harfi.",
        t: [
          [
            0,
            ["menu"],
            "menu bir araç çubuğu listesidir; site gezinmesi için nav kullanılır.",
          ],
        ],
      },
      {
        s: "“Kaydet” işini yapan, klavyeyle de kullanılabilen öğeyi yaz.",
        alan: "html",
        k: '<___ type="button">Kaydet</___>',
        a: [["button"], ["button"]],
        o: [["button", "metin", "Kaydet"]],
        n: "button klavye ve ekran okuyucu desteğini kendisi getirir.",
        i: "“Düğme” sözcüğünün İngilizcesi.",
        t: [[0, ["div"], "div odak almaz; Enter tuşuyla çalışmaz."]],
      },
    ],
    kaynaklar: [
      ogren("Structuring_content/Structuring_documents", "Belge yapısı"),
      html("Elements/main", "main öğesi"),
    ],
  }),
);
