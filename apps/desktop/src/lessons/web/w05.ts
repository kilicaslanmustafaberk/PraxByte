/** W05 Yerleşim: flexbox, grid ve konumlandırma. */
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
import { GRID_ALANLARI, SOZDE_OGELER } from "./w05-ek.ts";

const kutular = (n: number, sinif = "k") =>
  Array.from(
    { length: n },
    (_, i) => `  <div class="${sinif}">${i + 1}</div>`,
  ).join("\n");

export const LESSONS = dersler(
  ders("w05-flexbox", {
    neden:
      "Öğeleri bir satıra dizmek, ortalamak ve aradaki boşluğu paylaştırmak eskiden hileler isterdi. Flexbox bunu birkaç satıra indirir.",
    nerede: "Üst menüler, düğme grupları, kart içindeki hizalama.",
    hedefler: [
      "Öğeleri satıra dizip aralarına boşluk koyar.",
      "Ana eksen ile çapraz eksende hizalama yapar.",
    ],
    on: ["w04-blok-ve-satirici"],
    sure: 40,
    zorluk: 3,
    giris: [
      sayfa(
        "Satıra dizmek",
        "Kapsayıcıya display: flex verince çocukları yan yana gelir. gap aralarındaki boşluktur. Kural kapsayıcıya yazılır, çocuklara değil.",
        {
          html: `<div class="satir">\n${kutular(3)}\n</div>`,
          css: ".satir {\n  display: flex;\n  gap: 10px;\n}\n.k {\n  width: 80px;\n  padding: 10px;\n  background: #dfe8f5;\n}",
          ac: "css",
        },
        [
          [".k:nth-child(2)", "x", 118],
          [".satir", "display", "flex"],
        ],
      ),
      sayfa(
        "Boşluğu paylaştırmak",
        [
          "justify-content öğeleri ana eksende (satırda yatay) dizer. Değeri değiştirip dene: flex-start, center, flex-end, space-between.",
          "align-items öğeleri çapraz eksende (satırda dikey) hizalar.",
        ],
        {
          html: `<div class="satir">\n${kutular(3)}\n</div>`,
          css: ".satir {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  height: 120px;\n  background: #eef1ee;\n}\n.k {\n  width: 80px;\n  height: 40px;\n  background: #9cc29a;\n}",
          ac: "css",
        },
        [
          [".k:nth-child(1)", "x", 8],
          [".k:nth-child(3)", "x", 512],
          [".k:nth-child(1)", "y", 48],
        ],
      ),
      sayfa(
        "Kalan yeri doldurmak",
        "flex: 1 verilen çocuk, kalan boşluğu alır. İki çocuğa da verilirse boşluk eşit bölünür. Arama kutusunun yanında sabit düğme böyle yapılır.",
        {
          html: '<div class="ara">\n  <input aria-label="Ara">\n  <button>Bul</button>\n</div>',
          css: ".ara {\n  display: flex;\n  gap: 8px;\n}\n.ara input {\n  flex: 1;\n}\n.ara button {\n  width: 100px;\n}",
          ac: "css",
        },
        [
          ["button", "g", 100],
          ["button", "x", 492],
        ],
      ),
    ],
    ayrinti: [
      sayfa(
        "Yön ve sarma",
        "flex-direction: column ana ekseni dikey yapar; o zaman justify-content dikey, align-items yatay çalışır. flex-wrap: wrap sığmayan öğeleri alt satıra geçirir.",
        {
          html: `<div class="sar">\n${kutular(5)}\n</div>`,
          css: ".sar {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 10px;\n}\n.k {\n  width: 200px;\n  height: 40px;\n  background: #fff3c4;\n}",
          ac: "css",
        },
        [
          [".k:nth-child(2)", "x", 218],
          [".k:nth-child(3)", "x", 8],
          [".k:nth-child(3)", "y", 58],
        ],
      ),
      bolum(
        "Hangi özellik nereye yazılır?",
        "Yerleşimin çoğu kapsayıcıdadır; çocuklar yalnız kendi payını söyler.",
        tablo(
          ["Özellik", "Yeri", "İşi"],
          ["display: flex", "Kapsayıcı", "Esnek yerleşimi açar"],
          ["flex-direction", "Kapsayıcı", "Ana ekseni seçer"],
          ["justify-content", "Kapsayıcı", "Ana eksende dizer"],
          ["align-items", "Kapsayıcı", "Çapraz eksende hizalar"],
          ["gap", "Kapsayıcı", "Öğelerin arasını açar"],
          ["flex", "Çocuk", "Boşluktan alacağı pay"],
          ["align-self", "Çocuk", "Yalnız kendi hizası"],
        ),
      ),
    ],
    terimler: [
      ["esnek kutu", "flexbox", "Öğeleri tek eksende dizen yerleşim."],
      [
        "ana eksen",
        "main axis",
        "Öğelerin dizildiği yön; row'da yatay, column'da dikey.",
      ],
      ["çapraz eksen", "cross axis", "Ana eksene dik olan yön."],
      ["esnek kapsayıcı", "flex container", "display: flex verilen üst öğe."],
    ],
    hatalar: [
      [
        "display: flex kuralını çocuklara yazmak.",
        "Dizilecek olan kapsayıcının çocuklarıdır.",
        "Kuralı üst öğeye taşı.",
      ],
      [
        "column yönünde justify-content ile yatay ortalamaya çalışmak.",
        "Ana eksen dikey oldu.",
        "Yatay için align-items kullan.",
      ],
    ],
    gercek: [
      "Bir site başlığında logonun solda, menünün sağda durması çoğunlukla justify-content: space-between satırıdır.",
    ],
    kavram: [
      {
        s: "Öğeleri hem yatay hem dikey ortalamak için kapsayıcıya ne yazılır?",
        d: "display: flex; justify-content: center; align-items: center;",
        y: {
          "text-align: center;": "Yalnız yazıyı yatayda ortalar.",
          "display: flex; justify-content: center;":
            "Yalnız ana eksende ortalar.",
          "margin: center;": "Böyle bir değer yoktur.",
        },
        n: "Bir özellik ana ekseni, öteki çapraz ekseni ortalar.",
        i: "İki eksen için iki özellik gerekir.",
      },
      {
        s: "flex-direction: column iken justify-content hangi yönde çalışır?",
        d: "Dikey",
        y: {
          Yatay: "Bu, row yönünde geçerlidir.",
          "Her iki yönde": "Her özellik tek eksende çalışır.",
          "Hiçbir yönde": "Kapsayıcının yüksekliği varsa dikeyde dizer.",
        },
        n: "justify-content her zaman ana eksendedir; ana eksen dikey oldu.",
        i: "Ana eksen hangi yöne döndü?",
      },
      {
        s: "Üç kutu alt alta duruyor. Yan yana gelmeleri için display: flex nereye yazılır?",
        d: "Kutuların üst öğesine",
        y: {
          "Her kutuya ayrı ayrı":
            "O zaman her kutunun içi esnek olur, kutular yine alt altadır.",
          "Yalnız ilk kutuya": "Yalnız ilk kutunun içini etkiler.",
          "html öğesine": "Kutular html'nin doğrudan çocuğu değildir.",
        },
        n: "display: flex, öğenin çocuklarını dizer.",
        i: "Dizilen kim, dizen kim?",
      },
    ],
    olcu: [
      (r) => {
        const w = pick(r, [60, 80, 100]);
        const g = pick(r, [10, 15, 20]);
        const n = int(r, 3, 4);
        return {
          s: `body'nin dış boşluğu 0. ${n}. kutu soldan kaç piksel uzaktadır?`,
          html: `<div class="satir">\n${kutular(n)}\n</div>`,
          css: `body {\n  margin: 0;\n}\n.satir {\n  display: flex;\n  gap: ${g}px;\n}\n.k {\n  width: ${w}px;\n}`,
          a: "Soldan uzaklık (piksel)",
          o: [".k:last-child", "x", (n - 1) * (w + g)],
          n: `Önünde ${n - 1} kutu ve ${n - 1} boşluk var: ${n - 1} × (${w} + ${g}) = ${(n - 1) * (w + g)}.`,
          i: "Önündeki kutuları ve boşlukları say.",
          t: [
            [(n - 1) * w, "Aralardaki boşlukları unuttun."],
            [n * (w + g), "Kutunun kendisini de saydın; sol kenarı soruluyor."],
          ],
        };
      },
      (r) => {
        const s = pick(r, [100, 120, 200]);
        const g = pick(r, [0, 20]);
        return {
          s: "Kapsayıcı 600 piksel. flex: 1 verilen orta sütun kaç piksel genişlikte olur?",
          html: '<div class="satir">\n  <div class="yan">Sol</div>\n  <div class="orta">Orta</div>\n  <div class="yan">Sağ</div>\n</div>',
          css: `body {\n  margin: 0;\n}\n.satir {\n  display: flex;\n  gap: ${g}px;\n}\n.yan {\n  width: ${s}px;\n}\n.orta {\n  flex: 1;\n}`,
          a: "Genişlik (piksel)",
          o: [".orta", "g", 600 - 2 * s - 2 * g],
          n: `600 − 2 × ${s} − 2 × ${g} = ${600 - 2 * s - 2 * g}. Kalan yerin tamamını orta sütun alır.`,
          i: "İki yan sütunu ve aralıkları çıkar.",
          t: [
            [600 - s, "İki yan sütun var."],
            [200, "Boşluk üçe bölünmez; yalnız ortadaki esniyor."],
          ],
        };
      },
      (r) => {
        const H = pick(r, [100, 160, 200]);
        const h = pick(r, [20, 40, 60]);
        return {
          s: "body'nin dış boşluğu 0. Kutunun üst kenarı üstten kaç piksel uzaktadır?",
          html: `<div class="satir">\n${kutular(1)}\n</div>`,
          css: `body {\n  margin: 0;\n}\n.satir {\n  display: flex;\n  align-items: center;\n  height: ${H}px;\n}\n.k {\n  height: ${h}px;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: [".k", "y", (H - h) / 2],
          n: `Dikeyde ${H} − ${h} = ${H - h} piksel boş; yarısı üstte: ${(H - h) / 2}.`,
          i: "Boş yüksekliği ikiye böl.",
          t: [
            [0, "align-items: center dikeyde ortalar."],
            [H - h, "Boşluk üst ve alta bölünür."],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "İlk kutu en solda, son kutu en sağda olsun.",
        alan: "css",
        yan: `<div class="satir">\n${kutular(2)}\n</div>`,
        k: "body {\n  margin: 0;\n}\n.satir {\n  display: flex;\n  justify-content: ___;\n}\n.k {\n  width: 100px;\n}",
        a: [["space-between"]],
        o: [
          [".k:first-child", "x", 0],
          [".k:last-child", "x", 500],
        ],
        n: "space-between boşluğu öğelerin arasına koyar; uçlar kenara yapışır.",
        i: "“Aradaki boşluk” sözünün İngilizcesi.",
        t: [
          [
            0,
            ["space-around", "space-evenly"],
            "Bu değerler uçlarda da boşluk bırakır.",
          ],
          [0, ["center"], "center hepsini ortada toplar."],
        ],
      },
      {
        s: "Kutuları dikeyde ortala.",
        alan: "css",
        yan: `<div class="satir">\n${kutular(1)}\n</div>`,
        k: "body {\n  margin: 0;\n}\n.satir {\n  display: flex;\n  height: 100px;\n  ___: center;\n}\n.k {\n  height: 40px;\n}",
        a: [["align-items"]],
        o: [[".k", "y", 30]],
        n: "Satır yönünde dikey eksen çapraz eksendir.",
        i: "Çapraz ekseni hizalayan özellik.",
        t: [[0, ["justify-content"], "Bu, satırda yatay yönde çalışır."]],
      },
      {
        s: "Arama alanı kalan bütün yeri kaplasın.",
        alan: "css",
        yan: '<div class="ara"><input aria-label="Ara"><button>Bul</button></div>',
        k: "body {\n  margin: 0;\n}\n.ara {\n  display: flex;\n}\ninput {\n  box-sizing: border-box;\n  ___: 1;\n}\nbutton {\n  width: 100px;\n}",
        a: [["flex", "flex-grow"]],
        o: [["input", "g", 500]],
        n: "flex: 1, boş yerden pay almasını söyler.",
        i: "Yerleşimin adının kısası.",
        t: [[0, ["width"], "width: 1 birimsiz olduğu için geçersizdir."]],
      },
    ],
    kaynaklar: [
      ogren("CSS_layout/Flexbox", "Flexbox"),
      css("Properties/justify-content", "justify-content"),
    ],
  }),
  ders("w05-grid", {
    neden:
      "Kart listesi ya da sayfa iskeleti hem satır hem sütun ister. Grid ikisini aynı anda kurar.",
    nerede: "Ürün listeleri, fotoğraf galerileri, kontrol panelleri.",
    hedefler: [
      "fr birimiyle sütun kurar.",
      "Bir öğeyi birden çok sütuna yayar.",
    ],
    on: ["w05-flexbox"],
    sure: 40,
    zorluk: 3,
    giris: [
      sayfa(
        "Sütunları tanımlamak",
        "grid-template-columns sütunların genişliğini sırayla yazar. fr, kalan yerden bir pay demektir: 1fr 2fr, ikinci sütunu iki kat geniş yapar.",
        {
          html: `<div class="izgara">\n${kutular(4)}\n</div>`,
          css: "body {\n  margin: 0;\n}\n.izgara {\n  display: grid;\n  grid-template-columns: 1fr 2fr;\n  gap: 12px;\n}\n.k {\n  padding: 10px;\n  background: #dfe8f5;\n}",
          ac: "css",
        },
        [
          [".k:nth-child(1)", "g", 196],
          [".k:nth-child(2)", "g", 392],
        ],
      ),
      sayfa(
        "Yinelenen sütunlar",
        "repeat(3, 1fr), 1fr 1fr 1fr ile aynıdır. Öğeler satırı doldurunca kendiliğinden alt satıra geçer.",
        {
          html: `<div class="izgara">\n${kutular(6)}\n</div>`,
          css: "body {\n  margin: 0;\n}\n.izgara {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 15px;\n}\n.k {\n  height: 40px;\n  background: #9cc29a;\n}",
          ac: "css",
        },
        [
          [".k:nth-child(2)", "x", 205],
          [".k:nth-child(4)", "y", 55],
        ],
      ),
      sayfa(
        "Birden çok sütuna yaymak",
        "grid-column: span 2 öğeyi iki sütuna yayar. 1 / -1 ise ilk çizgiden son çizgiye kadar, yani bütün satır demektir.",
        {
          html: `<div class="izgara">\n  <div class="k genis">Başlık</div>\n${kutular(3)}\n</div>`,
          css: "body {\n  margin: 0;\n}\n.izgara {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 15px;\n}\n.k {\n  padding: 8px;\n  background: #fff3c4;\n}\n.genis {\n  grid-column: 1 / -1;\n}",
          ac: "css",
        },
        [[".genis", "g", 600]],
      ),
    ],
    ayrinti: [
      sayfa(
        "Ekrana göre sütun sayısı",
        "repeat(auto-fit, minmax(160px, 1fr)) tarayıcıya “sütunlar en az 160 piksel olsun, sığdığı kadar koy” der. Önizlemeyi telefon ve masaüstü genişliğine alıp sütun sayısına bak.",
        {
          html: `<div class="izgara">\n${kutular(6)}\n</div>`,
          css: "body {\n  margin: 0;\n}\n.izgara {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));\n}\n.k {\n  height: 60px;\n  border: 1px solid #767f76;\n  box-sizing: border-box;\n}",
          ac: "css",
          genis: true,
        },
        [
          [".k:nth-child(1)", "g", 200, 600],
          [".k:nth-child(3)", "y", 60, 375],
        ],
      ),
      bolum(
        "Flex mi, grid mi?",
        "Tek satır ya da tek sütun diziyorsan flex; satır ve sütunları birlikte hizalıyorsan grid. İkisi birlikte de kullanılır: sayfa iskeleti grid, kartın içi flex olabilir.",
      ),
    ],
    terimler: [
      [
        "ızgara yerleşimi",
        "CSS grid",
        "Öğeleri satır ve sütunlara yerleştiren düzen.",
      ],
      ["pay birimi", "fr unit", "Izgarada kalan boşluktan bir pay."],
      [
        "ızgara çizgisi",
        "grid line",
        "Sütun ve satırları ayıran, 1'den başlayarak numaralanan çizgi.",
      ],
      ["ızgara aralığı", "gap", "Satır ve sütunların arasındaki boşluk."],
    ],
    hatalar: [
      [
        "Yüzdeyle sütun yazıp gap eklemek.",
        "Yüzdeler toplamı %100 olunca aralıklar taşar.",
        "fr kullan; aralıklar önce düşülür.",
      ],
      [
        "grid-column: 3 yazıp üç sütun kaplamasını beklemek.",
        "Bu, 3. çizgiden başla demektir.",
        "Kaplamak için span 3 yaz.",
      ],
    ],
    gercek: [
      "Fotoğraf galerileri tek satırlık auto-fit kuralıyla telefonda iki, geniş ekranda altı sütun olur.",
    ],
    kavram: [
      {
        s: "Üç eşit sütunu hangisi kurar?",
        d: "grid-template-columns: repeat(3, 1fr);",
        y: {
          "grid-columns: 3;": "Böyle bir özellik yoktur.",
          "grid-template-columns: 3fr;": "Tek sütun olur.",
          "grid-template-rows: repeat(3, 1fr);": "Bu satırları tanımlar.",
        },
        n: "repeat(3, 1fr) üç eşit pay yazar.",
        i: "Sütun şablonunu yazan özelliği bul.",
      },
      {
        s: "Yalnız bir satırlık düğme grubunu dizmek için en yalın yol hangisidir?",
        d: "Flexbox",
        y: {
          "Üç satırlı grid": "Tek yön var; ızgara gerekmez.",
          Tablo: "Tablo veri içindir.",
          "position: absolute": "Her düğmenin yerini elle hesaplaman gerekir.",
        },
        n: "Tek eksen için flexbox yeterlidir.",
        i: "Kaç yönde hizalama var?",
      },
      {
        s: "grid-column: span 2 ne yapar?",
        d: "Öğeyi iki sütuna yayar",
        y: {
          "Öğeyi 2. sütuna koyar": "Bunun için grid-column: 2 yazılır.",
          "İki sütunlu ızgara kurar":
            "Izgarayı kapsayıcıdaki grid-template-columns kurar.",
          "Öğeyi iki satıra yayar": "Satır için grid-row kullanılır.",
        },
        n: "span kaplanan sütun sayısını söyler.",
        i: "span “kaplamak” demektir.",
      },
    ],
    olcu: [
      (r) => {
        const [a, b] = pick(r, [
          [1, 2],
          [1, 3],
          [2, 3],
          [1, 4],
        ]) as [number, number];
        return {
          s: "Izgara 600 piksel, aralık yok. İkinci sütun kaç piksel olur?",
          html: `<div class="g">\n${kutular(2)}\n</div>`,
          css: `body {\n  margin: 0;\n}\n.g {\n  display: grid;\n  grid-template-columns: ${a}fr ${b}fr;\n}`,
          a: "Genişlik (piksel)",
          o: [".k:last-child", "g", (600 * b) / (a + b)],
          n: `Toplam ${a + b} pay var, bir pay ${600 / (a + b)} piksel. ${b} pay = ${(600 * b) / (a + b)}.`,
          i: "Önce bir payın kaç piksel olduğunu bul.",
          t: [
            [300, "Paylar eşit değil."],
            [(600 * a) / (a + b), "Bu ilk sütun."],
          ],
        };
      },
      (r) => {
        const n = pick(r, [3, 4, 5]);
        const k = pick(r, [2, 3]);
        const m = n * k - 1;
        const h = pick(r, [30, 40]);
        return {
          s: `body'nin dış boşluğu 0. ${m} kutu ${n} sütuna diziliyor. Son kutu üstten kaç piksel uzaktadır?`,
          html: `<div class="g">\n${kutular(m)}\n</div>`,
          css: `body {\n  margin: 0;\n}\n.g {\n  display: grid;\n  grid-template-columns: repeat(${n}, 1fr);\n  gap: 10px;\n}\n.k {\n  height: ${h}px;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: [".k:last-child", "y", (k - 1) * (h + 10)],
          n: `Son kutu ${k}. satırda. Üstünde ${k - 1} satır ve ${k - 1} aralık var: ${(k - 1) * (h + 10)}.`,
          i: "Son kutunun hangi satıra düştüğünü bul.",
          t: [
            [(k - 1) * h, "Satırların arasındaki 10 piksel aralığı da ekle."],
            [k * (h + 10), "Kutunun kendi satırını saydın."],
          ],
        };
      },
      (r) => {
        const g = pick(r, [0, 30]);
        const s = 2;
        const p = (600 - 2 * g) / 3;
        return {
          s: "Üç eşit sütunlu, 600 piksellik ızgarada iki sütuna yayılan kutu kaç piksel genişliktedir?",
          html: '<div class="g">\n  <div class="k genis">A</div>\n  <div class="k">B</div>\n</div>',
          css: `body {\n  margin: 0;\n}\n.g {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: ${g}px;\n}\n.genis {\n  grid-column: span 2;\n}`,
          a: "Genişlik (piksel)",
          o: [".genis", "g", s * p + g],
          n: `Bir sütun (600 − 2 × ${g}) ÷ 3 = ${p}. İki sütun ve aralarındaki boşluk: ${2 * p} + ${g} = ${2 * p + g}.`,
          i: "Yayılan kutu aradaki boşluğu da kaplar.",
          t: [
            [p, "Bu tek sütun."],
            ...(g
              ? ([[2 * p, "İki sütunun arasındaki boşluğu da ekle."]] as [
                  number,
                  string,
                ][])
              : []),
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Dört eşit sütun kur.",
        alan: "css",
        yan: `<div class="g">\n${kutular(4)}\n</div>`,
        k: "body {\n  margin: 0;\n}\n.g {\n  display: grid;\n  grid-template-columns: ___;\n}",
        a: [["repeat(4, 1fr)", "1fr 1fr 1fr 1fr"]],
        o: [[".k", "g", 150]],
        n: "repeat ilk değeri kadar, ikinci değeri yineler.",
        i: "Yinele: kaç kez, hangi genişlik?",
        t: [
          [0, ["4fr"], "Bu tek sütundur."],
          [0, ["4"], "Sayı tek başına sütun genişliği değildir."],
        ],
      },
      {
        s: "Başlık bütün sütunları kaplasın.",
        alan: "css",
        yan: `<div class="g">\n  <h2>Başlık</h2>\n${kutular(2)}\n</div>`,
        k: "body {\n  margin: 0;\n}\n.g {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n}\nh2 {\n  ___: 1 / -1;\n}",
        a: [["grid-column"]],
        o: [["h2", "g", 600]],
        n: "1 ilk, -1 son ızgara çizgisidir.",
        i: "Izgaradaki sütun yerini veren özellik.",
        t: [[0, ["grid-row"], "Bu satır yönünde yayar."]],
      },
      {
        s: "Kapsayıcıyı ızgaraya çevir.",
        alan: "css",
        yan: `<div class="g">\n${kutular(2)}\n</div>`,
        k: "body {\n  margin: 0;\n}\n.g {\n  ___: ___;\n  grid-template-columns: 200px 1fr;\n}",
        a: [["display"], ["grid"]],
        o: [[".k:last-child", "g", 400]],
        n: "Izgara, display değeriyle açılır.",
        i: "Flexbox'ı açan özelliğin aynısı.",
        t: [[1, ["flex"], "flex sütun şablonunu dikkate almaz."]],
      },
    ],
    kaynaklar: [
      ogren("CSS_layout/Grids", "Izgara yerleşimi"),
      css("Properties/grid-template-columns", "grid-template-columns"),
    ],
  }),
  ders("w05-konumlandirma", {
    neden:
      "Bildirim rozeti, yapışık başlık ve açılan pencere sayfanın olağan akışına uymaz. position bu öğeleri istediğin yere koyar.",
    nerede: "Sepet rozeti, sabit üst menü, resim üstündeki yazı.",
    hedefler: [
      "relative, absolute, fixed ve sticky değerlerini ayırır.",
      "Öğeyi istenen üst öğeye göre konumlandırır.",
    ],
    on: ["w05-grid"],
    sure: 30,
    zorluk: 3,
    giris: [
      sayfa(
        "absolute neye göre?",
        "position: absolute öğeyi akıştan çıkarır. top, right, bottom, left değerleri, position verilmiş en yakın üst öğeye göre ölçülür. Bu yüzden üst öğeye position: relative yazılır.",
        {
          html: '<div class="kart">\n  Sepet\n  <span class="rozet">3</span>\n</div>',
          css: ".kart {\n  position: relative;\n  width: 160px;\n  height: 80px;\n  background: #dfe8f5;\n}\n.rozet {\n  position: absolute;\n  top: 10px;\n  right: 10px;\n  width: 20px;\n  background: #a3180f;\n  color: white;\n  text-align: center;\n}",
          ac: "css",
        },
        [
          [".rozet", "x", 138],
          [".rozet", "y", 18],
        ],
      ),
      sayfa(
        "relative: yerinden kaydırmak",
        "position: relative öğeyi olması gereken yerden kaydırır; eski yeri boş kalır ve komşuları kıpırdamaz.",
        {
          html: '<div class="k">1</div>\n<div class="k kay">2</div>\n<div class="k">3</div>',
          css: "body {\n  margin: 0;\n}\n.k {\n  width: 80px;\n  height: 40px;\n  background: #9cc29a;\n}\n.kay {\n  position: relative;\n  left: 50px;\n  background: #fff3c4;\n}",
          ac: "css",
        },
        [
          [".kay", "x", 50],
          [".k:last-child", "y", 80],
        ],
      ),
      sayfa(
        "sticky: kaydırınca yapışan başlık",
        "position: sticky öğe önce olağan yerindedir; kaydırınca top değerine gelince orada kalır. Önizlemede sayfayı kaydır.",
        {
          html: `<h2>Liste</h2>\n<ul>\n${Array.from({ length: 14 }, (_, i) => `  <li>Satır ${i + 1}</li>`).join("\n")}\n</ul>`,
          css: "h2 {\n  position: sticky;\n  top: 0;\n  margin: 0;\n  background: white;\n}\nli {\n  padding: 8px;\n}",
          ac: "css",
        },
        [["h2", "position", "sticky"]],
      ),
    ],
    ayrinti: [
      bolum(
        "Dört değerin farkı",
        "Hazır değer static'tir: öğe akıştadır ve top, left gibi değerler etkisizdir.",
        tablo(
          ["Değer", "Akışta mı?", "Neye göre?"],
          ["relative", "Evet, yeri korunur", "Kendi olağan yerine"],
          ["absolute", "Hayır", "position verilmiş en yakın üst öğeye"],
          ["fixed", "Hayır", "Pencereye; kaydırınca yerinde durur"],
          ["sticky", "Evet", "Kaydırılan alana; eşiğe gelince yapışır"],
        ),
      ),
      sayfa(
        "Üst üste binenler: z-index",
        "Üst üste gelen konumlandırılmış öğelerden z-index değeri büyük olan önde görünür. Değer yazılmazsa HTML'de sonra gelen öndedir.",
        {
          html: '<div class="alan">\n  <div class="bir">Bir</div>\n  <div class="iki">İki</div>\n</div>',
          css: ".alan {\n  position: relative;\n  height: 100px;\n}\n.bir,\n.iki {\n  position: absolute;\n  width: 100px;\n  height: 60px;\n}\n.bir {\n  z-index: 2;\n  background: #9cc29a;\n}\n.iki {\n  top: 20px;\n  left: 40px;\n  background: #dfe8f5;\n}",
          ac: "css",
        },
        [[".bir", "z-index", "2"]],
      ),
    ],
    terimler: [
      [
        "olağan akış",
        "normal flow",
        "Öğelerin konum verilmeden dizildiği sıra.",
      ],
      [
        "mutlak konum",
        "absolute positioning",
        "Öğeyi akıştan çıkarıp üst öğeye göre yerleştirmek.",
      ],
      [
        "yapışkan konum",
        "sticky positioning",
        "Kaydırınca belirli yerde kalan öğe.",
      ],
      [
        "katman sırası",
        "z-index",
        "Üst üste binen öğelerde hangisinin önde olduğunu söyleyen sayı.",
      ],
    ],
    hatalar: [
      [
        "Üst öğeye position: relative yazmayı unutmak.",
        "Rozet kartın değil, sayfanın köşesine gider.",
        "Ölçünün başlayacağı üst öğeye relative ver.",
      ],
      [
        "Bütün sayfayı absolute ile dizmek.",
        "Metin uzayınca ya da ekran daralınca öğeler üst üste biner.",
        "Yerleşimi flex ya da grid ile kur; absolute'u küçük eklere sakla.",
      ],
    ],
    gercek: [
      "Kaydırınca üstte kalan site menüleri position: sticky ile yapılır.",
    ],
    kavram: [
      {
        s: "Rozet kartın değil sayfanın köşesine gitti. Neden?",
        d: "Karta position verilmemiş",
        y: {
          "Rozetin z-index değeri yok":
            "z-index yalnız ön arka sırasını belirler.",
          "Rozet span olduğu için": "absolute her öğede çalışır.",
          "top yerine margin yazılmalı": "Sorun ölçünün neye göre yapıldığı.",
        },
        n: "absolute, position verilmiş en yakın üst öğeyi arar; yoksa sayfayı kullanır.",
        i: "Ölçü hangi üst öğeden başlıyor?",
      },
      {
        s: "Kaydırınca pencerede hep aynı yerde duran “yukarı çık” düğmesi için hangisi?",
        d: "position: fixed",
        y: {
          "position: relative": "Sayfayla birlikte kayar.",
          "position: static": "Hazır değer; konum verilemez.",
          "display: flex": "Çocukları dizer, pencereye sabitlemez.",
        },
        n: "fixed pencereye göre yerleşir.",
        i: "Pencereye göre ölçülen değer hangisiydi?",
      },
      {
        s: "position: relative ile sağa kaydırılan öğenin eski yerine ne olur?",
        d: "Boş kalır, komşular kıpırdamaz",
        y: {
          "Sonraki öğe oraya geçer": "Bu, akıştan çıkan absolute'ta olur.",
          "Öğe iki yerde görünür": "Öğe yalnız yeni yerindedir.",
          "Sayfa kısalır": "Yer korunduğu için sayfa kısalmaz.",
        },
        n: "relative öğe akışta kalır; yalnız görüntüsü kayar.",
        i: "relative akıştan çıkarıyor mu?",
      },
    ],
    olcu: [
      (r) => {
        const w = pick(r, [200, 300, 400]);
        const s = pick(r, [10, 15, 20]);
        const k = pick(r, [30, 40]);
        return {
          s: "body'nin dış boşluğu 0. Rozetin sol kenarı soldan kaç piksel uzaktadır?",
          html: '<div class="kart"><span class="r">1</span></div>',
          css: `body {\n  margin: 0;\n}\n.kart {\n  position: relative;\n  width: ${w}px;\n  height: 100px;\n}\n.r {\n  position: absolute;\n  right: ${s}px;\n  width: ${k}px;\n}`,
          a: "Soldan uzaklık (piksel)",
          o: [".r", "x", w - s - k],
          n: `Kartın sağ kenarı ${w}. ${s} içeride ve ${k} genişlikte: ${w} − ${s} − ${k} = ${w - s - k}.`,
          i: "Sağdan başla, sola doğru çıkar.",
          t: [
            [w - s, "Bu rozetin sağ kenarı."],
            [
              600 - s - k,
              "Ölçü sayfaya değil, karta göre; kartta position: relative var.",
            ],
          ],
        };
      },
      (r) => {
        const h = pick(r, [40, 50, 60]);
        const t = pick(r, [15, 25]);
        return {
          s: "body'nin dış boşluğu 0. Üçüncü kutunun üst kenarı kaç piksel aşağıdadır?",
          html: `${kutular(1).trim()}\n<div class="k kay">2</div>\n<div class="k" id="uc">3</div>`,
          css: `body {\n  margin: 0;\n}\n.k {\n  height: ${h}px;\n}\n.kay {\n  position: relative;\n  top: ${t}px;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: ["#uc", "y", 2 * h],
          n: `relative komşuları itmez; üçüncü kutu 2 × ${h} = ${2 * h} pikselde kalır.`,
          i: "İkinci kutunun kayması üçüncüyü iter mi?",
          t: [[2 * h + t, "relative yalnız kendi görüntüsünü kaydırır."]],
        };
      },
      (r) => {
        const h = pick(r, [40, 50, 70]);
        return {
          s: "İkinci kutu absolute oldu. body'nin dış boşluğu 0. Üçüncü kutu üstten kaç piksel uzaktadır?",
          html: `${kutular(1).trim()}\n<div class="k cik">2</div>\n<div class="k" id="uc">3</div>`,
          css: `body {\n  margin: 0;\n}\n.k {\n  height: ${h}px;\n}\n.cik {\n  position: absolute;\n  top: 0;\n  right: 0;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: ["#uc", "y", h],
          n: `absolute öğe akıştan çıkar ve yer kaplamaz; üstte yalnız ilk kutu kalır: ${h}.`,
          i: "Akıştan çıkan öğe yer kaplar mı?",
          t: [[2 * h, "absolute öğenin akışta yeri kalmaz."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Rozet kartın köşesine göre yerleşsin, kart da akıştaki yerinde kalsın.",
        alan: "css",
        yan: '<div class="kart"><span class="r">1</span></div>\n<div class="alt">Açıklama</div>',
        k: ".kart {\n  position: ___;\n  width: 200px;\n  height: 80px;\n}\n.r {\n  position: absolute;\n  top: 0;\n  left: 0;\n}",
        a: [["relative"]],
        o: [
          [".r", "x", 8],
          [".r", "y", 8],
          [".alt", "y", 88],
        ],
        n: "relative, kartı yerinden oynatmadan ölçünün başlangıcı yapar.",
        i: "Kart akışta kalmalı.",
        t: [
          [0, ["static"], "static hazır değerdir; ölçü başlangıcı olmaz."],
          [
            0,
            ["absolute"],
            "Kart da akıştan çıkar; altındaki içerik üstüne gelir.",
          ],
        ],
      },
      {
        s: "Başlık kaydırınca üstte yapışık kalsın.",
        alan: "css",
        yan: "<h2>Başlık</h2>\n<p>Metin</p>",
        k: "h2 {\n  position: ___;\n  top: 0;\n}",
        a: [["sticky"]],
        o: [["h2", "position", "sticky"]],
        n: "sticky, eşiğe gelince orada kalır.",
        i: "“Yapışkan” sözcüğünün İngilizcesi.",
        t: [
          [
            0,
            ["fixed"],
            "fixed baştan akıştan çıkar; altındaki metin başlığın arkasında kalır.",
          ],
        ],
      },
      {
        s: "Kapatma düğmesini kutunun sağ üst köşesine, 5 piksel içeri koy.",
        alan: "css",
        yan: '<div class="p"><button>×</button></div>',
        k: "body {\n  margin: 0;\n}\n.p {\n  position: relative;\n  width: 300px;\n  height: 100px;\n}\nbutton {\n  position: absolute;\n  ___: 5px;\n  ___: 5px;\n  width: 25px;\n}",
        a: [["top"], ["right"]],
        o: [
          ["button", "y", 5],
          ["button", "x", 270],
        ],
        n: "top üstten, right sağdan uzaklıktır.",
        i: "Önce üst, sonra sağ.",
        t: [[1, ["left"], "left sol kenardan ölçer."]],
      },
    ],
    kaynaklar: [
      ogren("CSS_layout/Positioning", "Konumlandırma"),
      css("Properties/position", "position"),
    ],
  }),
  GRID_ALANLARI,
  SOZDE_OGELER,
);
