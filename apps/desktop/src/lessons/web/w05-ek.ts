/** W05 ek dersleri: adlandırılmış grid alanları ve sözde öğeler. */
import { bolum, css, ders, int, ogren, pick, sayfa, tablo } from "./ortak.ts";

export const GRID_ALANLARI = ders("w05-grid-alanlari", {
  neden:
    "Sütun numarası saymadan, sayfanın krokisini CSS'nin içine yazarsın. Kodu okuyan, yerleşimi çizimden görür.",
  nerede: "Üst başlık, menü, içerik ve altlıktan oluşan sayfalarda, panolarda.",
  hedefler: [
    "Sayfanın krokisini grid-template-areas ile yazar.",
    "Bir öğeyi grid-area ile alanına yerleştirir.",
  ],
  on: ["w05-konumlandirma"],
  sure: 30,
  zorluk: 3,
  giris: [
    sayfa(
      "Krokiyi yaz",
      [
        "grid-template-areas içindeki her tırnak bir satırdır, tırnağın içindeki her sözcük bir sütundur. Aynı ad yan yana yazılırsa alan o kadar sütun kaplar.",
        "Öğe, grid-area ile hangi alana gireceğini söyler. Alan adını sen verirsin; tırnak içine alınmaz.",
      ],
      {
        html: '<div class="sayfa">\n  <header>Kütüphane</header>\n  <nav>Menü</nav>\n  <main>Yeni gelen kitaplar</main>\n  <footer>Salı kapalı</footer>\n</div>',
        css: 'body {\n  margin: 0;\n}\n.sayfa {\n  display: grid;\n  grid-template-columns: 150px 1fr;\n  grid-template-areas:\n    "ust ust"\n    "menu icerik"\n    "alt alt";\n}\nheader {\n  grid-area: ust;\n  background: #cfe3f7;\n}\nnav {\n  grid-area: menu;\n  background: #e4f0e2;\n}\nmain {\n  grid-area: icerik;\n  height: 90px;\n}\nfooter {\n  grid-area: alt;\n  background: #f6e3c5;\n}',
        ac: "css",
      },
      [
        ["header", "g", 600],
        ["nav", "g", 150],
        ["main", "x", 150],
        ["main", "g", 450],
        ["footer", "g", 600],
      ],
    ),
    sayfa(
      "Boş bırakılan hücre",
      "Krokide nokta (.) “burası boş kalsın” demektir. Burada düğme sağ sütunda durur, solu boştur.",
      {
        html: '<div class="kutu">\n  <p>Siparişin hazır.</p>\n  <button>Teslim al</button>\n</div>',
        css: 'body {\n  margin: 0;\n}\n.kutu {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  grid-template-areas:\n    "yazi yazi"\n    ". dugme";\n}\np {\n  grid-area: yazi;\n}\nbutton {\n  grid-area: dugme;\n}',
        ac: "css",
      },
      [
        ["p", "g", 600],
        ["button", "x", 300],
        ["button", "g", 300],
      ],
    ),
    sayfa(
      "Satır yüksekliği",
      "grid-template-rows satırların yüksekliğini yukarıdan aşağıya verir. 1fr, kalan yüksekliği doldurur; altlık bu yüzden hep dipte kalır.",
      {
        html: '<div class="sayfa">\n  <header>Üst</header>\n  <main>İçerik</main>\n  <footer>Alt</footer>\n</div>',
        css: 'body {\n  margin: 0;\n}\n.sayfa {\n  display: grid;\n  height: 260px;\n  grid-template-rows: 50px 1fr 30px;\n  grid-template-areas:\n    "ust"\n    "icerik"\n    "alt";\n}\nheader {\n  grid-area: ust;\n  background: #cfe3f7;\n}\nmain {\n  grid-area: icerik;\n}\nfooter {\n  grid-area: alt;\n  background: #f6e3c5;\n}',
        ac: "css",
      },
      [
        ["header", "h", 50],
        ["main", "h", 180],
        ["footer", "y", 230],
      ],
    ),
  ],
  ayrinti: [
    bolum(
      "Krokinin iki kuralı",
      "Kurallardan biri bozulursa tarayıcı krokinin tamamını yok sayar; öğeler yerlerine gitmez.",
      tablo(
        ["Kural", "Bozuk örnek", "Neden?"],
        [
          "Her satırda aynı sayıda sütun olur.",
          '"ust ust" "icerik"',
          "İlk satırda iki, ikincide bir sütun var.",
        ],
        [
          "Alan dikdörtgen olur.",
          '"a a" "a b"',
          "a alanı L biçimindedir; dikdörtgen değildir.",
        ],
      ),
    ),
    bolum(
      "Görünen sıra ve okuma sırası",
      "Kroki öğelerin yalnız ekrandaki yerini değiştirir. Tab tuşu ve ekran okuyucu HTML'deki sırayı izler. Bu yüzden önce HTML'yi anlamlı sırada yaz, sonra krokiyi çiz.",
    ),
  ],
  terimler: [
    [
      "grid alanı",
      "grid area",
      "Krokide aynı adı taşıyan hücrelerin oluşturduğu dikdörtgen bölge.",
    ],
  ],
  hatalar: [
    [
      'grid-area: "ust" yazmak.',
      "Tırnaklı değer burada geçersizdir; öğe alana gitmez.",
      "grid-area: ust yaz.",
    ],
    [
      "Krokide olmayan bir ad kullanmak.",
      "Tarayıcı o ad için sonda yeni satır ve sütun açar; öğe beklenmedik yerde görünür.",
      "Adın krokide aynı yazıldığını denetle.",
    ],
  ],
  gercek: [
    "Yönetim panellerinde menü, üst çubuk ve içerik çoğu zaman tek bir krokiyle yerleştirilir.",
  ],
  kavram: [
    {
      s: "Krokiye göre üst bölüm kaç sütun kaplar?",
      k: 'grid-template-areas:\n  "ust ust ust"\n  "menu icerik icerik";',
      d: "3",
      y: {
        "1": "ust adı ilk satırda üç kez yazılmış.",
        "2": "İki sütun kaplayan alan icerik.",
        "6": "Toplam hücre sayısı 6; ust bunun yarısını kaplar.",
      },
      n: "ust adı yan yana üç kez geçer; alan üç sütun genişliğindedir.",
      i: "Adın ilk satırda kaç kez geçtiğini say.",
    },
    {
      s: "Hangi kroki geçersizdir?",
      d: '"a a" "a b"',
      y: {
        '"a a" "b b"': "İki alan da dikdörtgen.",
        '"a b" "a b"': "a ve b alt alta ikişer hücre; dikdörtgen.",
        '"a ." "b b"': "Nokta boş hücredir; geçerlidir.",
      },
      n: "a alanı L biçiminde olur. Alan dikdörtgen olmak zorundadır.",
      i: "Aynı harfleri çevreleyen bir dikdörtgen çizebiliyor musun?",
    },
    {
      s: "Krokide nokta (.) ne işe yarar?",
      d: "Hücreyi boş bırakır",
      y: {
        "Satırı bitirir": "Satır, tırnak kapanınca biter.",
        "Adı kısaltır": "Kroki kısaltma kullanmaz.",
        "Alanı gizler": "Nokta bir öğeyi gizlemez.",
      },
      n: "Nokta, o hücreye hiçbir adlandırılmış alanın girmediğini söyler.",
      i: "“. dugme” satırında sol hücreye ne konmuştu?",
    },
  ],
  olcu: [
    (r) => {
      const m = int(r, 10, 24) * 10;
      return {
        s: "Kap 600 piksel genişlikte. İçerik kaç piksel genişlikte olur?",
        html: '<div class="s">\n  <nav>Menü</nav>\n  <main>İçerik</main>\n</div>',
        css: `body {\n  margin: 0;\n}\n.s {\n  display: grid;\n  grid-template-columns: ${m}px 1fr;\n  grid-template-areas: "menu icerik";\n}\nnav {\n  grid-area: menu;\n}\nmain {\n  grid-area: icerik;\n}`,
        a: "Genişlik (piksel)",
        o: ["main", "g", 600 - m],
        n: `Menü ${m} piksel alır; 1fr kalanı doldurur: 600 − ${m} = ${600 - m}.`,
        i: "1fr, menüden kalan yerdir.",
        t: [
          [600, "Menü sütunu da aynı satırdadır; onun genişliğini çıkar."],
          [300, "Sütunlar eşit değil; ilki sabit genişlikte."],
        ],
      };
    },
    (r) => {
      const n = pick(r, [2, 3, 4]);
      const b = 600 / n;
      return {
        s: "Düğmenin sol kenarı kabın solundan kaç piksel uzakta?",
        html: '<div class="s">\n  <button>Gönder</button>\n</div>',
        css: `body {\n  margin: 0;\n}\n.s {\n  display: grid;\n  width: 600px;\n  grid-template-columns: repeat(${n}, 1fr);\n  grid-template-areas: "${". ".repeat(n - 1)}dugme";\n}\nbutton {\n  grid-area: dugme;\n}`,
        a: "Uzaklık (piksel)",
        o: ["button", "x", 600 - b],
        n: `Her sütun 600 ÷ ${n} = ${b} piksel. Düğmenin solunda ${n - 1} boş sütun var: ${600 - b}.`,
        i: "Önce bir sütunun genişliğini bul, sonra noktaları say.",
        t: [[0, "Noktalar boş sütundur; düğme son sütunda durur."]],
      };
    },
    (r) => {
      const h = int(r, 20, 40) * 10;
      const u = pick(r, [40, 50, 60]);
      const a = pick(r, [20, 30]);
      return {
        s: "İçerik bölümü kaç piksel yükseklikte olur?",
        html: '<div class="s">\n  <header>Üst</header>\n  <main>İçerik</main>\n  <footer>Alt</footer>\n</div>',
        css: `.s {\n  display: grid;\n  height: ${h}px;\n  grid-template-rows: ${u}px 1fr ${a}px;\n}`,
        a: "Yükseklik (piksel)",
        o: ["main", "h", h - u - a],
        n: `${h} − ${u} − ${a} = ${h - u - a}. 1fr, sabit satırlardan kalanı alır.`,
        i: "Toplam yükseklikten iki sabit satırı çıkar.",
        t: [[h - u, "Alt satırın yüksekliğini de çıkar."]],
      };
    },
  ],
  bosluk: [
    {
      s: "Üst bölüm, krokideki ust alanına girsin.",
      alan: "css",
      yan: '<div class="s">\n  <main>İçerik</main>\n  <header>Üst</header>\n</div>',
      k: 'body {\n  margin: 0;\n}\n.s {\n  display: grid;\n  grid-template-rows: 40px 60px;\n  grid-template-areas:\n    "ust"\n    "icerik";\n}\nheader {\n  ___: ust;\n}\nmain {\n  grid-area: icerik;\n}',
      a: [["grid-area"]],
      o: [
        ["header", "y", 0],
        ["main", "y", 40],
        ["header", "grid-row-start", "ust"],
      ],
      n: "grid-area, öğenin gireceği alanın adını verir. Üst bölüm HTML'de sonda olsa da ekranda başa geçer.",
      i: "main kuralında aynı özellik var.",
      t: [
        [
          0,
          ["grid-template-areas"],
          "Bu, krokiyi çizen özelliktir ve kaba yazılır.",
        ],
      ],
    },
    {
      s: "Kaba iki satırlık bir kroki yaz.",
      alan: "css",
      yan: '<div class="s">\n  <nav>Menü</nav>\n  <main>İçerik</main>\n</div>',
      k: 'body {\n  margin: 0;\n}\n.s {\n  display: grid;\n  ___:\n    "menu"\n    "icerik";\n  grid-template-rows: 30px 70px;\n}\nmain {\n  grid-area: icerik;\n}\nnav {\n  grid-area: menu;\n}',
      a: [["grid-template-areas"]],
      o: [
        ["nav", "y", 0],
        ["main", "h", 70],
      ],
      n: "Kroki grid-template-areas ile yazılır; her tırnak bir satırdır.",
      i: "grid-template- ile başlar, “alanlar” sözcüğüyle biter.",
      t: [
        [
          0,
          ["grid-area", "grid-areas"],
          "grid-area öğeye yazılır; grid-areas diye bir özellik yoktur.",
        ],
      ],
    },
    {
      s: "Düğme sağ sütunda dursun, sol hücre boş kalsın.",
      alan: "css",
      yan: '<div class="s">\n  <button>Kaydet</button>\n</div>',
      k: 'body {\n  margin: 0;\n}\n.s {\n  display: grid;\n  width: 400px;\n  grid-template-columns: 1fr 1fr;\n  grid-template-areas: "___ dugme";\n}\nbutton {\n  grid-area: dugme;\n}',
      a: [["."]],
      o: [["button", "x", 200]],
      n: "Nokta boş hücredir.",
      i: "Tek bir noktalama işareti.",
      t: [
        [
          0,
          ["dugme"],
          "O zaman düğme iki sütunu da kaplar; sol hücre boş kalmaz.",
        ],
      ],
    },
  ],
  kaynaklar: [
    css("Properties/grid-template-areas", "grid-template-areas"),
    ogren("CSS_layout/Grids", "Grid"),
  ],
});

