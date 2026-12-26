/** W06 ek dersleri: hesaplanan ölçüler ve resim oranları. */
import { bolum, css, ders, int, ogren, pick, sayfa, tablo } from "./ortak.ts";

export const HESAPLANAN_OLCULER = ders("w06-hesaplanan-olculer", {
  neden:
    "Her genişlik için ayrı ekran sorgusu yazmak yerine, ölçüyü tarayıcıya hesaplatırsın.",
  nerede: "Ekranla büyüyen başlıklarda, sabit menünün yanındaki içerikte.",
  hedefler: [
    "calc ile farklı birimleri birlikte kullanır.",
    "clamp ile alt ve üst sınırı olan bir ölçü yazar.",
  ],
  on: ["w06-duyarli-tasarim"],
  sure: 30,
  zorluk: 3,
  giris: [
    sayfa(
      "calc: birimleri karıştır",
      "calc yüzde ile pikseli aynı işlemde kullanır. Burada içerik, 200 piksellik menüden kalan yeri alır. Artı ve eksi işaretinin iki yanında boşluk zorunludur.",
      {
        html: '<div class="icerik">Menüden kalan yer</div>',
        css: "body {\n  margin: 0;\n}\n.icerik {\n  width: calc(100% - 200px);\n  background: #e4f0e2;\n}",
        ac: "css",
        genis: true,
      },
      [
        [".icerik", "g", 400, 600],
        [".icerik", "g", 1080, 1280],
      ],
    ),
    sayfa(
      "vw: ekranın yüzdesi",
      "1vw, sayfa genişliğinin yüzde biridir. Tek başına kullanılan 4vw, telefonda 15 piksele iner ve okunmaz; geniş ekranda ise aşırı büyür. Bir sınır gerekir.",
      {
        html: "<h1>Konser gecesi</h1>",
        css: "h1 {\n  font-size: 4vw;\n}",
        ac: "css",
        genis: true,
      },
      [
        ["h1", "font-size", "15px", 375],
        ["h1", "font-size", "51.2px", 1280],
      ],
    ),
    sayfa(
      "clamp: en az, istenen, en çok",
      "clamp(24px, 4vw, 40px) üç değer alır: 24'ten küçük olma, mümkünse 4vw ol, 40'ı geçme. Önizlemenin genişliğini değiştirip başlığı izle.",
      {
        html: "<h1>Konser gecesi</h1>",
        css: "h1 {\n  font-size: clamp(24px, 4vw, 40px);\n}",
        ac: "css",
        genis: true,
      },
      [
        ["h1", "font-size", "24px", 375],
        ["h1", "font-size", "32px", 800],
        ["h1", "font-size", "40px", 1280],
      ],
    ),
  ],
  ayrinti: [
    bolum(
      "min ve max",
      "min verilenlerin küçüğünü, max büyüğünü seçer. Adı ters gelebilir: min(100%, 600px) “en çok 600” demektir, çünkü 600'ü geçen değer hiç seçilmez.",
      tablo(
        ["Yazım", "Anlamı", "Eş yazım"],
        [
          "min(100%, 600px)",
          "En çok 600 piksel",
          "width: 100% ve max-width: 600px",
        ],
        [
          "max(20vw, 180px)",
          "En az 180 piksel",
          "width: 20vw ve min-width: 180px",
        ],
      ),
    ),
    bolum(
      "Yazı boyutunda rem kullan",
      "Kullanıcı tarayıcıda yazıyı büyütmüş olabilir. clamp(1.5rem, 1rem + 2vw, 2.5rem) bu seçime uyar; yalnız vw ile yazılan boyut uymaz.",
    ),
  ],
  terimler: [
    [
      "görünüm alanı",
      "viewport",
      "Sayfanın tarayıcıda görünen bölümü; vw ve vh onun yüzdesidir.",
    ],
  ],
  hatalar: [
    [
      "calc(100%-200px) yazmak.",
      "Eksi işaretinin yanında boşluk yoksa değer geçersiz olur.",
      "calc(100% - 200px) yaz.",
    ],
    [
      "Yazı boyutunu yalnız vw ile vermek.",
      "Telefonda okunmaz; kullanıcının büyütme isteğine de uymaz.",
      "clamp ile alt sınır koy.",
    ],
  ],
  gercek: [
    "Haber sitelerinde başlıklar çoğu zaman clamp ile yazılır; ara genişlikler için ayrı kural gerekmez.",
  ],
  kavram: [
    {
      s: "Hangi yazım geçerlidir?",
      d: "calc(100% - 40px)",
      y: {
        "calc(100%-40px)": "Eksi işaretinin iki yanında boşluk olmalı.",
        "calc(100% - 40)": "40'ın birimi yok.",
        "100% - 40px": "İşlem calc içinde yazılır.",
      },
      n: "calc içinde + ve − işaretlerinin iki yanında boşluk bulunur; uzunlukların birimi olur.",
      i: "Boşluklara ve birimlere bak.",
    },
    {
      s: "Kutu en çok 500 piksel olsun, dar ekranda daralsın. Hangisi?",
      d: "width: min(100%, 500px)",
      y: {
        "width: max(100%, 500px)":
          "Büyük olanı seçer; dar ekranda 500'de kalıp taşar.",
        "width: calc(100% + 500px)": "Kabından 500 piksel geniş olur.",
        "width: 500px": "Dar ekranda taşar.",
      },
      n: "min küçük olanı seçer; 500'ü geçen değer seçilmez.",
      i: "Sonucun 500'ü geçmemesi için hangisini seçmeli: küçüğü mü, büyüğü mü?",
    },
    {
      s: "clamp içindeki ortadaki değer nedir?",
      k: "font-size: clamp(18px, 3vw, 32px);",
      d: "Sınırlar izin verdikçe kullanılan ölçü",
      y: {
        "En küçük boyut": "En küçük boyut ilk değerdir.",
        "En büyük boyut": "En büyük boyut son değerdir.",
        "İki sınırın ortalaması": "Ortalama alınmaz; 3vw hesaplanır.",
      },
      n: "3vw hesaplanır; 18'den küçükse 18, 32'den büyükse 32 kullanılır.",
      i: "Sıra: en az, istenen, en çok.",
    },
  ],
  olcu: [
    (r) => {
      const c = int(r, 4, 28) * 10;
      return {
        s: "Kap 600 piksel genişlikte. Kutu kaç piksel genişlikte olur?",
        html: '<div class="k">İçerik</div>',
        css: `body {\n  margin: 0;\n}\n.k {\n  width: calc(100% - ${c}px);\n}`,
        a: "Genişlik (piksel)",
        o: [".k", "g", 600 - c],
        n: `%100 burada 600 pikseldir: 600 − ${c} = ${600 - c}.`,
        i: "Önce %100'ün kaç piksel olduğunu yaz.",
        t: [[600, "calc içindeki çıkarmayı da yap."]],
      };
    },
    (r) => {
      const w = pick(r, [320, 400, 600, 700, 1000, 1280]);
      const g = Math.min(Math.max(w / 2, 200), 400);
      return {
        s: `Sayfa ${w} piksel genişlikte. Kutu kaç piksel genişlikte olur?`,
        html: '<div class="k">İçerik</div>',
        css: "body {\n  margin: 0;\n}\n.k {\n  width: clamp(200px, 50%, 400px);\n}",
        a: "Genişlik (piksel)",
        o: [".k", "g", g, w],
        n: `Yarısı ${w / 2} piksel. ${w / 2 < 200 ? "200'den küçük; alt sınır kullanılır." : w / 2 > 400 ? "400'den büyük; üst sınır kullanılır." : "200 ile 400 arasında; olduğu gibi kullanılır."}`,
        i: "Önce %50'yi hesapla, sonra iki sınırla karşılaştır.",
        t: [[w / 2, "Sonucu 200 ve 400 sınırlarıyla karşılaştır."]],
      };
    },
    (r) => {
      const w = pick(r, [320, 400, 600, 800, 1000]);
      const m = pick(r, [450, 500, 700]);
      return {
        s: `Sayfa ${w} piksel genişlikte. Kutu kaç piksel genişlikte olur?`,
        html: '<div class="k">İçerik</div>',
        css: `body {\n  margin: 0;\n}\n.k {\n  width: min(100%, ${m}px);\n}`,
        a: "Genişlik (piksel)",
        o: [".k", "g", Math.min(w, m), w],
        n: `%100 = ${w}. ${w} ile ${m} değerlerinin küçüğü ${Math.min(w, m)}.`,
        i: "min küçük olanı seçer.",
        t: [[Math.max(w, m), "Bu, max'ın sonucudur."]],
      };
    },
  ],
  bosluk: [
    {
      s: "İçerik, 150 piksellik menüden kalan yeri alsın.",
      alan: "css",
      yan: '<div class="i">İçerik</div>',
      k: "body {\n  margin: 0;\n}\n.i {\n  width: ___(100% - 150px);\n}",
      a: [["calc"]],
      o: [
        [".i", "g", 450, 600],
        [".i", "g", 225, 375],
      ],
      n: "calc, farklı birimlerle işlem yapar.",
      i: "“Hesapla” anlamına gelen calculate sözcüğünün kısaltması.",
      t: [
        [
          0,
          ["min", "max"],
          "min ve max seçim yapar; burada çıkarma gerekiyor.",
        ],
      ],
    },
    {
      s: "Başlık 20 pikselden küçük, 36 pikselden büyük olmasın.",
      alan: "css",
      yan: "<h1>Başlık</h1>",
      k: "h1 {\n  font-size: ___(20px, 4vw, 36px);\n}",
      a: [["clamp"]],
      o: [
        ["h1", "font-size", "20px", 375],
        ["h1", "font-size", "36px", 1280],
      ],
      n: "clamp(en az, istenen, en çok) ölçüyü iki sınır arasında tutar.",
      i: "“Sıkıştırmak” anlamına gelir; beş harflidir.",
      t: [
        [0, ["calc", "min", "max"], "Hem alt hem üst sınırı bir arada vermez."],
      ],
    },
    {
      s: "Kutu en çok 480 piksel olsun, dar ekranda daralsın.",
      alan: "css",
      yan: '<div class="k">Kutu</div>',
      k: "body {\n  margin: 0;\n}\n.k {\n  width: ___(100%, 480px);\n}",
      a: [["min"]],
      o: [
        [".k", "g", 375, 375],
        [".k", "g", 480, 1280],
      ],
      n: "min küçük olanı seçer; bu da üst sınır demektir.",
      i: "İki değerden küçüğünü seçen işlev.",
      t: [[0, ["max"], "max büyüğünü seçer; dar ekranda 480'de kalıp taşar."]],
    },
  ],
  kaynaklar: [
    css("Values/calc", "calc()"),
    css("Values/clamp", "clamp()"),
    ogren("Styling_basics/Values_and_units", "Değerler ve birimler"),
  ],
});

