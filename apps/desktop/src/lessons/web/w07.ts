/** W07 HTML, CSS ve JavaScript birlikte: sınıf değiştirme ve küçük bir sayfa kurma. */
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
  ders("w07-uc-dil-birlikte", {
    neden:
      "Üç dilin sınırını doğru çizersen kod küçük kalır: HTML ne olduğunu, CSS nasıl göründüğünü, JavaScript ne zaman değişeceğini söyler.",
    nerede: "Açılır menü, sekme, görev listesi, form uyarısı.",
    hedefler: [
      "JavaScript ile sınıf ekleyip görünümü CSS'ye bırakır.",
      "Kullanıcı metnini güvenle sayfaya yazar.",
    ],
    on: ["w02-form-denetimi", "w06-duyarli-tasarim"],
    sure: 40,
    zorluk: 3,
    giris: [
      sayfa(
        "Sınıfı değiştir, görünümü CSS'ye bırak",
        "JavaScript rengi tek tek yazmaz; yalnız sınıfı açıp kapatır. Görünüm değişince JavaScript'e dokunmazsın. aria-expanded, bölümün açık olduğunu ekran okuyucuya bildirir.",
        {
          html: '<button id="ac" aria-expanded="false" aria-controls="ayrinti">Ayrıntı</button>\n<p id="ayrinti" class="kapali">Kargo iki gün içinde gelir.</p>',
          css: ".kapali {\n  display: none;\n}",
          js: "const dugme = document.querySelector('#ac');\nconst ayrinti = document.querySelector('#ayrinti');\ndugme.addEventListener('click', () => {\n  const kapali = ayrinti.classList.toggle('kapali');\n  dugme.setAttribute('aria-expanded', String(!kapali));\n});",
          ac: "js",
          olaylar: ["tikla #ac"],
        },
        [
          ["#ayrinti", "display", "block"],
          ['#ac[aria-expanded="true"]', "say", 1],
        ],
      ),
      sayfa(
        "Formdan listeye",
        "Olay gelir, veri okunur, öğe üretilir, sayfaya eklenir. Kullanıcının yazdığı metin textContent ile konur; innerHTML ile konursa metnin içindeki etiketler sayfanın parçası olur.",
        {
          html: '<form id="form">\n  <label for="is">Yeni iş</label>\n  <input id="is" required>\n  <button>Ekle</button>\n</form>\n<ul id="liste"></ul>',
          css: "li {\n  padding: 6px;\n  border-bottom: 1px solid #c9d1c8;\n}",
          js: "const alan = document.querySelector('#is');\ndocument.querySelector('#form').addEventListener('submit', (olay) => {\n  olay.preventDefault();\n  const li = document.createElement('li');\n  li.textContent = alan.value;\n  document.querySelector('#liste').append(li);\n  alan.value = '';\n});",
          ac: "js",
          olaylar: ["yaz #is=Süt al", "tikla button"],
        },
        [
          ["#liste > li", "say", 1],
          ["#liste > li", "metin", "Süt al"],
        ],
      ),
      bolum(
        "İş bölümü",
        "Kararsız kaldığında bu tabloya bak.",
        tablo(
          ["İstek", "Dil"],
          ["Bu bir düğme", "HTML"],
          ["Düğme yeşil olsun", "CSS"],
          ["Üstüne gelince koyulaşsın", "CSS (:hover)"],
          ["Basınca liste uzasın", "JavaScript"],
          ["Telefonda alt alta dizilsin", "CSS (@media)"],
        ),
      ),
    ],
    ayrinti: [
      sayfa(
        "Durumu tek yerde tut",
        "Sayıyı sayfadan geri okumak yerine değişkende tut, her değişimde ekrana yeniden yaz. Böylece ekrandaki ile gerçek sayı ayrışmaz.",
        {
          html: '<button id="eksi">−</button>\n<output id="sayi">1</output>\n<button id="arti">+</button>',
          js: "let adet = 1;\nconst yaz = () => {\n  document.querySelector('#sayi').textContent = adet;\n};\ndocument.querySelector('#arti').addEventListener('click', () => {\n  adet++;\n  yaz();\n});\ndocument.querySelector('#eksi').addEventListener('click', () => {\n  if (adet > 1) adet--;\n  yaz();\n});",
          ac: "js",
          olaylar: ["tikla #arti", "tikla #arti", "tikla #eksi"],
        },
        [["#sayi", "metin", "2"]],
      ),
      bolum(
        "JavaScript kapalıysa?",
        "Asıl içerik ve bağlantılar HTML'de olsun. Betik yüklenmese de sayfa okunabilsin; JavaScript yalnız kolaylık eklesin.",
      ),
    ],
    terimler: [
      [
        "sınıf listesi",
        "classList",
        "Öğenin sınıflarını ekleyip çıkarmaya yarayan nesne.",
      ],
      [
        "erişilebilirlik niteliği",
        "ARIA attribute",
        "Öğenin durumunu ekran okuyucuya bildiren aria- niteliği.",
      ],
      [
        "aşamalı geliştirme",
        "progressive enhancement",
        "Önce çalışan içerik, sonra ek kolaylık.",
      ],
    ],
    hatalar: [
      [
        "Kullanıcı metnini innerHTML ile yazmak.",
        "Metindeki etiketler çalışır; kötü niyetli kişi sayfaya kod sokabilir.",
        "textContent kullan.",
      ],
      [
        "Görünümü JavaScript'te tek tek yazmak.",
        "Renk değişince kodun içinde aramak gerekir.",
        "Sınıf ekle, görünümü CSS'ye yaz.",
      ],
    ],
    gercek: [
      "Mağaza sitelerindeki “filtreleri göster” düğmesi çoğunlukla tek bir sınıfı açıp kapatır.",
    ],
    kavram: [
      {
        s: "Düğmeye basınca bölüm koyu görünsün. En bakımı kolay yol hangisidir?",
        d: "JavaScript sınıf ekler, renkler CSS'de yazılır",
        y: {
          "JavaScript her rengi tek tek yazar":
            "Renk değişince kodu aramak gerekir.",
          "HTML'ye ikinci bir sayfa yazılır": "Aynı içerik iki kez tutulur.",
          "Renkler içeriğe yazılır": "İçerik ile görünüm karışır.",
        },
        n: "JavaScript ne zaman değişeceğini, CSS nasıl görüneceğini söyler.",
        i: "Görünüm hangi dilin işi?",
      },
      {
        s: "Kullanıcının yazdığı yorumu sayfaya koymak için hangisi güvenlidir?",
        d: "p.textContent = yorum",
        y: {
          "p.innerHTML = yorum": "Yorumdaki etiketler sayfanın parçası olur.",
          "document.write(yorum)":
            "Metni HTML olarak yorumlar ve sayfayı bozabilir.",
          "eval(yorum)": "Metni kod olarak çalıştırır; asla yapılmaz.",
        },
        n: "textContent metni olduğu gibi gösterir.",
        i: "Hangisi etiketleri yorumlamaz?",
      },
      {
        s: "Açılan bölümün durumunu ekran okuyucuya hangi nitelik bildirir?",
        d: "aria-expanded",
        y: {
          class: "Sınıf adı kullanıcıya okunmaz.",
          href: "Bağlantının adresidir.",
          alt: "Resmin sözlü karşılığıdır.",
        },
        n: "aria-expanded düğmenin açtığı bölümün açık olup olmadığını söyler.",
        i: "“Genişletilmiş” anlamına gelir.",
      },
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Betik, kapalı sınıfını ilk maddeden kaldırdı ve sayfa bu hâle geldi. Kaç madde görünür?",
          html: `<ul>\n  <li>Bir</li>\n${Array.from({ length: n }, (_, i) => `  <li class="kapali">Gizli ${i + 1}</li>`).join("\n")}\n  <li>Son</li>\n</ul>`,
          css: ".kapali {\n  display: none;\n}",
          a: "Görünen madde",
          o: ["li:not(.kapali)", "say", 2],
          n: `kapali sınıfını taşıyan ${n} madde gizlidir; 2 madde görünür.`,
          i: "Sınıfı taşımayanları say.",
          t: [[n + 2, "display: none olanlar görünmez."]],
        };
      },
      (r) => {
        const a = pick(r, [60, 80]);
        const b = pick(r, [20, 30]);
        return {
          s: "Betik öğeye acik sınıfını ekledi. Kutu kaç piksel yüksekliktedir?",
          html: '<div class="panel acik">Panel</div>',
          css: `.panel {\n  height: ${b}px;\n}\n.panel.acik {\n  height: ${a}px;\n}`,
          a: "Yükseklik (piksel)",
          o: [".panel", "h", a],
          n: `.panel.acik iki sınıflı ve daha güçlüdür: ${a}.`,
          i: "Öğe iki kurala da uyuyor; hangisi güçlü?",
          t: [[b, "acik sınıfı eklenince daha güçlü kural da uygulanır."]],
        };
      },
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Kullanıcı yorum alanına <b>Merhaba</b> yazdı; betik textContent kullandı ve sayfa bu hâle geldi. Yorumlarda kaç b öğesi vardır?",
          html: `<p class="yorum">&lt;b&gt;Merhaba&lt;/b&gt;</p>\n${"<p><b>Yazar</b></p>\n".repeat(n)}`,
          a: "Yorumdaki b öğesi",
          o: [".yorum b", "say", 0],
          n: "textContent metni olduğu gibi yazar; etiketler yazı olarak görünür, öğe oluşmaz.",
          i: "&lt; bir etiket başlatır mı?",
          t: [
            [1, "Bu, innerHTML kullanılsaydı olurdu."],
            [n, "Yazar adları yorumun dışında."],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Düğme, kapalı durumda olduğunu ekran okuyucuya bildirsin.",
        alan: "html",
        k: '<button ___="false" aria-controls="menu">Menü</button>\n<div id="menu">Bağlantılar</div>',
        a: [["aria-expanded"]],
        o: [['button[aria-expanded="false"]', "say", 1]],
        n: "aria-expanded true ya da false değerini alır.",
        i: "aria- ile başlar; “genişletilmiş” demektir.",
        t: [
          [0, ["aria-hidden"], "Bu, öğenin kendisini ekran okuyucudan gizler."],
        ],
      },
      {
        s: "Betiğin eklediği acik sınıfı bölümü göstersin.",
        alan: "css",
        yan: '<div class="bolum acik">İçerik</div>\n<div class="bolum">Kapalı</div>',
        k: ".bolum {\n  display: none;\n}\n.bolum___ {\n  display: block;\n}",
        a: [[".acik"]],
        o: [
          [".bolum.acik", "display", "block"],
          [".bolum:last-child", "display", "none"],
        ],
        n: ".bolum.acik iki sınıfı birden taşıyan öğedir.",
        i: "Araya boşluk koymadan ikinci sınıfı yaz.",
      },
      {
        s: "Kullanıcının yazdığı etiket yazı olarak görünsün.",
        alan: "html",
        k: "<p>___strong&gt; bir etikettir.</p>",
        a: [["&lt;", "&#60;"]],
        o: [["p", "metin", "<strong> bir etikettir."]],
        n: "&lt; küçüktür işaretinin metin karşılığıdır.",
        i: "Less than.",
        t: [[0, ["<"], "Tarayıcı bunu etiketin başı sayar."]],
      },
    ],
    kaynaklar: [
      ogren("Scripting/DOM_scripting", "DOM ile çalışma"),
      html("Elements/output", "output öğesi"),
    ],
  }),
  ders("w07-sayfayi-denetlemek", {
    neden:
      "Sayfa sende düzgün görünebilir. Başka tarayıcıda, telefonda ya da yalnız klavyeyle kullanılınca ortaya çıkan sorunları yayımlamadan bulmak daha ucuzdur.",
    nerede: "Yayından önceki son denetim, hata bildirimi incelemesi.",
    hedefler: [
      "Sayfayı klavye, dar ekran ve büyütülmüş yazıyla dener.",
      "Görünmeyen bir CSS hatasını adım adım bulur.",
    ],
    on: ["w07-uc-dil-birlikte"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Beş dakikalık denetim",
        "Her sayfada aynı sırayı izle.",
        tablo(
          ["Dene", "Neye bak?"],
          [
            "Yalnız Tab ve Enter kullan",
            "Her düğmeye ulaşılıyor mu, nerede olduğun görünüyor mu?",
          ],
          ["Genişliği 375 piksel yap", "Yana kaydırma çıkıyor mu?"],
          ["Yazıyı %200 büyüt", "Metin kesiliyor mu, üst üste biniyor mu?"],
          ["Resimleri düşünmeden alt metinlerini oku", "Anlam tamam mı?"],
          ["Formu boş gönder", "İleti ne yapılacağını söylüyor mu?"],
        ),
      ),
      sayfa(
        "Taşan öğeyi bulmak",
        "Yana kaydırma çıkıyorsa bir öğe sayfadan geniştir. Aşağıda kart 400 piksel istiyor. Önizlemeyi telefon genişliğine al, sonra width değerini max-width yap.",
        {
          html: '<div class="kart">Sabit genişlikli kart</div>',
          css: "body {\n  margin: 0;\n}\n.kart {\n  width: 400px;\n  padding: 12px;\n  box-sizing: border-box;\n  background: #fff3c4;\n}",
          ac: "css",
          genis: true,
        },
        [[".kart", "g", 400, 375]],
      ),
      sayfa(
        "Neden uygulanmadı?",
        "Kural işe yaramıyorsa sırayla sor: Seçici öğeyi buluyor mu? Özelliğin yazımı doğru mu? Daha güçlü bir kural var mı? Aşağıda özellik adı yanlış yazılmış; tarayıcı satırı sessizce atlar. Laboratuvardaki Denetle listesi böyle satırları gösterir.",
        {
          html: '<p class="n">Rengim neden değişmedi?</p>',
          css: ".n {\n  colour: red;\n  font-size: 20px;\n}",
          ac: "css",
        },
        [
          [".n", "color", "rgb(0, 0, 0)"],
          [".n", "font-size", "20px"],
        ],
      ),
    ],
    ayrinti: [
      bolum(
        "Tarayıcıların geliştirici araçları",
        "Tarayıcıda F12, Öğeler (Elements) bölümünü açar. Bir öğeyi seçince uygulanan kuralları, üstü çizili ezilmiş satırları ve kutu ölçülerini gösterir. PraxByte'taki kutu ölçüsü ve öğe ağacı bunun sadeleştirilmiş hâlidir.",
      ),
      sayfa(
        "Tab sırası",
        "Klavye sırası HTML sırasıdır. CSS ile yer değiştirmek (order) görüntüyü değiştirir ama Tab sırasını değiştirmez; ikisi ayrışınca kullanıcı şaşırır.",
        {
          html: '<div class="s">\n  <button id="a">Bir</button>\n  <button id="b">İki</button>\n</div>',
          css: "body {\n  margin: 0;\n}\n.s {\n  display: flex;\n}\nbutton {\n  width: 100px;\n}\n#a {\n  order: 2;\n}",
          ac: "css",
        },
        [
          ["#b", "x", 0],
          ["#a", "x", 100],
        ],
      ),
    ],
    terimler: [
      [
        "geliştirici araçları",
        "developer tools",
        "Tarayıcının sayfayı inceleme bölümü.",
      ],
      [
        "yatay taşma",
        "horizontal overflow",
        "Bir öğenin sayfadan geniş olması; yana kaydırma çıkarır.",
      ],
      ["odak sırası", "focus order", "Tab tuşuyla öğelere ulaşma sırası."],
    ],
    hatalar: [
      [
        "Yalnız kendi ekranında denemek.",
        "Telefon ve büyük yazı sorunları görünmez.",
        "En az bir dar genişlikte ve klavyeyle dene.",
      ],
      [
        "Taşmayı overflow: hidden ile saklamak.",
        "İçerik kesilir; kullanıcı ulaşamaz.",
        "Taşan öğeyi bul ve genişliğini düzelt.",
      ],
    ],
    gercek: [
      "Kamu siteleri birçok ülkede erişilebilirlik kurallarına uymak zorundadır; denetim klavyeyle başlar.",
    ],
    kavram: [
      {
        s: "Bu kuralda hangi satır atlanır?",
        k: "p {\n  colr: red;\n  margin: 10px;\n}",
        d: "Yalnız colr satırı",
        y: {
          "Bütün kural": "Tarayıcı yalnız tanımadığı satırı atlar.",
          "margin satırı": "Bu satır doğru yazılmış.",
          "Hiçbiri; tarayıcı düzeltir": "Tarayıcı yazım hatasını düzeltmez.",
        },
        n: "Tanınmayan özellik sessizce atlanır, ötekiler uygulanır.",
        i: "Hangi ad CSS'de yok?",
      },
      {
        s: "Telefonda sayfa yana kayıyor. İlk ne aranır?",
        d: "Ekrandan geniş, sabit genişlikli bir öğe",
        y: {
          "Eksik bir h1": "Başlık yana kaydırma yapmaz.",
          "Yanlış yazı rengi": "Renk yerleşimi etkilemez.",
          "Boş bir alt metni": "Alt metni genişliği değiştirmez.",
        },
        n: "Yana kaydırma, bir öğenin sayfadan geniş olduğunu gösterir.",
        i: "Genişliği ne aşabilir?",
      },
      {
        s: "Klavye denetiminde hangi durum hatadır?",
        d: "Hangi düğmede olduğun görünmüyor",
        y: {
          "Tab sonraki bağlantıya geçiyor": "Beklenen davranış.",
          "Enter düğmeyi çalıştırıyor": "Beklenen davranış.",
          "Düz metin Tab ile seçilmiyor":
            "Metin denetim değildir; seçilmemesi doğrudur.",
        },
        n: "Odak görünümü kaldırılmışsa kullanıcı yerini bilemez.",
        i: "outline: none neye yol açıyordu?",
      },
    ],
    olcu: [
      (r) => {
        const w = pick(r, [400, 450, 500]);
        return {
          s: "Sayfa 375 piksel genişlikte. Kart kaç piksel genişlikte olur?",
          html: '<div class="k">Kart</div>',
          css: `body {\n  margin: 0;\n}\n.k {\n  width: ${w}px;\n}`,
          a: "Genişlik (piksel)",
          o: [".k", "g", w, 375],
          n: `width sabittir; kart ${w} piksel kalır ve ${w - 375} piksel taşar.`,
          i: "width daralır mı?",
          t: [[375, "Daralması için max-width gerekirdi."]],
        };
      },
      (r) => {
        const a = pick(r, [18, 22, 26]);
        return {
          s: "İlk satırda yazım hatası var. Paragrafın yazı boyutu kaç pikseldir? (Hazır boyut 16.)",
          html: "<p>Metin</p>",
          css: `p {\n  fontsize: ${a}px;\n  color: green;\n}`,
          a: "font-size (piksel)",
          o: ["p", "font-size", 16],
          n: "fontsize diye bir özellik yoktur; satır atlanır ve hazır boyut kalır.",
          i: "Özelliğin doğru adı font-size.",
          t: [[a, "Tarayıcı yanlış yazılan özelliği tahmin etmez."]],
        };
      },
      (r) => {
        const w = pick(r, [100, 120]);
        return {
          s: "body'nin dış boşluğu 0. Tab ile ilk ulaşılan düğme (HTML'de ilk olan) soldan kaç piksel uzakta görünür?",
          html: '<div class="s">\n  <button id="ilk">A</button>\n  <button>B</button>\n  <button>C</button>\n</div>',
          css: `body {\n  margin: 0;\n}\n.s {\n  display: flex;\n}\nbutton {\n  width: ${w}px;\n}\n#ilk {\n  order: 1;\n}`,
          a: "Soldan uzaklık (piksel)",
          o: ["#ilk", "x", 2 * w],
          n: `order: 1, A'yı ötekilerin (order: 0) ardına koyar: 2 × ${w} = ${2 * w}. Tab sırası değişmez.`,
          i: "order değeri yazılmayanların değeri 0'dır.",
          t: [
            [0, "order görüntüdeki yeri değiştirdi."],
            [w, "B ve C'nin ikisi de önünde."],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Kart telefonda taşmasın, geniş ekranda 400 piksel kalsın.",
        alan: "css",
        yan: '<div class="k">Kart</div>',
        k: "body {\n  margin: 0;\n}\n.k {\n  ___: 400px;\n}",
        a: [["max-width"]],
        o: [
          [".k", "g", 375, 375],
          [".k", "g", 400, 768],
        ],
        n: "max-width üst sınırdır.",
        i: "En çok.",
        t: [[0, ["width"], "Sabit genişlik telefonda taşar."]],
      },
      {
        s: "Yanlış yazılmış özelliği düzelt: arka plan sarı olsun.",
        alan: "css",
        yan: "<p>Not</p>",
        k: "p {\n  ___: yellow;\n}",
        a: [["background", "background-color"]],
        o: [["p", "background-color", "rgb(255, 255, 0)"]],
        n: "Arka plan rengi background ya da background-color ile verilir.",
        i: "“Arka plan” sözcüğünün İngilizcesi.",
        t: [[0, ["color"], "color yazının rengidir."]],
      },
      {
        s: "Klavyeyle gelinen düğme görünür bir çerçeve alsın.",
        alan: "css",
        yan: "<button>Tamam</button>",
        k: "button:___ {\n  outline: 3px solid blue;\n}",
        a: [["focus-visible", "focus"]],
        o: [["button", "odak outline-style", "solid"]],
        n: ":focus-visible klavyeyle odaklanınca uygulanır.",
        i: "“Odak” ve “görünür” sözcükleri.",
        t: [[0, ["hover"], "hover işaretçi içindir; klavyeyi kapsamaz."]],
      },
    ],
    kaynaklar: [
      ogren("Styling_basics/Debugging_CSS", "CSS hatası ayıklama"),
      ogren("Accessibility/Tooling", "Erişilebilirlik denetimi"),
    ],
  }),
);
