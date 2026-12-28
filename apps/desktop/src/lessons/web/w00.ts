/** W00 HTML'e başlangıç: sayfanın iskeleti, başlık ve metin, bağlantı ve resim. */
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
  ders("w00-html-nedir", {
    neden:
      "Tarayıcıda gördüğün her sayfanın altında HTML vardır. HTML, içeriğin ne olduğunu söyler: bu bir başlık, bu bir paragraf, bu bir düğme.",
    nerede:
      "Haber siteleri, çevrimiçi mağazalar, e-posta iletileri ve bu uygulamanın kendi ekranı.",
    hedefler: [
      "HTML, CSS ve JavaScript'in görevlerini ayırır.",
      "Başlangıç etiketi, içerik ve bitiş etiketini gösterir.",
    ],
    on: [],
    sure: 20,
    zorluk: 1,
    giris: [
      sayfa(
        "Etiket ve öğe",
        [
          "HTML'de içerik etiketlerle sarılır. <p> başlangıç etiketi, </p> bitiş etiketidir. İkisi ve arasındaki içerik birlikte bir öğe (element) olur.",
          "Tarayıcı etiketleri göstermez; onlara bakıp içeriği nasıl göstereceğine karar verir.",
        ],
        {
          html: "<h1>Kahve tarifi</h1>\n<p>Bir fincan su kaynat.</p>\n<p>İki kaşık kahve ekle.</p>",
        },
        [
          ["p", "say", 2],
          ["h1", "metin", "Kahve tarifi"],
        ],
      ),
      sayfa(
        "Üç dilin görevi",
        [
          "HTML içeriği ve yapısını yazar. CSS görünümü belirler: renk, boşluk, yerleşim. JavaScript davranışı ekler: düğmeye basınca ne olacağını söyler.",
          "Aynı sayfanın üç sekmesine bak. CSS sekmesindeki rengi değiştirirsen içerik aynı kalır, yalnız görünüm değişir.",
        ],
        {
          html: '<h1>Sayaç</h1>\n<button id="artir">Artır</button>\n<p id="sonuc">0</p>',
          css: "h1 {\n  color: #17531b;\n}",
          js: "let sayi = 0;\ndocument.querySelector('#artir').addEventListener('click', () => {\n  sayi++;\n  document.querySelector('#sonuc').textContent = sayi;\n});",
          olaylar: ["tikla #artir", "tikla #artir"],
        },
        [
          ["#sonuc", "metin", "2"],
          ["h1", "color", "rgb(23, 83, 27)"],
        ],
      ),
      sayfa(
        "Nitelik",
        'Nitelik (attribute), öğeye ek bilgi verir ve başlangıç etiketinin içine yazılır: ad="değer". Aşağıda type niteliği alanın türünü, placeholder ise boşken görünen örneği belirler.',
        {
          html: '<label for="yas">Yaşın</label>\n<input id="yas" type="number" placeholder="Örneğin 17">',
        },
        [["input[type=number]", "say", 1]],
      ),
    ],
    ayrinti: [
      bolum(
        "HTML bir programlama dili mi?",
        "HTML bir işaretleme dilidir: koşul ya da döngü içermez, içeriğin anlamını işaretler. Hesap yapmak ve karar vermek JavaScript'in işidir.",
      ),
      bolum(
        "Bitiş etiketi olmayan öğeler",
        "Bazı öğelerin içine bir şey konmaz; bu yüzden bitiş etiketleri de yoktur. Bunlara boş öğe (void element) denir.",
        tablo(
          ["Öğe", "Görevi"],
          ["<br>", "Satır sonu"],
          ["<hr>", "Konu ayracı"],
          ["<img>", "Resim"],
          ["<input>", "Giriş alanı"],
        ),
      ),
    ],
    terimler: [
      [
        "HTML",
        "HyperText Markup Language",
        "Web sayfasının içeriğini ve yapısını yazan işaretleme dili.",
      ],
      [
        "etiket",
        "tag",
        "< ve > arasına yazılan işaret; öğenin başını ya da sonunu gösterir.",
      ],
      [
        "HTML öğesi",
        "HTML element",
        "Başlangıç etiketi, içerik ve bitiş etiketinin tamamı.",
      ],
      ["nitelik", "attribute", "Öğeye ek bilgi veren ad ve değer çifti."],
      [
        "tarayıcı",
        "browser",
        "HTML, CSS ve JavaScript'i okuyup sayfayı gösteren program.",
      ],
    ],
    hatalar: [
      [
        "Bitiş etiketini unutmak.",
        "Tarayıcı öğenin nerede bittiğini tahmin eder; sonraki içerik de onun içinde sayılabilir.",
        "Etiketi açar açmaz bitişini de yaz, sonra içini doldur.",
      ],
      [
        "Bitiş etiketinde eğik çizgiyi unutmak: <p>Merhaba<p>.",
        "İkinci <p> yeni bir paragraf başlatır; sayfada fazladan boş paragraf oluşur.",
        "Bitiş etiketi </p> biçimindedir.",
      ],
    ],
    gercek: [
      "Bir haber sitesinde yazar yalnız içeriği işaretler; sitenin görünümü yenilenince binlerce haberin HTML'si değişmeden kalır.",
    ],
    kavram: [
      {
        s: "Bir düğmeye basınca listeye satır eklenmesini hangi dil sağlar?",
        d: "JavaScript",
        y: {
          HTML: "HTML düğmeyi ve listeyi yazar; basınca ne olacağını söylemez.",
          CSS: "CSS düğmenin görünümünü değiştirir, listeye satır ekleyemez.",
          Tarayıcı:
            "Tarayıcı kodu çalıştıran programdır; davranışı yazdığın dil değildir.",
        },
        n: "Kullanıcının yaptığına yanıt vermek davranıştır; davranışı JavaScript yazar.",
        i: "İçerik, görünüm ve davranış sözcüklerini düşün.",
      },
      {
        s: "Aşağıdaki kodda öğe hangisidir?",
        k: "<p>Merhaba</p>",
        d: "Satırın tamamı",
        y: {
          "Yalnız <p>": "Bu, öğenin başlangıç etiketidir.",
          "Yalnız Merhaba": "Bu, öğenin içeriğidir.",
          "Yalnız </p>": "Bu, öğenin bitiş etiketidir.",
        },
        n: "Öğe; başlangıç etiketi, içerik ve bitiş etiketinden oluşur.",
        i: "Etiket öğenin yalnız bir parçasıdır.",
      },
      {
        s: "Sayfadaki bütün başlıkların rengini değiştirmek istiyorsun. Hangi dile yazarsın?",
        d: "CSS",
        y: {
          HTML: "HTML başlığın başlık olduğunu söyler; rengi görünüm bilgisidir.",
          JavaScript:
            "Yapabilir ama gerekmez: sabit bir görünüm için CSS yeterlidir.",
          SQL: "SQL veritabanı sorgularının dilidir.",
        },
        n: "Renk görünümdür; görünümün dili CSS'dir.",
        i: "Renk içerik mi, görünüm mü, davranış mı?",
      },
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 5);
        return {
          s: "Bu sayfada kaç paragraf (p) öğesi vardır?",
          html: `<h1>Notlar</h1>\n${Array.from({ length: n }, (_, i) => `<p>${i + 1}. not</p>`).join("\n")}`,
          a: "Paragraf sayısı",
          o: ["p", "say", n],
          n: `Her <p>…</p> çifti bir paragraf öğesidir; sayfada ${n} tane var. h1 başlıktır, sayılmaz.`,
          i: "Etiketleri değil, çiftleri say.",
          t: [
            [
              n * 2,
              "Başlangıç ve bitiş etiketlerini ayrı ayrı saydın; ikisi birlikte bir öğedir.",
            ],
            [n + 1, "h1 paragraf değil, başlıktır."],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Bitiş etiketinde eğik çizgi unutulmuş. Tarayıcı sayfada kaç p öğesi oluşturur?",
          html: `${Array.from({ length: n }, (_, i) => `<p>Satır ${i + 1}<p>`).join("\n")}`,
          a: "p öğesi sayısı",
          o: ["p", "say", n * 2],
          n: `Her <p> yeni bir paragraf başlatır. ${n * 2} tane <p> yazıldığı için ${n * 2} öğe oluşur; yarısı boştur.`,
          i: "Eğik çizgisi olmayan etiket bitirmez, başlatır.",
          t: [
            [
              n,
              "Yazarın istediği sayı bu. Tarayıcı ise ikinci <p> etiketini yeni paragraf sayar.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 1, 4);
        return {
          s: "Sayfada kaç giriş alanı (input) vardır?",
          html: `<form>\n${Array.from({ length: n }, (_, i) => `  <label>Alan ${i + 1} <input></label>`).join("\n")}\n  <button>Gönder</button>\n</form>`,
          a: "input sayısı",
          o: ["input", "say", n],
          n: `input boş öğedir; bitiş etiketi yoktur. ${n} tane yazılmış.`,
          i: "input öğesinin bitiş etiketi olmaz; her biri tek başına sayılır.",
          t: [[n + 1, "button giriş alanı değildir, ayrı bir öğedir."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Paragrafın bitiş etiketini yaz.",
        alan: "html",
        k: "<p>Bugün hava güneşli.___",
        a: [["</p>"]],
        o: [
          ["p", "say", 1],
          ["p", "metin", "Bugün hava güneşli."],
        ],
        n: "Bitiş etiketi, öğenin adının önüne eğik çizgi konarak yazılır.",
        i: "Başlangıç etiketinin aynısı, yalnız bir işaret fazla.",
        t: [[0, ["<p>"], "Bu yeni bir paragraf başlatır; eğik çizgi eksik."]],
      },
      {
        s: "Alanın yalnız sayı kabul etmesi için nitelik adını yaz.",
        alan: "html",
        k: '<label for="adet">Adet</label>\n<input id="adet" ___="number">',
        a: [["type"]],
        o: [["input[type=number]", "say", 1]],
        n: "type niteliği giriş alanının türünü belirler.",
        i: "“Tür” sözcüğünün İngilizcesi.",
      },
      {
        s: "Sayfanın ana başlığını oluşturan etiketi tamamla.",
        alan: "html",
        k: "<___>Şehir rehberi</___>\n<p>Gezilecek yerler</p>",
        a: [["h1"], ["h1"]],
        o: [["h1", "metin", "Şehir rehberi"]],
        n: "Birinci düzey başlık h1 öğesidir; başlangıç ve bitiş etiketinin adı aynıdır.",
        i: "Heading sözcüğünün ilk harfi ve düzey numarası.",
        t: [
          [
            0,
            ["title"],
            "title sekmede görünen addır ve sayfanın head bölümüne yazılır.",
          ],
        ],
      },
    ],
    kaynaklar: [
      ogren("Structuring_content/Basic_HTML_syntax", "Temel HTML yazımı"),
      html("Elements", "HTML öğeleri"),
    ],
  }),
  ders("w00-ilk-sayfa", {
    neden:
      "Tarayıcı, sayfanın dilini, sekme adını ve hangi harfleri kullandığını iskeletten öğrenir. İskelet eksikse sayfa yine açılır ama Türkçe harfler bozulabilir.",
    nerede: "Yazdığın her HTML dosyasının ilk satırlarında.",
    hedefler: [
      "Boş bir sayfanın iskeletini yazar.",
      "head ile body bölümlerinin farkını söyler.",
    ],
    on: ["w00-html-nedir"],
    sure: 25,
    zorluk: 1,
    giris: [
      sayfa(
        "İskelet",
        [
          '<!doctype html> tarayıcıya güncel HTML kullanıldığını söyler. html öğesi bütün sayfayı sarar; lang="tr" sayfanın dilinin Türkçe olduğunu bildirir.',
          "head bölümü sayfa hakkındaki bilgileri taşır ve sayfada görünmez. Görünen her şey body içindedir.",
        ],
        {
          html: '<!doctype html>\n<html lang="tr">\n  <head>\n    <meta charset="utf-8">\n    <title>Gezi günlüğüm</title>\n  </head>\n  <body>\n    <h1>Gezi günlüğüm</h1>\n    <p>İlk durak: Eskişehir.</p>\n  </body>\n</html>',
        },
        [
          ["body > *", "say", 2],
          ["p", "metin", "İlk durak: Eskişehir."],
        ],
      ),
      bolum(
        "head içinde ne olur?",
        "Buradaki satırlar içerik değil, tarayıcıya ve arama motorlarına verilen bilgidir.",
        tablo(
          ["Satır", "Görevi"],
          [
            '<meta charset="utf-8">',
            "Harflerin kodlamasını söyler; ğ, ş ve ı doğru görünür.",
          ],
          [
            "<title>…</title>",
            "Tarayıcı sekmesinde ve arama sonucunda görünen ad.",
          ],
          [
            '<meta name="viewport" content="width=device-width, initial-scale=1">',
            "Sayfanın telefonda kendi genişliğinde açılmasını sağlar.",
          ],
          ['<link rel="stylesheet" href="stil.css">', "CSS dosyasını bağlar."],
        ),
      ),
      sayfa(
        "İç içe öğeler",
        "Öğeler kutu içinde kutu gibi iç içe durur. İçteki öğe, dıştakinden önce kapanır. Girinti tarayıcı için önemli değildir; okuyan kişi için önemlidir.",
        {
          html: "<ul>\n  <li>Bilet al</li>\n  <li>Çantayı <strong>akşamdan</strong> hazırla</li>\n</ul>",
        },
        [
          ["ul > li", "say", 2],
          ["li > strong", "metin", "akşamdan"],
        ],
      ),
    ],
    ayrinti: [
      sayfa(
        "Boşluklar birleşir",
        "Kaynak koddaki art arda boşluklar ve satır sonları sayfada tek boşluk olur. Yeni satır istiyorsan yeni paragraf aç; şiir ya da adres gibi durumlarda br kullan.",
        {
          html: "<p>Bir     iki\n\n\nüç</p>\n<p>Atatürk Bulvarı 12<br>Ankara</p>",
        },
        [["p", "metin", "Bir iki üç"]],
      ),
      bolum(
        "Dosyayı bilgisayarında açmak",
        "Metni sayfa.html adıyla kaydedip dosyaya çift tıklarsan tarayıcın açar. İnternet bağlantısı gerekmez. PraxByte'taki web laboratuvarı aynı işi dosya oluşturmadan yapar.",
      ),
    ],
    terimler: [
      [
        "belge türü bildirimi",
        "doctype",
        "Sayfanın güncel HTML kurallarıyla okunmasını isteyen ilk satır.",
      ],
      [
        "baş bölümü",
        "head",
        "Sayfa hakkındaki, ekranda görünmeyen bilgilerin bölümü.",
      ],
      ["gövde", "body", "Sayfada görünen bütün içeriğin bölümü."],
      [
        "karakter kodlaması",
        "character encoding",
        "Harflerin bilgisayarda hangi sayılarla saklandığını belirleyen kural; web'de UTF-8 kullanılır.",
      ],
    ],
    hatalar: [
      [
        "Başlığı yalnız title içine yazmak.",
        "title sekmede görünür, sayfanın içinde görünmez.",
        "Sayfada görünecek başlığı body içinde h1 ile yaz.",
      ],
      [
        "charset satırını atlamak.",
        "Tarayıcı kodlamayı tahmin eder; Türkçe harfler bozuk görünebilir.",
        'head bölümünün ilk satırına <meta charset="utf-8"> yaz.',
      ],
      [
        "Öğeleri çapraz kapatmak: <strong><em>…</strong></em>.",
        "İçteki öğe dıştakinden sonra kapanamaz; tarayıcı yapıyı kendince düzeltir.",
        "Son açılan etiketi ilk kapat.",
      ],
    ],
    gercek: [
      'Ekran okuyucu, lang="tr" yazan sayfayı Türkçe sesle okur. Dil yazılmamışsa Türkçe metni İngilizce okunuşla söyleyebilir.',
    ],
    kavram: [
      {
        s: "Tarayıcı sekmesinde görünen ad hangi öğeyle verilir?",
        d: "title",
        y: {
          h1: "h1 sayfanın içinde görünen ana başlıktır.",
          head: "head, title öğesini içeren bölümdür; adın kendisi değildir.",
          header: "header, sayfanın görünen üst bölümüdür.",
        },
        n: "title head içindedir ve sekmede görünür.",
        i: "Bu öğe head bölümündedir.",
      },
      {
        s: "Hangi satır ğ, ş ve ı harflerinin doğru görünmesini sağlar?",
        d: '<meta charset="utf-8">',
        y: {
          '<html lang="tr">':
            "Bu, sayfanın dilini söyler; harflerin nasıl saklandığını değil.",
          "<!doctype html>":
            "Bu, hangi HTML kurallarının geçerli olduğunu söyler.",
          "<title>Türkçe</title>": "Bu, yalnız sekme adıdır.",
        },
        n: "charset, karakter kodlamasını bildirir.",
        i: "Kodlama sözcüğünün İngilizcesi “character set”tir.",
      },
      {
        s: "Hangisi doğru kapatılmıştır?",
        d: "<p><em>Dikkat</em></p>",
        y: {
          "<p><em>Dikkat</p></em>": "Dıştaki p, içteki em'den önce kapanmış.",
          "<p><em>Dikkat</p>": "em hiç kapanmamış.",
          "<p><em>Dikkat<em></p>": "İkinci em kapatmıyor, yeni bir öğe açıyor.",
        },
        n: "Son açılan öğe ilk kapanır.",
        i: "İç içe kutuları kapatmayı düşün: önce içteki.",
      },
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 5);
        return {
          s: "body öğesinin doğrudan içinde kaç öğe vardır?",
          html: `<body>\n  <h1>Liste</h1>\n  <ul>\n${Array.from({ length: n }, (_, i) => `    <li>${i + 1}</li>`).join("\n")}\n  </ul>\n</body>`,
          a: "Doğrudan çocuk sayısı",
          o: ["body > *", "say", 2],
          n: "body içinde h1 ve ul durur. li öğeleri ul öğesinin içindedir, body'nin doğrudan çocuğu değildir.",
          i: "Girintiye bak: hangi öğeler body'den bir basamak içeride?",
          t: [[n + 2, "li öğelerini de saydın; onlar ul öğesinin çocukları."]],
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Bu listede ul öğesinin kaç çocuğu (li) vardır?",
          html: `<ul>\n${Array.from({ length: n }, (_, i) => `  <li>Madde ${i + 1} <strong>önemli</strong></li>`).join("\n")}\n</ul>`,
          a: "Çocuk sayısı",
          o: ["ul > *", "say", n],
          n: `ul öğesinin doğrudan içinde ${n} li var; strong öğeleri li'nin içindedir.`,
          i: "Çocuk, bir üstteki öğenin doğrudan içinde durandır.",
          t: [[n * 2, "strong öğeleri ul'nin değil, li'nin çocuklarıdır."]],
        };
      },
      (r) => {
        const n = int(r, 1, 4);
        return {
          s: "Paragrafta kaç satır sonu (br) vardır?",
          html: `<p>${["Kıyı", "Rüzgâr", "Kum", "Dalga", "Martı"].slice(0, n + 1).join("<br>")}</p>`,
          a: "br sayısı",
          o: ["br", "say", n],
          n: `Sözcüklerin arasında ${n} tane br var; bu yüzden ${n + 1} satır görünür.`,
          i: "Satırları değil, araları say.",
          t: [
            [n + 1, "Bu, görünen satır sayısı. br iki satırın arasında durur."],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Sayfanın görünen içeriğini saran öğeyi tamamla.",
        alan: "html",
        k: '<!doctype html>\n<html lang="tr">\n  <head><title>Deneme</title></head>\n  <___>\n    <p>Merhaba</p>\n  </___>\n</html>',
        a: [["body"], ["body"]],
        o: [["body > p", "say", 1]],
        n: "Görünen içerik body öğesindedir.",
        i: "“Gövde” sözcüğünün İngilizcesi.",
        t: [
          [
            0,
            ["main"],
            "main, body içindeki asıl içeriktir; iskeletin parçası değildir.",
          ],
        ],
      },
      {
        s: "Adresin iki satırda görünmesi için araya satır sonu koy.",
        alan: "html",
        k: "<p>Lale Sokak 5___İzmir</p>",
        a: [["<br>", "<br/>", "<br />"]],
        o: [["p > br", "say", 1]],
        n: "br, aynı paragrafın içinde yeni satır başlatır.",
        i: "“Break” sözcüğünün kısaltması; bitiş etiketi yoktur.",
        t: [
          [
            0,
            ["</p><p>"],
            "Bu, iki ayrı paragraf oluşturur; adres tek paragrafın parçasıdır.",
          ],
        ],
      },
      {
        s: "İç içe öğeleri doğru sırayla kapat.",
        alan: "html",
        k: "<p>Kapı <strong>saat <em>dokuzda______ açılır.</p>",
        a: [["</em>"], ["</strong>"]],
        o: [
          ["p > strong > em", "metin", "dokuzda"],
          ["strong", "metin", "saat dokuzda"],
          ["html", "yazim", 0],
        ],
        n: "Son açılan em önce kapanır, sonra strong kapanır.",
        i: "En son hangi etiketi açtın?",
        t: [[0, ["</strong>"], "em henüz açıkken strong kapanamaz."]],
      },
    ],
    kaynaklar: [
      ogren("Structuring_content/Webpage_metadata", "head bölümünde ne var?"),
      html("Elements/html", "html öğesi"),
    ],
  }),
  ders("w00-basliklar-ve-metin", {
    neden:
      "İnsanlar sayfayı baştan sona okumaz; başlıklara bakıp aradığını bulur. Ekran okuyucu kullananlar da başlıktan başlığa atlar.",
    nerede: "Blog yazıları, yardım sayfaları, ders notları.",
    hedefler: [
      "Başlık düzeylerini atlamadan kurar.",
      "strong ve em öğelerini anlamına göre kullanır.",
    ],
    on: ["w00-ilk-sayfa"],
    sure: 25,
    zorluk: 1,
    giris: [
      sayfa(
        "Altı başlık düzeyi",
        "h1 en üst, h6 en alt düzeydir. Düzey yazının büyüklüğünü değil, bölümün yerini anlatır: h2, h1'in altındaki bir bölümdür; h3, o h2'nin alt bölümüdür.",
        {
          html: "<h1>Bisiklet bakımı</h1>\n<h2>Zincir</h2>\n<p>Ayda bir temizle.</p>\n<h3>Yağlama</h3>\n<p>Fazla yağı bezle al.</p>\n<h2>Fren</h2>\n<p>Balata inceldiyse değiştir.</p>",
        },
        [
          ["h2", "say", 2],
          ["h1", "font-size", "32px"],
        ],
      ),
      sayfa(
        "Vurgu ve önem",
        "strong, metnin önemli ya da acil olduğunu söyler. em, okurken vurgulanan sözü işaretler. Görünüşleri kalın ve eğiktir ama amaç anlamdır; yalnız kalın görünüm istiyorsan CSS kullan.",
        {
          html: "<p><strong>Uyarı:</strong> Fişi çekmeden kapağı açma.</p>\n<p>Bunu ben <em>istemedim</em>, sen istedin.</p>",
        },
        [
          ["strong", "font-weight", "700"],
          ["em", "font-style", "italic"],
        ],
      ),
      sayfa(
        "Kod, alıntı ve kısaltma",
        "Metnin türünü söyleyen başka öğeler de vardır: code bilgisayar kodu, blockquote uzun alıntı, abbr kısaltma, time tarih ya da saat içindir.",
        {
          html: '<p>Konsola yazmak için <code>console.log</code> kullanılır.</p>\n<blockquote>\n  <p>Basit olan, karmaşık olandan iyidir.</p>\n</blockquote>\n<p>Toplantı <time datetime="2026-03-14T10:00">14 Mart, 10.00</time> saatinde.</p>',
        },
        [
          ["code", "metin", "console.log"],
          ["blockquote > p", "say", 1],
        ],
      ),
    ],
    ayrinti: [
      bolum(
        "Büyük yazı için başlık kullanma",
        "Bir cümleyi büyütmek için h2 yazarsan sayfanın içindekiler listesine anlamsız bir bölüm eklenir. Metin büyüklüğünü CSS'deki font-size belirler.",
      ),
      sayfa(
        "Özel işaretler",
        "< ve & işaretleri HTML'de özel anlam taşır. Metin olarak göstermek için karşılıkları yazılır: &lt; küçüktür, &gt; büyüktür, &amp; ve işareti.",
        { html: "<p>5 &lt; 8 doğrudur.</p>\n<p>Ada &amp; Deniz</p>" },
        [["p", "metin", "5 < 8 doğrudur."]],
      ),
    ],
    terimler: [
      [
        "başlık öğesi",
        "heading",
        "Bölümün adını ve düzeyini belirten h1–h6 öğeleri.",
      ],
      [
        "paragraf öğesi",
        "paragraph",
        "Bir düşünceyi taşıyan metin bloğu; p ile yazılır.",
      ],
      ["vurgu öğesi", "emphasis", "Okurken vurgulanan söz; em ile yazılır."],
      [
        "karakter karşılığı",
        "character reference",
        "Özel işaretin & ile başlayan yazımı, örneğin &lt;.",
      ],
    ],
    hatalar: [
      [
        "h1'den h4'e atlamak.",
        "Okuyan kişi arada kaçırdığı bölümler olduğunu düşünür.",
        "Düzeyleri sırayla kullan; görünümü CSS ile ayarla.",
      ],
      [
        "Bütün metni br ile bölmek.",
        "Tarayıcı tek paragraf görür; paragraf boşluğu verilemez, ekran okuyucu bölümleri ayıramaz.",
        "Her düşünceyi ayrı p öğesine koy.",
      ],
    ],
    gercek: [
      "Uzun yardım sayfalarındaki “Bu sayfada” listeleri h2 ve h3 başlıklarından kendiliğinden üretilir.",
    ],
    kavram: [
      {
        s: "Bir h2 bölümünün alt başlığı hangi öğeyle yazılır?",
        d: "h3",
        y: {
          h1: "h1, h2'nin üstündeki düzeydir.",
          h4: "h3 atlanmış olur; düzeyler sırayla ilerler.",
          strong: "strong metnin önemli olduğunu söyler, bölüm başlatmaz.",
        },
        n: "Bir alt düzey, sayının bir fazlasıdır.",
        i: "Düzey numarası bir artar.",
      },
      {
        s: "“Son gün yarın!” uyarısının önemli olduğunu söylemek için hangisi uygundur?",
        d: "<strong>Son gün yarın!</strong>",
        y: {
          "<h2>Son gün yarın!</h2>":
            "Bu bir bölümün başlığı değil, metnin içindeki uyarı.",
          "<b>Son gün yarın!</b>":
            "b yalnız dikkat çeker; önem anlamı taşımaz.",
          "<code>Son gün yarın!</code>": "code bilgisayar kodu içindir.",
        },
        n: "strong önem ve aciliyet bildirir.",
        i: "Görünümü değil, anlamı düşün.",
      },
      {
        s: "Sayfada “a < b” yazısını göstermek için küçüktür işareti nasıl yazılır?",
        d: "&lt;",
        y: {
          "&gt;": "Bu büyüktür işaretidir (greater than).",
          "&amp;": "Bu & işaretidir.",
          "\\<": "Ters eğik çizgi HTML'de kaçış işareti değildir.",
        },
        n: "lt, less than (küçüktür) sözünün kısaltmasıdır.",
        i: "Less than sözünün baş harfleri.",
      },
    ],
    olcu: [
      (r) => {
        const a = int(r, 1, 3);
        const b = int(r, 1, 3);
        return {
          s: "Sayfada toplam kaç başlık öğesi vardır?",
          html: `<h1>Rehber</h1>\n${Array.from({ length: a }, (_, i) => `<h2>Bölüm ${i + 1}</h2>\n<p>Metin</p>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `<h3>Ek ${i + 1}</h3>`).join("\n")}`,
          a: "Başlık sayısı",
          o: ["h1, h2, h3", "say", 1 + a + b],
          n: `1 tane h1, ${a} tane h2 ve ${b} tane h3 var: ${1 + a + b}.`,
          i: "h ile başlayan bütün düzeyleri say, p öğelerini sayma.",
          t: [
            [a + b, "h1 de bir başlıktır."],
            [1 + a + b + a, "p öğeleri başlık değildir."],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Bu metin kaç paragraf öğesinden oluşur?",
          html: `<p>${Array.from({ length: n }, (_, i) => `Cümle ${i + 1}.`).join("<br>")}</p>\n<p>Son.</p>`,
          a: "Paragraf sayısı",
          o: ["p", "say", 2],
          n: "br yalnız satır atlatır; paragraf sayısı p öğesi kadardır, yani 2.",
          i: "br paragraf başlatır mı?",
          t: [[n + 1, "br ile ayrılan satırlar aynı paragrafın içindedir."]],
        };
      },
      (r) => {
        const n = pick(r, [2, 3, 4]);
        return {
          s: "strong öğesinin yazı kalınlığı (font-weight) tarayıcıda kaçtır?",
          html: `<p>Gişe saat <strong>${n + 6}.00</strong> olunca kapanır.</p>`,
          a: "font-weight",
          o: ["strong", "font-weight", 700],
          n: "Tarayıcının hazır biçiminde strong kalındır; kalın yazının değeri 700, olağan yazının 400'dür.",
          i: "Olağan yazı 400'dür. Kalın yazı için kullanılan değeri düşün.",
          t: [[400, "Bu, olağan yazının kalınlığıdır."]],
        };
      },
    ],
    bosluk: [
      {
        s: "“Isınma” bölümünün altındaki “Koşu” alt bölümünün başlığını tamamla.",
        alan: "html",
        k: "<h1>Antrenman</h1>\n<h2>Isınma</h2>\n<___>Koşu</___>",
        a: [["h3"], ["h3"]],
        o: [["h2 + h3", "metin", "Koşu"]],
        n: "h2'nin alt başlığı h3'tür.",
        i: "Bir düzey aşağı in.",
        t: [[0, ["h2"], "Bu, Isınma ile aynı düzeyde yeni bir bölüm açar."]],
      },
      {
        s: "Kod parçasını kod olarak işaretle.",
        alan: "html",
        k: "<p>Döngü için <___>for</___> yazılır.</p>",
        a: [["code"], ["code"]],
        o: [["p > code", "metin", "for"]],
        n: "code öğesi bilgisayar kodunu işaretler.",
        i: "Öğenin adı İngilizce “kod” sözcüğüdür.",
        t: [
          [
            0,
            ["pre"],
            "pre çok satırlı, boşlukları korunan blok içindir; cümlenin içine konmaz.",
          ],
        ],
      },
      {
        s: "“3 < 7” yazısının doğru görünmesi için boşluğu doldur.",
        alan: "html",
        k: "<p>3 ___ 7</p>",
        a: [["&lt;", "&#60;"]],
        o: [["p", "metin", "3 < 7"]],
        n: "&lt; tarayıcıda < olarak görünür.",
        i: "Less than kısaltmasını & ve ; arasına yaz.",
        t: [[0, ["&gt;"], "Bu, > işaretini gösterir."]],
      },
    ],
    kaynaklar: [
      ogren(
        "Structuring_content/Headings_and_paragraphs",
        "Başlıklar ve paragraflar",
      ),
      ogren("Structuring_content/Emphasis_and_importance", "Vurgu ve önem"),
    ],
  }),
  ders("w00-baglantilar-ve-resimler", {
    neden:
      "Sayfaları birbirine bağlayan şey bağlantılardır. Resimler de anlatımı kısaltır; ama herkes resmi göremez, bu yüzden her resmin sözlü bir karşılığı olmalıdır.",
    nerede:
      "Menüler, ürün sayfaları, haber fotoğrafları, içindekiler listeleri.",
    hedefler: [
      "Başka sayfaya ve aynı sayfadaki bir bölüme bağlantı verir.",
      "Resme amacını anlatan bir alt metni yazar.",
    ],
    on: ["w00-basliklar-ve-metin"],
    sure: 30,
    zorluk: 1,
    giris: [
      sayfa(
        "Bağlantı",
        [
          "a öğesi bağlantı kurar; href gidilecek adresi söyler. Bağlantı metni nereye gidildiğini tek başına anlatmalıdır: “buraya tıkla” değil, “çalışma saatleri”.",
          "Önizleme internete bağlanmaz; bağlantıya basınca nereye gidileceği yazılır.",
        ],
        {
          html: '<p>Randevudan önce <a href="saatler.html">çalışma saatlerine</a> bak.</p>',
        },
        [["a", "metin", "çalışma saatlerine"]],
      ),
      sayfa(
        "Aynı sayfadaki bölüme gitmek",
        "# ile başlayan adres, id değeri aynı olan öğeye götürür. Uzun sayfalarda içindekiler listesi böyle yapılır.",
        {
          html: '<nav>\n  <a href="#ulasim">Ulaşım</a>\n</nav>\n<h2>Program</h2>\n<p>Sabah kayıt, öğleden sonra atölye.</p>\n<h2 id="ulasim">Ulaşım</h2>\n<p>Metronun Kızılay durağından 5 dakika.</p>',
        },
        [["#ulasim", "metin", "Ulaşım"]],
      ),
      sayfa(
        "Resim ve alt metni",
        [
          "img resmin adresini src ile alır. alt, resim yüklenmediğinde görünen ve ekran okuyucunun okuduğu metindir. Resmin sayfadaki işini anlat: “Resim 1” değil, “Limandan ayrılan yelkenli”.",
          'Resim yalnız süsse alt boş bırakılır (alt=""); böylece ekran okuyucu onu atlar.',
        ],
        {
          html: '<img src="deniz.svg" alt="Güneşli havada denizde ilerleyen yelkenli" width="320" height="200">',
        },
        [
          ["img", "g", 320],
          ["img", "h", 200],
        ],
      ),
    ],
    ayrinti: [
      sayfa(
        "Resim ve açıklaması",
        "figure, resmi açıklamasıyla (figcaption) bir araya getirir. Açıklama herkesin gördüğü ek bilgidir; alt metninin yerine geçmez.",
        {
          html: '<figure>\n  <img src="dag.svg" alt="Karlı bir dağ ve önünde orman" width="240" height="150">\n  <figcaption>Uludağ, ocak ayı</figcaption>\n</figure>',
        },
        [["figure > figcaption", "metin", "Uludağ, ocak ayı"]],
      ),
      bolum(
        "Adres türleri",
        "Aynı sitedeki dosyaya kısa adres yeterlidir. Başka siteye giderken adresin tamamı yazılır.",
        tablo(
          ["Yazım", "Nereye gider?"],
          ["iletisim.html", "Aynı klasördeki sayfa"],
          ["resimler/deniz.svg", "resimler klasöründeki dosya"],
          ["../index.html", "Bir üst klasördeki sayfa"],
          ["#ulasim", 'Aynı sayfadaki id="ulasim" öğesi'],
          ["https://ornek.com/", "Başka bir site"],
        ),
      ),
      bolum(
        "Genişlik ve yükseklik neden yazılır?",
        "Tarayıcı resmi indirmeden önce ne kadar yer ayıracağını width ve height değerlerinden öğrenir. Yazılmazsa resim gelince altındaki metin aşağı kayar.",
      ),
      bolum(
        "Video ve ses eklemek",
        [
          "video ve audio öğeleri dosyayı sayfanın içinde oynatır. controls yazmazsan oynat düğmesi görünmez. Kendiliğinden başlayan ses okuyanı şaşırtır; autoplay kullanmamak en iyisidir.",
          "Duymayan ya da sesi kapalı izleyenler için altyazı track öğesiyle eklenir. PraxByte’ın web laboratuvarı ses ve video dosyası içermez; bu örneği kendi klasöründeki bir dosyayla tarayıcıda denersin.",
        ],
        tablo(
          ["Yazım", "Ne yapar?"],
          ['<video src="tanitim.mp4" controls>', "Oynatma düğmeli video"],
          ['<audio src="roportaj.mp3" controls>', "Oynatma düğmeli ses"],
          ['<track src="altyazi.vtt" srclang="tr">', "Videoya Türkçe altyazı"],
          ['poster="kapak.jpg"', "Video başlamadan görünen resim"],
        ),
      ),
    ],
    terimler: [
      [
        "bağlantı",
        "link",
        "Başka bir sayfaya ya da bölüme götüren öğe; a ile yazılır.",
      ],
      [
        "alt metin",
        "alternative text",
        "Resmin sözlü karşılığı; alt niteliğine yazılır.",
      ],
      [
        "göreli adres",
        "relative URL",
        "Bulunulan sayfaya göre yazılan kısa adres.",
      ],
      [
        "sayfa içi bağlantı",
        "fragment link",
        "# ile başlayan ve aynı sayfadaki öğeye götüren bağlantı.",
      ],
    ],
    hatalar: [
      [
        "alt metnine “resim” ya da dosya adını yazmak.",
        "Dinleyen kişi resimde ne olduğunu öğrenemez.",
        "Resmi görmeyen birine telefonda anlatır gibi kısa bir cümle yaz.",
      ],
      [
        "Bağlantı metnine “buraya tıkla” yazmak.",
        "Ekran okuyucu bağlantıları liste hâlinde okur; on tane “buraya tıkla” ayırt edilemez.",
        "Gidilen yeri söyleyen sözcükleri bağlantı yap.",
      ],
      [
        'href değerinde # işaretini unutmak: href="ulasim".',
        "Tarayıcı bölüm yerine ulasim adlı bir sayfa arar.",
        "Aynı sayfadaki bölüm için #ulasim yaz.",
      ],
    ],
    gercek: [
      "Arama motorları resmin içeriğini alt metninden de öğrenir; ürün resimlerinde iyi yazılmış alt metni ürünün bulunmasını kolaylaştırır.",
    ],
    kavram: [
      {
        s: "Ürün sayfasındaki kırmızı çanta resmi için hangi alt metni uygundur?",
        d: "Kırmızı, tek saplı omuz çantası",
        y: {
          resim:
            "Resim olduğunu ekran okuyucu zaten söyler; ne olduğu yazılmamış.",
          "canta_son2.jpg": "Dosya adı okuyana bir şey anlatmaz.",
          Tıklayın: "Resim bir bağlantı değil; bu metin içeriği anlatmıyor.",
        },
        n: "Alt metni, resmin taşıdığı bilgiyi kısaca söyler.",
        i: "Resmi göremeyen biri ne bilmek ister?",
      },
      {
        s: "Aynı sayfadaki şu bölüme hangi bağlantı götürür?",
        k: '<h2 id="fiyat">Fiyatlar</h2>',
        d: '<a href="#fiyat">Fiyatlar</a>',
        y: {
          '<a href="fiyat">Fiyatlar</a>':
            "# olmadığı için fiyat adlı bir sayfa aranır.",
          '<a id="fiyat">Fiyatlar</a>':
            "href yok; ayrıca aynı id ikinci kez kullanılmış.",
          '<a href="#Fiyatlar">Fiyatlar</a>':
            "Bağlantı başlığın metnini değil, id değerini kullanır.",
        },
        n: "# işaretinden sonra hedef öğenin id değeri yazılır.",
        i: "Adres neyle eşleşmeli: başlığın metniyle mi, id değeriyle mi?",
      },
      {
        s: "Yalnız süs olarak konan ayraç resminde alt nasıl yazılır?",
        d: 'alt=""',
        y: {
          "alt hiç yazılmaz":
            "Bu durumda ekran okuyucu dosya adını okuyabilir.",
          'alt="süs"': "Dinleyen kişiye gereksiz bilgi okutur.",
          'alt="ayraç resmi"': "Bilgi taşımayan resmi anlatmak okumayı uzatır.",
        },
        n: "Boş alt, resmin atlanabileceğini söyler.",
        i: "Nitelik yazılır ama içi…",
      },
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Bu menüde kaç bağlantı aynı sayfadaki bir bölüme gider?",
          html: `<nav>\n${Array.from({ length: n }, (_, i) => `  <a href="#bolum${i + 1}">Bölüm ${i + 1}</a>`).join("\n")}\n  <a href="iletisim.html">İletişim</a>\n</nav>`,
          a: "Sayfa içi bağlantı",
          o: ["nav > a:not(:last-child)", "say", n],
          n: `# ile başlayan ${n} adres var. iletisim.html başka bir sayfadır.`,
          i: "Adresin ilk karakterine bak.",
          t: [[n + 1, "iletisim.html başka bir sayfadır; # ile başlamaz."]],
        };
      },
      (r) => {
        const g = pick(r, [120, 160, 240, 300]);
        return {
          s: "Resim sayfada kaç piksel genişliğinde görünür?",
          html: `<img src="kahve.svg" alt="Bir fincan kahve" width="${g}" height="${g}">`,
          a: "Genişlik (piksel)",
          o: ["img", "g", g],
          n: `width niteliği ${g} piksel yer ayırır.`,
          i: "Resmin kendi boyutu değil, istenen boyut önemlidir.",
          t: [
            [
              400,
              "Bu, dosyanın kendi genişliği; width niteliği onu değiştirir.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Ekran okuyucu bu sayfadaki kaç resmi okur?",
          html: `${Array.from({ length: n }, (_, i) => `<img src="kitap.svg" alt="Kitap ${i + 1}" width="60">`).join("\n")}\n<img src="dag.svg" alt="" width="60">`,
          a: "Okunan resim",
          o: ['img:not([alt=""])', "say", n],
          n: `alt metni dolu ${n} resim okunur; alt değeri boş olan resim süs sayılıp atlanır.`,
          i: "Boş alt ne anlama geliyordu?",
          t: [[n + 1, 'alt="" yazılan resim atlanır.']],
        };
      },
    ],
    bosluk: [
      {
        s: "Bağlantının gideceği adresi veren nitelik adını yaz.",
        alan: "html",
        k: '<p id="son">Son</p>\n<a ___="#son">Sona git</a>',
        a: [["href"]],
        o: [["a[href]", "metin", "Sona git"]],
        n: "Bağlantının adresi href niteliğindedir.",
        i: "Hypertext reference sözünün kısaltması.",
        t: [
          [
            0,
            ["src"],
            "src resim ve betik gibi, sayfaya yüklenen dosyaların adresidir.",
          ],
        ],
      },
      {
        s: "Resmin sözlü karşılığını taşıyan niteliği yaz.",
        alan: "html",
        k: '<img src="kahve.svg" ___="Dumanı tüten bir fincan kahve" width="100">',
        a: [["alt"]],
        o: [['img[alt="Dumanı tüten bir fincan kahve"]', "say", 1]],
        n: "alt niteliği, resmi göremeyen kişiye okunur.",
        i: "Alternative sözcüğünün ilk üç harfi.",
        t: [
          [
            0,
            ["title"],
            "title yalnız işaretçi üstündeyken görünen ek bilgidir; alt metninin yerini tutmaz.",
          ],
        ],
      },
      {
        s: "Bağlantı “saatler” kimlikli bölüme gitsin.",
        alan: "html",
        k: '<a href="___">Saatler</a>\n<h2 id="saatler">Çalışma saatleri</h2>',
        a: [["#saatler"]],
        o: [['a[href="#saatler"]', "say", 1]],
        n: "Aynı sayfadaki öğe, # ve id değeriyle gösterilir.",
        i: "id değerinin önüne bir işaret gelir.",
        t: [[0, ["saatler"], "# olmadan başka bir sayfa aranır."]],
      },
    ],
    kaynaklar: [
      ogren("Structuring_content/Creating_links", "Bağlantı oluşturma"),
      html("Elements/img", "img öğesi"),
    ],
  }),
);