export const RESIM_ORANI = ders("w06-resim-orani", {
  neden:
    "Kullanıcının yüklediği resimler farklı boydadır. Kartların aynı hizada durması için kutunun oranını sen belirlersin.",
  nerede: "Ürün listelerinde, profil resimlerinde, video kapaklarında.",
  hedefler: [
    "aspect-ratio ile kutunun oranını sabitler.",
    "object-fit ile resmi oranını bozmadan kutuya yerleştirir.",
  ],
  on: ["w06-hesaplanan-olculer"],
  sure: 25,
  zorluk: 3,
  giris: [
    sayfa(
      "aspect-ratio: oranı sabitle",
      "aspect-ratio: 3 / 2, “her 3 birim genişliğe 2 birim yükseklik” demektir. Genişlik değişince yükseklik kendiliğinden hesaplanır.",
      {
        html: '<div class="kapak">Kapak</div>',
        css: ".kapak {\n  width: 300px;\n  aspect-ratio: 3 / 2;\n  background: #cfe3f7;\n}",
        ac: "css",
      },
      [[".kapak", "h", 200]],
    ),
    sayfa(
      "object-fit: cover",
      "Resim, kutunun oranına uymuyorsa oranı bozulur. object-fit: cover kutuyu doldurur, oranı korur ve taşan kenarı keser. Bu satırı silip farkı gör.",
      {
        html: '<img src="deniz.svg" alt="Denizde yelkenli">',
        css: "img {\n  width: 180px;\n  height: 180px;\n  object-fit: cover;\n  border-radius: 50%;\n}",
        ac: "css",
      },
      [
        ["img", "g", 180],
        ["img", "h", 180],
        ["img", "object-fit", "cover"],
      ],
    ),
    sayfa(
      "Eşit boylu kartlar",
      "İkisi birlikte kullanılınca, resimler kaç piksel olursa olsun kartlar aynı hizada durur.",
      {
        html: '<div class="liste">\n  <img src="deniz.svg" alt="Deniz">\n  <img src="dag.svg" alt="Dağ">\n  <img src="kahve.svg" alt="Kahve">\n</div>',
        css: "body {\n  margin: 0;\n}\n.liste {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n}\nimg {\n  width: 100%;\n  aspect-ratio: 1;\n  object-fit: cover;\n}",
        ac: "css",
        genis: true,
      },
      [
        ["img:first-child", "h", 200],
        ["img:last-child", "h", 200],
        ["img:last-child", "h", 125, 375],
      ],
    ),
  ],
  ayrinti: [
    bolum(
      "cover mı, contain mi?",
      "Kesilmesi sorun olmayan fotoğrafta cover, tamamı görünmesi gereken resimde contain seç.",
      tablo(
        ["Değer", "Kutu dolar mı?", "Resim kesilir mi?", "Nerede?"],
        [
          "fill (hazır değer)",
          "Evet",
          "Hayır, ama oranı bozuk görünür",
          "Kullanılması önerilmez",
        ],
        ["cover", "Evet", "Taşan kenar kesilir", "Profil resmi, kapak"],
        ["contain", "Boşluk kalabilir", "Hayır", "Logo, ürün fotoğrafı"],
      ),
    ),
    bolum(
      "Yerini önceden ayır",
      "Resim geç inerse altındaki metin aşağı kayar; okuyan yerini kaybeder. HTML'de width ve height ya da CSS'de aspect-ratio yazılırsa tarayıcı yeri baştan ayırır.",
    ),
  ],
  terimler: [
    [
      "en-boy oranı",
      "aspect ratio",
      "Genişliğin yüksekliğe oranı; 16 / 9 gibi yazılır.",
    ],
  ],
  hatalar: [
    [
      "Hem width hem height verip aspect-ratio beklemek.",
      "İki boyut da belliyse oran kullanılmaz.",
      "Boyutlardan birini auto bırak.",
    ],
    ["Logoda cover kullanmak.", "Logonun kenarı kesilir.", "contain kullan."],
  ],
  gercek: [
    "Video sitelerinde kapak kutusu 16 / 9 oranındadır; kapak inmeden yeri hazırdır.",
  ],
  kavram: [
    {
      s: "Firma logosu kare kutuda görünecek, hiçbir yeri kesilmeyecek. Hangisi?",
      d: "object-fit: contain",
      y: {
        "object-fit: cover": "Taşan kenarı keser.",
        "object-fit: fill": "Logoyu oranını bozarak gösterir.",
        "overflow: hidden": "Taşanı gizler; resmi sığdırmaz.",
      },
      n: "contain resmin tamamını kutuya sığdırır; yanlarda boşluk kalabilir.",
      i: "“İçinde tutmak” anlamına gelen değer.",
    },
    {
      s: "Kutu neden 16 / 9 oranında değil?",
      k: ".v {\n  width: 320px;\n  height: 320px;\n  aspect-ratio: 16 / 9;\n}",
      d: "Genişlik de yükseklik de verilmiş",
      y: {
        "Oran 16:9 diye yazılmalı": "Doğru yazım eğik çizgiyledir.",
        "aspect-ratio yalnız resimde çalışır": "Her kutuda çalışır.",
        "Genişlik 16'nın katı değil":
          "320, 16'nın 20 katıdır; zaten koşul da değildir.",
      },
      n: "İki boyut da sabitse hesaplanacak bir şey kalmaz; oran yok sayılır.",
      i: "Tarayıcının hesaplayacağı boyut kaldı mı?",
    },
    {
      s: "Resim inene kadar metnin yerinde durması için ne yazılır?",
      d: "Resme width ve height",
      y: {
        "Resme alt metni": "alt gereklidir ama yer ayırmaz.",
        "Metne position: fixed": "Metin sayfayla birlikte kaymaz olur.",
        "Resme display: none": "Resim hiç görünmez.",
      },
      n: "Boyutlar belliyse tarayıcı oranı bilir ve yeri resim inmeden ayırır.",
      i: "Tarayıcının önceden bilmesi gereken ne?",
    },
  ],
  olcu: [
    (r) => {
      const [a, b] = pick(r, [
        [3, 2],
        [4, 3],
        [16, 9],
        [2, 1],
      ] as [number, number][]);
      const k = int(r, 10, 20) * (a === 16 ? 1 : a === 2 ? 10 : 6);
      return {
        s: "Kutu kaç piksel yükseklikte olur?",
        html: '<div class="k">Kapak</div>',
        css: `.k {\n  width: ${a * k}px;\n  aspect-ratio: ${a} / ${b};\n}`,
        a: "Yükseklik (piksel)",
        o: [".k", "h", b * k],
        n: `${a * k} ÷ ${a} = ${k}; ${k} × ${b} = ${b * k}.`,
        i: "Genişliği oranın ilk sayısına böl, ikinciyle çarp.",
        t: [[a * k, "Bu, 1 / 1 oranında olurdu."]],
      };
    },
    (r) => {
      const n = pick(r, [2, 3, 4, 5]);
      return {
        s: "Kap 600 piksel genişlikte. Her kart kaç piksel yükseklikte olur?",
        html: `<div class="l">\n${'  <div class="k"></div>\n'.repeat(n)}</div>`,
        css: `body {\n  margin: 0;\n}\n.l {\n  display: grid;\n  grid-template-columns: repeat(${n}, 1fr);\n}\n.k {\n  aspect-ratio: 1;\n}`,
        a: "Yükseklik (piksel)",
        o: [".k", "h", 600 / n],
        n: `Her sütun 600 ÷ ${n} = ${600 / n} piksel. Oran 1 olduğu için yükseklik de aynıdır.`,
        i: "aspect-ratio: 1 kare demektir.",
        t: [[600, "Kap 600 piksel; kart onun bir sütunudur."]],
      };
    },
    (r) => {
      const h = int(r, 6, 20) * 10;
      const b = pick(r, [2, 3, 4]);
      return {
        s: "Kutu kaç piksel yükseklikte olur?",
        html: '<div class="k">Kapak</div>',
        css: `.k {\n  width: 240px;\n  height: ${h}px;\n  aspect-ratio: ${b} / 1;\n}`,
        a: "Yükseklik (piksel)",
        o: [".k", "h", h],
        n: `Genişlik de yükseklik de verilmiş; aspect-ratio kullanılmaz ve ${h} geçerli olur.`,
        i: "Hesaplanması gereken bir boyut kaldı mı?",
        t: [[240 / b, "Yükseklik elle verilmiş; oran yok sayılır."]],
      };
    },
  ],
  bosluk: [
    {
      s: "Video kutusu, genişliği ne olursa olsun 16 / 9 oranında kalsın.",
      alan: "css",
      yan: '<div class="v">Video</div>',
      k: ".v {\n  width: 320px;\n  ___: 16 / 9;\n}",
      a: [["aspect-ratio"]],
      o: [[".v", "h", 180]],
      n: "320 ÷ 16 × 9 = 180. Oranı aspect-ratio verir.",
      i: "“En-boy oranı” teriminin İngilizcesi, araya tire konur.",
      t: [
        [0, ["ratio", "object-fit"], "Kutunun oranını aspect-ratio belirler."],
      ],
    },
    {
      s: "Profil resmi kareyi doldursun, oranı bozuk görünmesin; kenarları kesilebilir.",
      alan: "css",
      yan: '<img src="deniz.svg" alt="Deniz">',
      k: "img {\n  width: 120px;\n  height: 120px;\n  object-fit: ___;\n}",
      a: [["cover"]],
      o: [["img", "object-fit", "cover"]],
      n: "cover oranı koruyarak kutuyu doldurur, taşanı keser.",
      i: "“Kaplamak” anlamına gelir.",
      t: [
        [0, ["contain"], "contain kesmez; kutuda boşluk bırakır."],
        [0, ["fill"], "fill resmi oranını bozarak gösterir."],
      ],
    },
    {
      s: "Logonun tamamı kutuda görünsün.",
      alan: "css",
      yan: '<img src="dag.svg" alt="Dağ">',
      k: "img {\n  width: 160px;\n  height: 160px;\n  ___: contain;\n}",
      a: [["object-fit"]],
      o: [["img", "object-fit", "contain"]],
      n: "Resmin kutuya nasıl sığacağını object-fit söyler.",
      i: "object ile başlar, “sığmak” sözcüğünün İngilizcesiyle biter.",
      t: [[0, ["overflow"], "overflow taşan içerik içindir; resmi sığdırmaz."]],
    },
  ],
  kaynaklar: [
    css("Properties/aspect-ratio", "aspect-ratio"),
    css("Properties/object-fit", "object-fit"),
  ],
});
