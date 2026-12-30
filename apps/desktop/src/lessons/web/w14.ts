/** W14 Nitelikli sayfa (0.9.6): erişilebilir HTML, arama motorları, site dosyaları ve bütün bir sayfa. */
import {
  bh,
  bolum,
  ders,
  dersler,
  html,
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
  ders("w14-erisilebilir-html", {
    neden:
      "Sayfayı fareyle değil klavyeyle, gözle değil kulakla kullanan insanlar var. Doğru HTML bu desteğin büyük bölümünü bedava verir.",
    nerede:
      "Her sayfa; birçok ülkede kamu ve büyük şirket sitelerinde yasal bir gerekliliktir.",
    hedefler: [
      "Başlık sırasını, bölge öğelerini ve erişilebilir adları denetler.",
      "aria niteliğine yalnız gerekince başvurur.",
    ],
    on: ["w12-dugme-ve-gonderme", "w13-duyarli-resimler"],
    sure: 35,
    zorluk: 3,
    giris: [
      ornek(
        "Ekran okuyucunun duyduğu sayfa",
        [
          "Ekran okuyucu kullanan kişi sayfayı baştan sona dinlemez; başlıktan başlığa ve bölgeden bölgeye atlar. header, nav, main ve footer bu durakları kendiliğinden oluşturur.",
          "“İçeriğe geç” bağlantısı, klavye kullananı her sayfada bütün menüyü geçmekten kurtarır.",
        ],
        [
          '<a href="#icerik">İçeriğe geç</a>\n<header>\n  <nav aria-label="Ana menü"><a href="#">Ana sayfa</a> <a href="#">Kurslar</a></nav>\n</header>\n<main id="icerik">\n  <h1>Seramik kursu</h1>\n  <h2>Program</h2>\n  <p>Salı akşamları.</p>\n  <h2>Ücret</h2>\n  <p>Aylık 900 TL.</p>\n</main>\n<footer><p>Çarşı içi</p></footer>',
        ],
        [
          ["main", "say", 1],
          ["h1", "say", 1],
          ["nav[aria-label]", "say", 1],
        ],
      ),
      ornek(
        "Erişilebilir ad",
        "Her denetimin bir adı olmalıdır. Ad önce görünen yazıdan gelir. Yalnız simge varsa aria-label ile verilir; simgenin kendisi aria-hidden ile gizlenir.",
        [
          '<button aria-label="Pencereyi kapat"><span aria-hidden="true">×</span></button>\n<button>Kaydet</button>',
        ],
        [
          ["button", "say", 2],
          ["button[aria-label]", "say", 1],
        ],
      ),
      bolum(
        "Önce HTML, sonra ARIA",
        'ARIA nitelikleri öğenin ne olduğunu söyler ama davranışını değiştirmez. role="button" yazılan div, klavyeyle odaklanmaz ve Enter\'a yanıt vermez. Hazır öğe varsa onu kullan.',
        tablo(
          ["Yerine", "Kullan"],
          ['<div role="button">', "<button>"],
          ['<div role="navigation">', "<nav>"],
          ['<span role="checkbox">', '<input type="checkbox">'],
          ['<p aria-label="…">', "Görünen metin"],
        ),
      ),
    ],
    ayrinti: [
      bolum("Beş dakikalık denetim", [
        "1. Fareyi bırak; Tab ile bütün bağlantı ve düğmelere ulaş. Odağın nerede olduğu görünmeli.",
        "2. Başlıkları sırayla oku; h2'den h4'e atlama olmamalı.",
        '3. Resimlerin alt metnini oku; süs resimlerinde alt="" olmalı.',
        "4. Sayfayı %200 büyüt; yazı kesilmemeli.",
        "5. Bilginin yalnız renkle verilmediğine bak.",
      ]),
      ornek(
        "Değişen metni duyurmak",
        'JavaScript bir metni değiştirince ekran okuyucu bunu fark etmeyebilir. role="status" olan öğenin içeriği değişince nazikçe okunur. Öğe baştan sayfada durmalı, yalnız metni değişmelidir.',
        [
          '<button id="ekle">Sepete ekle</button>\n<p id="durum" role="status"></p>',
          "",
          "document.querySelector('#ekle').addEventListener('click', () => {\n  document.querySelector('#durum').textContent = 'Ürün sepete eklendi.';\n});",
        ],
        [["#durum", "metin", "Ürün sepete eklendi."]],
        { olaylar: ["tikla #ekle"] },
      ),
    ],
    terimler: [
      [
        "erişilebilirlik",
        "accessibility",
        "Sayfayı engeli olan kişilerin de kullanabilmesi.",
      ],
      [
        "ekran okuyucu",
        "screen reader",
        "Sayfayı sesle ya da kabartma yazıyla aktaran program.",
      ],
      [
        "bölge",
        "landmark",
        "header, nav, main gibi, doğrudan gidilebilen sayfa parçası.",
      ],
      [
        "erişilebilir ad",
        "accessible name",
        "Bir denetimin yardımcı teknolojiye söylenen adı.",
      ],
    ],
    hatalar: [
      [
        "Bağlantıya “buraya tıkla” yazmak.",
        "Bağlantı listesi ayrı okununca nereye gittiği anlaşılmaz.",
        "“Fiyat listesini aç” gibi hedefi anlat.",
      ],
      [
        "Büyük yazı için h3, küçük yazı için h5 seçmek.",
        "Sayfanın ana hatları bozulur.",
        "Seviyeyi yapıya göre seç, boyutu CSS ile ver.",
      ],
    ],
    gercek: [
      "Bankaların ve belediyelerin sitelerinde “İçeriğe geç” bağlantısı vardır; sayfayı açıp Tab'a basınca görünür.",
    ],
    kavram: [
      kv(
        "Yalnız çöp kutusu simgesi olan düğmenin adı nasıl verilir?",
        'aria-label="Notu sil"',
        {
          'class="sil"': "Sınıf adı okunmaz.",
          'alt="Sil"': "alt yalnız resimlerde kullanılır.",
          'id="sil"': "Kimlik okunmaz.",
        },
        "aria-label görünen yazı yokken ad verir.",
        "Hangi nitelik okunur?",
      ),
      kv(
        "Tıklanınca kayıt yapan bir div var. En iyi düzeltme hangisi?",
        "Onu button yapmak",
        {
          'role="button" eklemek': "Klavye desteği yine gelmez.",
          "Rengini değiştirmek": "Davranış aynı kalır.",
          'aria-hidden="true" eklemek':
            "Öğe ekran okuyucudan bütünüyle gizlenir.",
        },
        "button odaklanır, Enter ve boşlukla çalışır.",
        "Hazır öğe var mı?",
      ),
      kv(
        "Metnin yanındaki süs çizgisi resminde alt ne olmalı?",
        'alt=""',
        {
          'alt="süs çizgisi resmi"': "Dinleyen kişiye yararsız bilgi okur.",
          "alt hiç yazılmamalı": "Ekran okuyucu dosya adını okuyabilir.",
          'alt="deniz.svg"': "Dosya adı bilgi vermez.",
        },
        "Boş alt, “bunu atla” demektir.",
        "Resim çıkarılsa bilgi eksilir mi?",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 1, 3);
        const b = int(r, 1, 3);
        const c = int(r, 1, 2);
        return {
          s: "Kaç resmin alt niteliği hiç yazılmamış?",
          html: `${Array.from({ length: a }, (_, i) => `<img src="dag.svg" alt="Dağ ${i + 1}" width="40" height="25">`).join("\n")}\n${Array.from({ length: b }, () => '<img src="kahve.svg" width="40" height="40">').join("\n")}\n${Array.from({ length: c }, () => '<img src="deniz.svg" alt="" width="40" height="25">').join("\n")}`,
          a: "alt yazılmamış resim",
          o: ["img:not([alt])", "say", b],
          n: `${b} resimde alt yok. alt="" yazmak eksiklik değildir; süs resmi demektir.`,
          i: 'alt="" ile alt yazmamak aynı mı?',
          t: [[b + c, "Boş alt bilerek yazılmıştır; onu sayma."]],
        };
      },
      (r) => {
        const a = int(r, 1, 3);
        const b = int(r, 1, 3);
        return {
          s: "Tab tuşuyla kaç öğeye ulaşılır?",
          html: `${Array.from({ length: a }, (_, i) => `<button>İşlem ${i + 1}</button>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `<div role="button">Kutu ${i + 1}</div>`).join("\n")}\n<a href="#">Yardım</a>`,
          a: "Ulaşılan öğe",
          o: ["button, a[href]", "say", a + 1],
          n: `${a} düğme ve bir bağlantı: ${a + 1}. role yazmak div'e odak kazandırmaz.`,
          i: "Hangi öğeler kendiliğinden odak alır?",
          t: [[a + b + 1, "div öğeleri tabindex olmadan odak almaz."]],
        };
      },
      (r) => {
        const n = int(r, 2, 5);
        const k = int(r, 1, 3);
        return {
          s: "Sayfanın ana bölüm başlığı (h2) kaç tanedir?",
          html: `<h1>Kitaplık</h1>\n${Array.from({ length: n }, (_, i) => `<h2>Bölüm ${i + 1}</h2>${i === 0 ? Array.from({ length: k }, (_, j) => `\n<h3>Alt ${j + 1}</h3>`).join("") : ""}`).join("\n")}`,
          a: "h2 sayısı",
          o: ["h2", "say", n],
          n: `${n} ana bölüm var; h3'ler ilk bölümün altındadır.`,
          i: "Yalnız ikinci düzeyi say.",
          t: [[n + k, "h3 alt başlıktır."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Simgeli düğmeye ad ver.",
        '<button ___="Ara"><span aria-hidden="true">🔍</span></button>',
        [["aria-label"]],
        [["button[aria-label]", "say", 1]],
        "aria-label görünen yazısı olmayan denetimi adlandırır.",
        "aria- ile başlar.",
        [[0, ["alt", "name"], "Bu nitelik düğmeye okunan ad vermez."]],
      ),
      bh(
        "“İçeriğe geç” bağlantısının hedefini kur.",
        '<a href="#icerik">İçeriğe geç</a>\n<main ___="icerik">\n  <h1>Haberler</h1>\n</main>',
        [["id"]],
        [["main#icerik", "say", 1]],
        "Bağlantı # işaretinden sonraki kimliği arar.",
        "Sayfada tek olan ad.",
        [[0, ["class", "name"], "Bağlantı hedefi kimlikle bulunur."]],
      ),
      bh(
        "Süs simgesi okunmasın.",
        '<p><span aria-hidden="___">★</span> Yeni ürün</p>',
        [["true"]],
        [['span[aria-hidden="true"]', "say", 1]],
        'aria-hidden="true" öğeyi yalnız yardımcı teknolojiden gizler; ekranda görünür.',
        "“Doğru” sözcüğünün İngilizcesi.",
        [[0, ["false"], "false gizlemez."]],
      ),
    ],
    kaynaklar: [
      ogren("Accessibility/HTML", "Erişilebilir HTML"),
      mdn("Web/Accessibility/ARIA", "ARIA"),
    ],
  }),
  ders("w14-arama-motorlari", {
    neden:
      "İyi bir sayfa bulunamazsa işe yaramaz. Arama motoru görüntüyü değil HTML'yi okur; başlığın ve açıklaman sonuç sayfasındaki vitrinin olur.",
    nerede: "Dükkân, blog, etkinlik ve haber sayfaları.",
    hedefler: [
      "Sayfaya özgü başlık ve açıklama yazar.",
      "Arama sonucunu etkileyen HTML parçalarını sayar.",
    ],
    on: ["w10-belge-bilgileri", "w14-erisilebilir-html"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum("Arama motoru ne yapar?", [
        "Web gezgini (crawler) denen bir program bağlantıları izleyerek sayfaları gezer, metinlerini okuyup dizine ekler. Arama yapılınca dizindeki sayfaları sorguya uygunluğuna göre sıralar.",
        "Sıralamayı kimse garanti edemez. Senin elinde olan, sayfanın ne anlattığını açıkça yazmaktır.",
      ]),
      kodlu(
        "Vitrin: başlık ve açıklama",
        "title sonuçtaki tıklanan başlıktır; her sayfada farklı olmalı ve konuyu öne almalıdır. description sıralamayı yükseltmez ama kullanıcının tıklama kararını etkiler. Arama motoru uygun bulmazsa başka bir metin de gösterebilir.",
        '<head>\n  <meta charset="utf-8">\n  <title>Başlangıç seramik kursu | Çamur Atölyesi</title>\n  <meta name="description" content="Dört haftalık seramik kursu. Salı akşamları, malzeme dahil. Kontenjan 8 kişi.">\n  <link rel="canonical" href="https://ornek.com/kurslar/seramik">\n</head>',
      ),
      ornek(
        "Gövdede ne okunur?",
        "Konuyu anlatan tek bir h1, sıralı alt başlıklar, anlamlı bağlantı metinleri ve resimlerin alt metni. Bunların hepsi ziyaretçiye de yarar; arama için ayrı bir “gizli metin” yazılmaz.",
        [
          '<main>\n  <h1>Başlangıç seramik kursu</h1>\n  <p>Dört haftada ilk kâseni yap.</p>\n  <h2>Neler öğreneceksin?</h2>\n  <ul><li>Çamuru hazırlamak</li><li>Tornada şekil vermek</li></ul>\n  <img src="kahve.svg" alt="Kursta yapılmış iki el işi fincan" width="120" height="120">\n  <p><a href="#">Kurs takvimini gör</a></p>\n</main>',
        ],
        [
          ["h1", "say", 1],
          ["img[alt]", "say", 1],
          ["a", "metin", "Kurs takvimini gör"],
        ],
      ),
    ],
    ayrinti: [
      bolum(
        "Paylaşım kartı",
        "Bağlantı bir sohbete yapıştırılınca çıkan kart Open Graph bilgilerinden kurulur: og:title, og:description ve og:image. og:image tam adres (https ile başlayan) olmalıdır.",
      ),
      bolum(
        "Site düzeyindeki dosyalar",
        'robots.txt hangi klasörlerin gezilmeyeceğini söyler; bir güvenlik önlemi değildir, herkes okuyabilir. sitemap.xml sayfaların listesidir ve büyük sitelerde yeni sayfaların bulunmasını hızlandırır. Bir sayfanın sonuçlarda hiç çıkmaması için baş bölüme <meta name="robots" content="noindex"> yazılır. Bu sayfayı robots.txt ile kapatma: gezgin sayfayı açamazsa noindex satırını da okuyamaz.',
      ),
    ],
    terimler: [
      [
        "arama motoru iyileştirmesi",
        "SEO",
        "Sayfanın aramada doğru anlaşılması için yapılan işler.",
      ],
      ["dizin", "index", "Arama motorunun okuduğu sayfaların kaydı."],
      [
        "asıl adres",
        "canonical URL",
        "Aynı içeriğe giden adreslerden tercih edileni.",
      ],
    ],
    hatalar: [
      [
        "Bütün sayfalara aynı title'ı yazmak.",
        "Sonuçlarda hangisinin hangisi olduğu anlaşılmaz.",
        "Önce sayfanın konusunu, sonra site adını yaz.",
      ],
      [
        "Aynı sözcüğü metinde onlarca kez yinelemek.",
        "Okuyanı bıktırır; arama motorları bunu istenmeyen davranış sayar.",
        "İnsan için, doğal bir dille yaz.",
      ],
    ],
    gercek: [
      "Bir kafenin sayfasında adres ve çalışma saati resim içinde duruyorsa aramada çıkmaz; metin olarak yazılınca çıkar.",
    ],
    kavram: [
      kv(
        "Hangi title daha iyidir?",
        "Ekşi mayalı ekmek tarifi | Mutfak Defteri",
        {
          "Ana sayfa": "Konuyu anlatmaz.",
          "ekmek ekmek tarifi ekmek yapımı ucuz ekmek":
            "Sözcük yığını; okunmaz ve güven vermez.",
          "Mutfak Defteri": "Sayfanın konusu yok; bütün sayfalarda aynı olur.",
        },
        "Önce konu, sonra site adı.",
        "Arayan kişi hangisine tıklar?",
      ),
      kv(
        "Gizli kalması gereken belgeleri robots.txt ile korumak neden yanlıştır?",
        "Dosyayı herkes okur; yalnız bir ricadır",
        {
          "robots.txt yalnız resimler içindir": "Her tür adres yazılabilir.",
          "Dosya çok yavaş çalışır": "Hızla ilgisi yok.",
          "Yalnız Google okuyabilir": "Herkes açabilir.",
        },
        "Gizli belge oturum açma ve yetkiyle korunur.",
        "Dosyaya kim erişebilir?",
      ),
      kv(
        "description bilgisi neye yarar?",
        "Sonuçta başlığın altında görünebilecek özete",
        {
          "Sayfanın hızını artırmaya": "Hızı etkilemez.",
          "Sayfanın ilk paragrafını yazmaya": "Gövdede görünmez.",
          "Birinci sırayı garanti etmeye":
            "Hiçbir etiket sırayı garanti etmez.",
        },
        "Kullanıcının tıklama kararına yardım eder.",
        "Sonuç sayfasını gözünde canlandır.",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 3);
        return {
          s: "Kaç bağlantının metni gittiği yeri anlatmıyor?",
          html: `${[
            "Fiyat listesi",
            "Kurs takvimi",
            "Yol tarifi",
            "Sık sorulan sorular",
          ]
            .slice(0, a)
            .map((x) => `<a href="#">${x}</a>`)
            .join(
              "\n",
            )}\n${Array.from({ length: b }, () => '<a class="b" href="#">Buraya tıkla</a>').join("\n")}`,
          a: "Belirsiz bağlantı",
          o: ["a.b", "say", b],
          n: `“Buraya tıkla” yazan ${b} bağlantı hedefini söylemez.`,
          i: "Yalnız bağlantı metnini okuyup hedefi tahmin et.",
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Bu sayfada kaç h1 fazladan yazılmış? (Bir sayfada konuyu tek h1 anlatsın.)",
          html: Array.from(
            { length: n },
            (_, i) => `<h1>Başlık ${i + 1}</h1>`,
          ).join("\n"),
          a: "Fazla başlık",
          o: ["h1 ~ h1", "say", n - 1],
          n: `${n} başlıktan biri yeter; ${n - 1} tanesi h2 olmalı.`,
          i: "Toplamdan bir çıkar.",
          t: [[n, "Biri kalmalı."]],
        };
      },
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 3);
        return {
          s: "Arama motorunun metin olarak okuyabileceği kaç adres satırı var? (Resmin içindeki yazı okunmaz.)",
          html: `${Array.from({ length: a }, (_, i) => `<p>Şube ${i + 1}: Çarşı Sokak ${i + 3}</p>`).join("\n")}\n${Array.from({ length: b }, () => '<img src="deniz.svg" alt="" width="60" height="38">').join("\n")}`,
          a: "Okunan adres",
          o: ["p", "say", a],
          n: `Metin olan ${a} satır okunur; alt metni boş resimler bilgi vermez.`,
          i: "Resimlerin alt metnine bak.",
          t: [[a + b, "Resimlerin alt metni boş."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Sayfanın konusunu anlatan ana başlığı kur.",
        "<main>\n  <___>Çocuklar için satranç kursu</___>\n  <h2>Program</h2>\n</main>",
        [["h1"], ["h1"]],
        [["main > h1", "say", 1]],
        "h1 sayfanın konusudur.",
        "En üst düzey başlık.",
        [[0, ["title"], "title baş bölümde durur; sayfada görünmez."]],
      ),
      bh(
        "Resmi göremeyen kişiye ve arama motoruna içeriğini anlat.",
        '<img src="kitap.svg" ___="Yeşil kapaklı kitap" width="60" height="80">',
        [["alt"]],
        [["img[alt]", "say", 1]],
        "alt resmin yerini tutan metindir.",
        "“Alternatif” sözcüğünün ilk üç harfi.",
        [
          [
            0,
            ["title"],
            "title üzerine gelince çıkan nottur; alt yerine geçmez.",
          ],
        ],
      ),
      bh(
        "Bağlantıyı gittiği yeri anlatacak biçimde kur.",
        '<p>Program değişti. <a ___="#takvim">Yeni takvimi gör</a></p>',
        [["href"]],
        [["a[href]", "metin", "Yeni takvimi gör"]],
        "href bağlantının hedefidir; robotlar da bağlantıları izler.",
        "Bağlantının adres niteliği.",
        [[0, ["src"], "src resim ve betik dosyaları içindir."]],
      ),
    ],
    kaynaklar: [
      mdn("Glossary/SEO", "SEO"),
      html("Elements/meta/name", "meta adları"),
      mdn(
        "Web/Security/Practical_implementation_guides/Robots_txt",
        "robots.txt",
      ),
    ],
  }),
  ders("w14-site-dosyalari", {
    neden:
      "Tek sayfadan çok sayfalı siteye geçince bozulan bağlantıların çoğu dosyaların dağınık durmasından ve adların rastgele verilmesinden doğar.",
    nerede: "Birden çok sayfası olan her site.",
    hedefler: [
      "Klasör düzeni kurup dosya adlarını kurala göre verir.",
      "Bir sayfadan ötekine, resme ve CSS'ye doğru yolu yazar.",
    ],
    on: ["w10-adres-yollari"],
    sure: 25,
    zorluk: 2,
    giris: [
      kodlu(
        "Yalın bir düzen",
        "Küçük bir sitede dört beş sayfa için şu düzen yeter. index.html adı özeldir: klasör adresi açılınca sunucu bu dosyayı gösterir.",
        "atolye/\n  index.html\n  hakkimizda.html\n  iletisim.html\n  css/\n    style.css\n  js/\n    script.js\n  resimler/\n    logo.svg\n    atolye-ic.webp",
      ),
      ornek(
        "Ortak menü ve bulunduğun sayfa",
        'Menü her sayfada aynıdır. Bulunduğun sayfanın bağlantısına aria-current="page" yazılır; hem ekran okuyucu söyler hem CSS bu nitelikten yararlanıp farklı gösterebilir.',
        [
          '<nav aria-label="Ana menü">\n  <a href="index.html">Ana sayfa</a>\n  <a href="hakkimizda.html" aria-current="page">Hakkımızda</a>\n  <a href="iletisim.html">İletişim</a>\n</nav>',
          "a[aria-current='page'] {\n  font-weight: 700;\n  text-decoration: none;\n}",
        ],
        [
          ["nav a", "say", 3],
          ["a[aria-current='page']", "font-weight", "700"],
        ],
      ),
      bolum(
        "Ad verme kuralları",
        "Bilgisayarında çalışan sayfanın yayında bozulmasının sık nedeni budur: Windows büyük-küçük harfi ayırmaz, sunucuların çoğu ayırır.",
        tablo(
          ["Kötü ad", "İyi ad", "Neden"],
          ["Logo.PNG", "logo.png", "Büyük-küçük harf sunucuda ayrı sayılır."],
          [
            "ürün listesi.html",
            "urun-listesi.html",
            "Boşluk ve Türkçe harf adreste kodlanır, okunmaz.",
          ],
          ["yeni2son.css", "style.css", "Ad dosyanın görevini söylemeli."],
        ),
      ),
    ],
    ayrinti: [
      bolum(
        "Üst klasördeki dosyaya gitmek",
        "yazilar/ilk-yazi.html sayfası CSS'ye ../css/style.css ile ulaşır: iki nokta bir üst klasöre çıkar. CSS dosyasındaki url() ise HTML'ye göre değil, CSS dosyasının bulunduğu yere göre çözülür.",
      ),
      bolum(
        "Yayından önce",
        "Bütün bağlantılara tıkla, sayfayı başka bir klasöre taşıyıp aç ve C:\\ ile başlayan bir yol kalmadığına bak. Kullanılmayan dosyaları sil. Laboratuvardaki çok sayfalı proje bu düzeni denemen içindir.",
      ),
    ],
    terimler: [
      ["kök klasör", "root folder", "Sitenin en üst klasörü."],
      [
        "giriş sayfası",
        "index page",
        "Klasör adresi açılınca gösterilen sayfa.",
      ],
      ["göreli yol", "relative path", "Bulunduğun dosyaya göre yazılan adres."],
    ],
    hatalar: [
      [
        "Resmin yolunu C:\\Users\\… diye yazmak.",
        "O klasör yalnız senin bilgisayarında var.",
        "resimler/logo.svg gibi göreli yol yaz.",
      ],
      [
        "Her sayfaya ayrı CSS kopyası koymak.",
        "Bir renk değişince bütün dosyalar düzeltilir.",
        "Tek style.css dosyasını bütün sayfalara bağla.",
      ],
    ],
    gercek: [
      "Hazır site araçları da çıktısını buna benzer klasörlere yazar; düzeni bilen kişi hatayı hızlı bulur.",
    ],
    kavram: [
      kv(
        "yazilar/ilk.html sayfasından kökteki resimler/logo.svg dosyasına yol nedir?",
        "../resimler/logo.svg",
        {
          "resimler/logo.svg": "yazilar klasörünün içinde arar.",
          "./logo.svg": "Bulunduğu klasörde arar.",
          "C:/site/resimler/logo.svg": "Yalnız senin bilgisayarında çalışır.",
        },
        ".. bir üst klasöre çıkar, sonra resimler klasörüne girilir.",
        "Önce klasörden çık.",
      ),
      kv(
        "Resim bilgisayarında görünüyor, yayında görünmüyor. Dosya Kapak.JPG, kodda kapak.jpg yazıyor. Neden?",
        "Sunucu büyük-küçük harfi ayırıyor",
        {
          "JPG webde desteklenmez": "Desteklenir.",
          "Resim çok büyük": "Büyük resim geç gelir ama görünür.",
          "alt metni eksik": "alt resmin görünmesini etkilemez.",
        },
        "Bütün adları küçük harfle yazmak bu sorunu önler.",
        "İki adı harf harf karşılaştır.",
      ),
      kv(
        "https://ornek.com/kurslar/ adresi açılınca hangi dosya gösterilir?",
        "kurslar/index.html",
        {
          "kurslar/kurslar.html": "Böyle bir gelenek yok.",
          "İlk alfabetik dosya": "Sunucu ada bakar.",
          "style.css": "Bu bir sayfa değildir.",
        },
        "Klasörün giriş sayfasının adı index.html'dir.",
        "Kökteki ana sayfanın adı ne?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 3, 6);
        return {
          s: "Menüde bulunulan sayfa dışında kaç bağlantı var?",
          html: `<nav>\n${Array.from({ length: n }, (_, i) => `  <a href="sayfa${i + 1}.html"${i === 1 ? ' aria-current="page"' : ""}>Sayfa ${i + 1}</a>`).join("\n")}\n</nav>`,
          a: "Öteki bağlantılar",
          o: ["nav a:not([aria-current])", "say", n - 1],
          n: `${n} bağlantının biri bulunulan sayfa: ${n - 1}.`,
          i: "aria-current olanı çıkar.",
          t: [[n, "Bulunulan sayfayı sayma."]],
        };
      },
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 3);
        return {
          s: "Kaç bağlantı aynı sitenin içindeki bir dosyaya gider?",
          html: `${[
            "index.html",
            "hakkimizda.html",
            "iletisim.html",
            "kurslar/seramik.html",
          ]
            .slice(0, a)
            .map((x) => `<a href="${x}">${x}</a>`)
            .join(
              "\n",
            )}\n${Array.from({ length: b }, (_, i) => `<a class="d" href="https://ornek${i + 1}.com">Dış ${i + 1}</a>`).join("\n")}`,
          a: "Site içi bağlantı",
          o: ["a:not(.d)", "say", a],
          n: `https ile başlayan ${b} adres başka siteye gider; ${a} göreli yol site içindedir.`,
          i: "Göreli yolları say.",
          t: [[a + b, "https:// ile başlayanlar başka site."]],
        };
      },
      (r) => {
        const p = int(r, 6, 20);
        const h = pick(r, [20, 24]);
        return {
          s: "Menü bağlantıları blok yapıldı. Bir bağlantı kaç piksel yüksekliktedir?",
          html: '<nav>\n  <a href="index.html">Ana sayfa</a>\n  <a href="iletisim.html">İletişim</a>\n</nav>',
          css: `a {\n  display: block;\n  padding: ${p}px 12px;\n  line-height: ${h}px;\n}`,
          a: "Yükseklik (piksel)",
          o: ["a", "h", h + 2 * p],
          n: `${h} + 2 × ${p} = ${h + 2 * p}. Geniş dokunma alanı telefonda işe yarar.`,
          i: "Satır yüksekliğine üst ve alt iç boşluğu ekle.",
          t: [[h + p, "İç boşluk iki yanda da var."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Bulunulan sayfayı işaretle.",
        '<nav>\n  <a href="index.html">Ana sayfa</a>\n  <a href="iletisim.html" ___="page">İletişim</a>\n</nav>',
        [["aria-current"]],
        [['a[aria-current="page"]', "metin", "İletişim"]],
        'aria-current="page" bulunulan sayfayı bildirir.',
        "aria- ve “şimdiki” sözcüğünün İngilizcesi.",
        [[0, ["aria-label"], "aria-label ad verir, konumu söylemez."]],
      ),
      bh(
        "Sayfa kökte; resim resimler klasöründe. Yolu tamamla.",
        '<img src="___/dag.svg" alt="Dağ" width="80" height="50">',
        [["resimler", "./resimler"]],
        [['img[src$="resimler/dag.svg"]', "kaynak", 1]],
        "Klasör adı ve eğik çizgi, dosya adından önce yazılır.",
        "Klasörün adı soruda geçiyor.",
        [[0, [".."], ".. bir üst klasöre çıkar."]],
      ),
      bh(
        "Alt klasördeki sayfadan ana sayfaya dön.",
        '<a href="___/index.html">Ana sayfa</a>',
        [[".."]],
        [['a[href="../index.html"]', "kaynak", 1]],
        ".. bir üst klasör demektir.",
        "İki nokta yan yana.",
        [[0, ["."], "Tek nokta bulunduğun klasördür."]],
      ),
    ],
    kaynaklar: [
      mdn(
        "Learn_web_development/Getting_started/Environment_setup/Dealing_with_files",
        "Dosyalarla çalışmak",
      ),
      mdn(
        "Web/Accessibility/ARIA/Reference/Attributes/aria-current",
        "aria-current",
      ),
    ],
  }),
  ders("w14-gercek-sayfa", {
    neden:
      "Öğeleri tek tek bilmek yetmez; bir müşteri isteğini okuyup hangi parçanın hangi öğe olacağına karar vermek ayrı bir beceridir.",
    nerede: "Tanıtım sayfası, etkinlik duyurusu, küçük işletme sitesi.",
    hedefler: [
      "Yazılı bir istekten sayfa iskeleti çıkarır.",
      "Bitmiş sayfayı bir denetim listesiyle gözden geçirir.",
    ],
    on: ["w14-erisilebilir-html", "w14-site-dosyalari"],
    sure: 45,
    zorluk: 3,
    giris: [
      bolum("Müşterinin isteği", [
        "“Mahalle kütüphanesi için tek sayfa istiyoruz. Çalışma saatleri, bu ayın etkinlikleri ve üyelik başvurusu olsun. Telefonla bakanlar da rahat kullansın.”",
        "Kodlamadan önce içeriği parçalara ayır: site adı ve menü (header, nav), tanıtım cümlesi (h1, p), saatler (table), etkinlikler (section içinde article'lar), başvuru (form), adres (footer, address).",
      ]),
      ornek(
        "Tamamlanmış iskelet",
        "Bu sayfada CSS yok; yalnız HTML ile okunur ve kullanılır olması iyi bir yapının işaretidir.",
        [
          '<header>\n  <p><strong>Çınar Kütüphanesi</strong></p>\n  <nav aria-label="Ana menü">\n    <a href="#saatler">Saatler</a>\n    <a href="#etkinlikler">Etkinlikler</a>\n    <a href="#uyelik">Üyelik</a>\n  </nav>\n</header>\n<main>\n  <h1>Mahallenin okuma odası</h1>\n  <p>12.000 kitap, sessiz çalışma salonu ve ücretsiz üyelik.</p>\n  <section id="saatler" aria-labelledby="s1">\n    <h2 id="s1">Çalışma saatleri</h2>\n    <table>\n      <tr><th scope="col">Gün</th><th scope="col">Saat</th></tr>\n      <tr><th scope="row">Hafta içi</th><td>09.00-20.00</td></tr>\n      <tr><th scope="row">Cumartesi</th><td>10.00-17.00</td></tr>\n    </table>\n  </section>\n  <section id="etkinlikler" aria-labelledby="s2">\n    <h2 id="s2">Bu ay</h2>\n    <article>\n      <h3>Masal saati</h3>\n      <p><time datetime="2026-03-07T11:00">7 Mart, 11.00</time></p>\n    </article>\n    <article>\n      <h3>Yazarla söyleşi</h3>\n      <p><time datetime="2026-03-21T14:00">21 Mart, 14.00</time></p>\n    </article>\n  </section>\n  <section id="uyelik" aria-labelledby="s3">\n    <h2 id="s3">Üyelik başvurusu</h2>\n    <form>\n      <p><label for="ad">Ad soyad</label> <input id="ad" name="ad" autocomplete="name" required></p>\n      <p><label for="ep">E-posta</label> <input id="ep" name="eposta" type="email" autocomplete="email" required></p>\n      <button>Başvur</button>\n    </form>\n  </section>\n</main>\n<footer>\n  <address>Çınar Sokak 8 · <a href="tel:+902120000000">0212 000 00 00</a></address>\n</footer>',
        ],
        [
          ["h1", "say", 1],
          ["main > section", "say", 3],
          ["article", "say", 2],
          ["label", "say", 2],
          ["form :required", "say", 2],
        ],
      ),
    ],
    ayrinti: [
      bolum(
        "Neden bu öğeler?",
        "Saatler gün ve saat sütunlu veridir; tablo doğru seçimdir. Her etkinlik tek başına anlamlıdır; article olur. address iletişim bilgisi içindir. Menü bağlantıları aynı sayfadaki bölümlere gider; hedefler id ile bulunur.",
      ),
      bolum(
        "Teslimden önce denetim listesi",
        "Sayfayı göndermeden önce beş dakikanı bu sorulara ayır.",
        tablo(
          ["Soru", "Nasıl bakılır?"],
          ["Tek h1 var mı, sıra atlıyor mu?", "Başlıkları yukarıdan aşağı oku"],
          ["Her alanın etiketi var mı?", "Etikete tıklayınca alan odaklanmalı"],
          ["Menü bağlantıları çalışıyor mu?", "Her birine tıkla"],
          ["Klavyeyle başvuru yapılıyor mu?", "Fareye dokunmadan formu doldur"],
          [
            "Etiketler doğru kapanmış mı?",
            "Laboratuvardaki sorun listesine bak",
          ],
        ),
      ),
      bolum(
        "Kendin yap",
        "Aynı yöntemi bir spor kulübü için uygula: önce içeriği maddeler hâlinde yaz, yanına öğesini not et, sonra Web Laboratuvarı'nda kur. Projeler bölümünde bunun denetimli örnekleri var.",
      ),
    ],
    terimler: [
      [
        "sayfa iskeleti",
        "page structure",
        "Biçimsiz hâlde sayfanın öğe düzeni.",
      ],
      [
        "iletişim bilgisi",
        "address",
        "Sayfanın ya da yazının sahibine ulaşma bilgisi.",
      ],
      [
        "denetim listesi",
        "checklist",
        "Teslimden önce tek tek bakılan sorular.",
      ],
    ],
    hatalar: [
      [
        "Önce renk ve yerleşimle uğraşıp içeriği sonra yerleştirmek.",
        "İçerik gelince bütün düzen değişir.",
        "Önce HTML iskeletini ve gerçek metni bitir.",
      ],
      [
        "Her şeyi div ile kurmak.",
        "Menüden bölüme atlama ve başlıkla gezinme desteği kaybolur.",
        "Parçanın anlamına uyan öğeyi seç.",
      ],
    ],
    gercek: [
      "Ajanslarda tasarımdan önce “içerik planı” çıkarılır; bu dersteki maddeleme onun küçük hâlidir.",
    ],
    kavram: [
      kv(
        "“Şubelerimizin adı, telefonu ve kapanış saati” için en uygun yapı hangisi?",
        "Tablo",
        {
          "Art arda paragraflar": "Şubeleri karşılaştırmak zorlaşır.",
          "Sıralı liste": "Sıra yok ve üç ayrı bilgi var.",
          "Tek bir resim": "Metin okunamaz ve aranamaz.",
        },
        "Her şubenin aynı üç bilgisi var: satır ve sütun.",
        "Veride satır ve sütun var mı?",
      ),
      kv(
        "Müşteri isteği geldi. İlk adım ne olmalı?",
        "İçeriği parçalara ayırıp sıralamak",
        {
          "Renk seçmek": "Renk, içerik belli olunca seçilir.",
          "Animasyon yazmak": "En son ve gerekiyorsa.",
          "Hazır bir sayfayı kopyalamak": "İçeriğin yapısına uymayabilir.",
        },
        "Yapı içerikten çıkar.",
        "Ne yazacağın belli mi?",
      ),
      kv(
        "Menüdeki #uyelik bağlantısı hiçbir yere gitmiyor. Önce neye bakarsın?",
        'Sayfada id="uyelik" olan bir öğe var mı',
        {
          "Menünün rengine": "Bağlantının çalışmasını etkilemez.",
          "title etiketine": "Bölüm bağlantısıyla ilgisi yok.",
          "Formun name değerine": "Hedef name ile değil id ile bulunur.",
        },
        "# işaretinden sonraki yazı bir id ile aynı olmalıdır.",
        "Hedef nasıl bulunur?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 6);
        return {
          s: "Bu bölümde kaç etkinlik duyurulmuş?",
          html: `<section>\n  <h2>Etkinlikler</h2>\n${Array.from({ length: n }, (_, i) => `  <article><h3>Etkinlik ${i + 1}</h3><p>${i + 3} Mart</p></article>`).join("\n")}\n</section>`,
          a: "Etkinlik sayısı",
          o: ["section > article", "say", n],
          n: `Her etkinlik bir article: ${n}.`,
          i: "article öğelerini say.",
          t: [[n + 1, "Bölüm başlığı etkinlik değildir."]],
        };
      },
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 3);
        return {
          s: "Kaç menü bağlantısının sayfada hedefi yok?",
          html: `<nav>\n${Array.from({ length: a }, (_, i) => `  <a class="v" href="#bolum${i + 1}">Bölüm ${i + 1}</a>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `  <a class="y" href="#eksik${i + 1}">Eksik ${i + 1}</a>`).join("\n")}\n</nav>\n${Array.from({ length: a }, (_, i) => `<section id="bolum${i + 1}"><h2>Bölüm ${i + 1}</h2></section>`).join("\n")}`,
          a: "Hedefsiz bağlantı",
          o: ["a.y", "say", b],
          n: `eksik ile başlayan ${b} kimlik sayfada bulunmaz.`,
          i: "Her href için aynı adlı id'yi ara.",
          t: [[a, "Bunların hedefi var."]],
        };
      },
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 3);
        return {
          s: "Formda doldurulması zorunlu kaç alan var?",
          html: `<form>\n${Array.from({ length: a }, (_, i) => `  <p><label>Zorunlu ${i + 1} <input name="z${i + 1}" required></label></p>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `  <p><label>İsteğe bağlı ${i + 1} <input name="i${i + 1}"></label></p>`).join("\n")}\n</form>`,
          a: "Zorunlu alan",
          o: ["input:required", "say", a],
          n: `required yazan ${a} alan var.`,
          i: "required niteliğini say.",
          t: [[a + b, "required yazmayan alanlar boş bırakılabilir."]],
        };
      },
    ],
    bosluk: [
      bh(
        "İletişim bilgisini anlamlı öğeyle yaz.",
        "<footer>\n  <___>Çınar Sokak 8</___>\n</footer>",
        [["address"], ["address"]],
        [["footer > address", "metin", "Çınar Sokak 8"]],
        "address iletişim bilgisidir.",
        "“Adres” sözcüğünün İngilizcesi.",
        [[0, ["adress"], "İki d, iki s ile yazılır."]],
      ),
      bh(
        "Etiket e-posta alanına bağlansın.",
        '<label ___="ep">E-posta</label>\n<input id="ep" type="email" name="eposta">',
        [["for"]],
        [['label[for="ep"]', "say", 1]],
        "for, alanın id değerini gösterir.",
        "“İçin” sözcüğünün İngilizcesi.",
        [[0, ["id", "name"], "label alanı for ile bulur."]],
      ),
      bh(
        "Bölümü kendi başlığıyla adlandır.",
        '<section aria-labelledby="___">\n  <h2 id="saat">Çalışma saatleri</h2>\n</section>',
        [["saat"]],
        [['section[aria-labelledby="saat"]', "say", 1]],
        "aria-labelledby, adı taşıyan öğenin id değerini alır.",
        "Başlığın kimliğine bak.",
        [[0, ["Çalışma saatleri"], "Metin değil, başlığın id değeri yazılır."]],
      ),
    ],
    kaynaklar: [
      ogren("Structuring_content/Structuring_documents", "Belge yapısı"),
      html("Elements/address", "address öğesi"),
    ],
  }),
);