export const SOZDE_OGELER = ders("w05-sozde-ogeler", {
  neden:
    "Süs için HTML'ye boş etiket eklemek sayfayı kalabalıklaştırır. Sözde öğe, süsü yalnız CSS ile ekler.",
  nerede: "Bildirim rozetlerinde, başlık şeritlerinde, çizgili tablolarda.",
  hedefler: [
    "::before ve ::after ile süs ekler.",
    "nth-child ile sırasına göre öğe seçer.",
  ],
  on: ["w05-grid-alanlari"],
  sure: 30,
  zorluk: 3,
  giris: [
    sayfa(
      "::before ve ::after",
      [
        "::before öğenin içindeki ilk, ::after son parçadır. HTML'de yazmaz; CSS üretir. Bu yüzden adı sözde öğedir (pseudo-element).",
        "content zorunludur. Yalnız süs gerekiyorsa boş metin yazılır. Burada başlığın üstündeki şerit bir ::before'dur.",
      ],
      {
        html: "<h2>Haftanın kitabı</h2>",
        css: 'h2 {\n  margin: 0;\n  line-height: 30px;\n}\nh2::before {\n  content: "";\n  display: block;\n  width: 60px;\n  height: 6px;\n  background: #17531b;\n}',
        ac: "css",
      },
      [["h2", "h", 36]],
    ),
    sayfa(
      "Rozet",
      "Kap position: relative, sözde öğe position: absolute alırsa süs köşeye yerleşir ve yer kaplamaz: kartın yüksekliği değişmedi.",
      {
        html: '<p class="kart">Mesajlar</p>',
        css: '.kart {\n  position: relative;\n  width: 160px;\n  margin: 12px;\n  line-height: 40px;\n  background: #e4f0e2;\n}\n.kart::after {\n  content: "";\n  position: absolute;\n  top: -6px;\n  right: -6px;\n  width: 14px;\n  height: 14px;\n  border-radius: 50%;\n  background: #b3261e;\n}',
        ac: "css",
      },
      [
        [".kart", "h", 40],
        [".kart", "g", 160],
      ],
    ),
    sayfa(
      "Sırasına göre seçmek",
      ":nth-child(even) çift, :nth-child(odd) tek sıradakileri seçer. Uzun listede satırları izlemek kolaylaşır.",
      {
        html: "<ul>\n  <li>Elma</li>\n  <li>Armut</li>\n  <li>Kiraz</li>\n  <li>Üzüm</li>\n</ul>",
        css: "li:nth-child(even) {\n  background: #e4f0e2;\n}",
        ac: "css",
      },
      [
        ["li:nth-child(1)", "background-color", "rgba(0, 0, 0, 0)"],
        ["li:nth-child(2)", "background-color", "rgb(228, 240, 226)"],
        ["li:nth-child(4)", "background-color", "rgb(228, 240, 226)"],
      ],
    ),
  ],
  ayrinti: [
    bolum(
      "Bilgiyi content içine yazma",
      "content içindeki metin seçilemez ve kopyalanamaz. Bazı ekran okuyucular onu okur, bazıları okumaz. Fiyat, uyarı ya da “zorunlu” gibi gerekli bilgiyi HTML'ye yaz; content süs içindir.",
    ),
    bolum(
      "nth-child nasıl sayar?",
      "n yerine 0, 1, 2… konur; çıkan sıradaki öğeler seçilir. Sayım 1'den başlar ve kardeşlerin hepsini sayar.",
      tablo(
        ["Yazım", "Seçilen sıralar"],
        ["nth-child(3)", "Yalnız 3"],
        ["nth-child(3n)", "3, 6, 9…"],
        ["nth-child(3n + 1)", "1, 4, 7…"],
        ["nth-child(-n + 3)", "İlk üç: 1, 2, 3"],
      ),
    ),
  ],
  terimler: [
    [
      "sözde öğe",
      "pseudo-element",
      "HTML'de yazmayan, CSS'nin ürettiği ya da seçtiği öğe parçası.",
    ],
  ],
  hatalar: [
    [
      "content yazmamak.",
      "Sözde öğe hiç oluşmaz; öteki özellikler de görünmez.",
      'content: "" ekle.',
    ],
    [
      "img ya da input için ::before kullanmak.",
      "Bu öğelerin içi yoktur; sözde öğe görünmez.",
      "Öğeyi bir kaba koy, süsü kaba ver.",
    ],
  ],
  gercek: [
    "Bildirim sayısının üstündeki kırmızı nokta çoğu sitede bir sözde öğedir.",
  ],
  kavram: [
    {
      s: "Süs görünmüyor. Eksik olan ne?",
      k: ".baslik::before {\n  display: block;\n  height: 4px;\n  background: green;\n}",
      d: "content",
      y: {
        width: "Blok öğe genişliği kendisi doldurur.",
        color: "Zemin rengi için color gerekmez.",
        position: "Konum vermeden de görünebilir.",
      },
      n: "content olmadan sözde öğe oluşmaz.",
      i: "Boş metin bile olsa yazılması zorunlu özellik.",
    },
    {
      s: "“Zorunlu alan” yazısı nereye yazılmalı?",
      d: "HTML'de etiketin içine",
      y: {
        "::after içindeki content'e":
          "Her ekran okuyucu okumaz; metin seçilemez.",
        "CSS yorumuna": "Yorum ekranda görünmez.",
        "class adına": "Sınıf adı kullanıcıya gösterilmez.",
      },
      n: "Gerekli bilgi içeriktir; içerik HTML'ye yazılır.",
      i: "Bu bilgi süs mü, içerik mi?",
    },
    {
      s: "li:nth-child(3n + 1) hangi satırları seçer?",
      d: "1, 4, 7…",
      y: {
        "3, 6, 9…": "Bu, 3n yazımıdır.",
        "Yalnız 4": "n 0'dan başlar; 1 ve 7 de seçilir.",
        "2, 5, 8…": "Bu, 3n + 2 yazımıdır.",
      },
      n: "n = 0, 1, 2 için 3n + 1 = 1, 4, 7.",
      i: "n yerine 0 koy.",
    },
  ],
  olcu: [
    (r) => {
      const l = pick(r, [20, 24, 30, 40]);
      const h = int(r, 2, 12);
      return {
        s: "Paragraf tek satır. Kutusu kaç piksel yükseklikte olur?",
        html: "<p>Not</p>",
        css: `p {\n  line-height: ${l}px;\n}\np::before {\n  content: "";\n  display: block;\n  height: ${h}px;\n}`,
        a: "Yükseklik (piksel)",
        o: ["p", "h", l + h],
        n: `Sözde öğe blok olduğu için kendi satırını açar: ${h} + ${l} = ${l + h}.`,
        i: "Sözde öğe paragrafın içindedir; yüksekliğe katılır.",
        t: [[l, "content var ve öğe blok; yüksekliği eklenir."]],
      };
    },
    (r) => {
      const l = pick(r, [20, 24, 30, 40]);
      const h = int(r, 5, 15);
      return {
        s: "Paragraf tek satır. Kutusu kaç piksel yükseklikte olur?",
        html: "<p>Not</p>",
        css: `p {\n  position: relative;\n  line-height: ${l}px;\n}\np::after {\n  content: "";\n  position: absolute;\n  top: 0;\n  height: ${h}px;\n}`,
        a: "Yükseklik (piksel)",
        o: ["p", "h", l],
        n: `position: absolute öğeyi akıştan çıkarır; yalnız satır yüksekliği kalır: ${l}.`,
        i: "absolute öğe yer kaplar mı?",
        t: [[l + h, "absolute öğe akıştan çıkar; yüksekliğe katılmaz."]],
      };
    },
    (r) => {
      const n = int(r, 7, 12);
      const k = pick(r, [2, 3, 4]);
      return {
        s: `Listede ${n} satır var. li:nth-child(${k}n) kaç satırı boyar?`,
        html: `<ul>\n${Array.from({ length: n }, (_, i) => `  <li>${i + 1}</li>`).join("\n")}\n</ul>`,
        css: `li:nth-child(${k}n) {\n  background: #e4f0e2;\n}`,
        a: "Boyanan satır sayısı",
        o: [`li:nth-child(${k}n)`, "say", Math.floor(n / k)],
        n: `${k} ile bölünebilen sıralar seçilir: ${n} ÷ ${k} işleminin tam kısmı ${Math.floor(n / k)}.`,
        i: `${k}, ${2 * k}, ${3 * k}… diye say; ${n} sayısını geçme.`,
      };
    },
  ],
  bosluk: [
    {
      s: "Şerit görünsün.",
      alan: "css",
      yan: "<p>Duyuru</p>",
      k: 'p {\n  line-height: 20px;\n}\np::before {\n  ___: "";\n  display: block;\n  height: 5px;\n  background: #17531b;\n}',
      a: [["content"]],
      o: [["p", "h", 25]],
      n: "content olmadan sözde öğe oluşmaz; boş metin yeterlidir.",
      i: "“İçerik” sözcüğünün İngilizcesi.",
      t: [[0, ["text", "value"], "CSS'de böyle bir özellik yoktur."]],
    },
    {
      s: "Çizgi, paragrafın sonuna eklenen sözde öğe olsun.",
      alan: "css",
      yan: "<p>Oku</p>",
      k: 'p {\n  line-height: 20px;\n}\np___ {\n  content: "";\n  display: block;\n  height: 2px;\n  background: #1a5aa8;\n}',
      a: [["::after", ":after"]],
      o: [["p", "h", 22]],
      n: "::after öğenin içindeki son parçadır. Eski yazımı olan :after da çalışır.",
      i: "İki tane iki nokta ve “sonra” sözcüğünün İngilizcesi.",
      t: [[0, [" after", "after"], "Sözde öğenin başında :: bulunur."]],
    },
    {
      s: "Çift sıradaki satırlar boyansın.",
      alan: "css",
      yan: "<ul>\n  <li>Bir</li>\n  <li>İki</li>\n  <li>Üç</li>\n  <li>Dört</li>\n</ul>",
      k: "li:nth-child(___) {\n  color: rgb(23, 83, 27);\n}",
      a: [["even", "2n"]],
      o: [
        ["li:first-child", "color", "rgb(0, 0, 0)"],
        ["li:nth-of-type(2)", "color", "rgb(23, 83, 27)"],
        ["li:nth-of-type(3)", "color", "rgb(0, 0, 0)"],
        ["li:last-child", "color", "rgb(23, 83, 27)"],
      ],
      n: "even çift sıraları seçer; 2n ile aynıdır.",
      i: "“Çift” sözcüğünün İngilizcesi ya da n'li yazım.",
      t: [
        [0, ["odd"], "odd tek sıraları seçer: 1, 3, 5."],
        [0, ["2"], "Yalnız ikinci satırı seçer; dördüncüyü seçmez."],
      ],
    },
  ],
  kaynaklar: [
    css("Selectors/::before", "::before"),
    css("Selectors/:nth-child", ":nth-child()"),
  ],
});
