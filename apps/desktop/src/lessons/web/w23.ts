/** W23 Yerleşim ayrıntıları (0.9.6): flex hizalama ve paylaşım, grid sütun ve bölgeler, katmanlar. */
import {
  bc,
  bolum,
  css,
  ders,
  dersler,
  int,
  kv,
  ogren,
  ornek,
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("w23-flex-hizalama", {
    neden:
      "“Ortala”, “sağa yasla”, “aralarını eşit aç” isteklerinin hepsi iki eksenin karıştırılmasıyla uzar. Ekseni bilen kişi tek satırda çözer.",
    nerede: "Menü, araç çubuğu, kart içi, düğme içi.",
    hedefler: [
      "Ana ve çapraz ekseni yöne göre bulur.",
      "justify-content, align-items ve align-self'i doğru eksende kullanır.",
    ],
    on: ["w05-flexbox"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "İki eksen",
        "flex-direction: row iken ana eksen yatay, column iken dikeydir. justify-content ana eksende, align-items çapraz eksende çalışır. Yön değişince ikisinin işi yer değiştirir.",
        [
          '<div class="k"><b class="a">1</b><b>2</b></div>',
          ".k {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  width: 300px;\n  height: 100px;\n  background-color: rgb(238, 242, 238);\n}\nb {\n  width: 40px;\n  height: 40px;\n  background-color: rgb(246, 201, 69);\n}",
        ],
        [
          [".a", "x", 118],
          [".a", "y", 38],
        ],
      ),
      ornek(
        "Boşluğu dağıtmak",
        "space-between uçları kenara yaslar; space-around her öğenin iki yanına eşit pay verir; space-evenly bütün boşlukları eşitler.",
        [
          '<div class="k"><b class="a">1</b><b class="o">2</b><b class="c">3</b></div>',
          ".k {\n  display: flex;\n  justify-content: space-between;\n  width: 300px;\n}\nb {\n  width: 40px;\n}",
        ],
        [
          [".a", "x", 8],
          [".o", "x", 138],
          [".c", "x", 268],
        ],
      ),
      bolum(
        "Hangi özellik nereye?",
        "Kapsayıcıya yazılan ile öğeye yazılanı ayır.",
        tablo(
          ["Özellik", "Nereye yazılır?", "Eksen"],
          ["justify-content", "Kapsayıcı", "Ana"],
          ["align-items", "Kapsayıcı", "Çapraz, satır içinde"],
          [
            "align-content",
            "Kapsayıcı",
            "Çapraz, satırlar arasında (sarma varsa)",
          ],
          ["align-self", "Öğe", "Çapraz, yalnız o öğe"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Tek öğeyi uca itmek",
        "Ana eksende tek öğe için justify-self yoktur. margin-left: auto kalan boşluğun hepsini soluna alır ve öğeyi sağa iter. Menüdeki “Giriş” düğmesi böyle ayrılır.",
        [
          '<nav class="k"><a class="a" href="#">Ana sayfa</a><a class="g" href="#">Giriş</a></nav>',
          ".k {\n  display: flex;\n  width: 400px;\n}\na {\n  width: 80px;\n}\n.g {\n  margin-left: auto;\n}",
        ],
        [
          [".a", "x", 8],
          [".g", "x", 328],
        ],
      ),
      bolum(
        "stretch ve baseline",
        "align-items'ın ilk değeri stretch'tir: yüksekliği verilmeyen öğeler satır boyunca uzar, eşit yükseklikte kartlar bedava gelir. baseline ise farklı boyuttaki yazıları alt çizgilerinden hizalar.",
      ),
    ],
    terimler: [
      ["ana eksen", "main axis", "Öğelerin dizildiği yön."],
      ["çapraz eksen", "cross axis", "Ana eksene dik yön."],
      ["uzatma", "stretch", "Öğenin çapraz eksende satırı doldurması."],
    ],
    hatalar: [
      [
        "column yönünde yatay ortalama için justify-content yazmak.",
        "column'da ana eksen dikeydir.",
        "Yatay ortalama için align-items: center yaz.",
      ],
      [
        "Dikey ortalama yazıp kapsayıcıya yükseklik vermemek.",
        "Kutu içerik kadar yüksektir; ortalanacak boşluk yoktur.",
        "min-height ver.",
      ],
    ],
    gercek: [
      "Simge ve yazıyı düğmede aynı hizaya getiren kural display: inline-flex, align-items: center ve gap üçlüsüdür.",
    ],
    kavram: [
      kv(
        "flex-direction: column iken öğeleri yatayda ortalayan hangisi?",
        "align-items: center",
        {
          "justify-content: center": "Ana eksen dikeydir; dikey ortalar.",
          "text-align: center": "Yalnız yazıyı ortalar.",
          "align-content: center": "Satır sarma varsa satırları hizalar.",
        },
        "Yatay, artık çapraz eksendir.",
        "Ana eksen hangi yönde?",
      ),
      kv(
        "Menüdeki son düğme tek başına sağa gitsin. Hangisi?",
        "Düğmeye margin-left: auto",
        {
          "Kapsayıcıya justify-content: center": "Hepsini ortalar.",
          "Düğmeye text-align: right": "Düğmenin içindeki yazıyı hizalar.",
          "Düğmeye align-self: flex-end": "Dikey eksende hizalar.",
        },
        "auto dış boşluk kalan yeri yutar.",
        "Kalan boşluğu kim alabilir?",
      ),
      kv(
        "Kartlar neden kendiliğinden eşit yükseklikte olur?",
        "align-items'ın ilk değeri stretch olduğu için",
        {
          "Flex öğelerine aynı metni koyduğu için": "Metin değişmez.",
          "justify-content bunu yaptığı için": "O ana eksende çalışır.",
          "Tarayıcı height: 100% eklediği için": "Böyle bir ekleme yoktur.",
        },
        "Yüksekliği verilmemiş öğe çapraz eksende uzar.",
        "Çapraz eksenin hazır değeri ne?",
      ),
    ],
    olcu: [
      (r) => {
        const w = int(r, 20, 55) * 10;
        const g = int(r, 2, 9) * 10;
        return {
          s: "Ortalanan öğenin sol kenarı kaç piksel uzaktadır? (body'nin 8 piksel dış boşluğu var.)",
          html: '<div class="k"><b>1</b></div>',
          css: `.k {\n  display: flex;\n  justify-content: center;\n  width: ${w}px;\n}\nb {\n  width: ${g}px;\n}`,
          a: "Soldan uzaklık (piksel)",
          o: ["b", "x", 8 + (w - g) / 2],
          n: `Kalan ${w - g} piksel ikiye bölünür: 8 + ${(w - g) / 2} = ${8 + (w - g) / 2}.`,
          i: "Kalan boşluğun yarısı solda durur.",
          t: [[(w - g) / 2, "body'nin 8 pikselini ekle."]],
        };
      },
      (r) => {
        const h = int(r, 6, 20) * 10;
        const e = int(r, 1, 5) * 10;
        return {
          s: "Öğenin üst kenarı kaç piksel aşağıdadır? (body'nin 8 piksel dış boşluğu var.)",
          html: '<div class="k"><b>1</b></div>',
          css: `.k {\n  display: flex;\n  align-items: flex-end;\n  height: ${h}px;\n}\nb {\n  height: ${e}px;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: ["b", "y", 8 + h - e],
          n: `Alt kenara yaslanır: 8 + ${h} − ${e} = ${8 + h - e}.`,
          i: "flex-end çapraz eksenin sonudur.",
          t: [
            [8, "Bu flex-start olurdu."],
            [8 + (h - e) / 2, "Bu center olurdu."],
          ],
        };
      },
      (r) => {
        const n = pick(r, [3, 4, 5]);
        const g = int(r, 2, 6) * 10;
        const b = int(r, 1, 5) * 10;
        const w = n * g + (n - 1) * b;
        return {
          s: "space-between ile iki komşu öğe arasında kaç piksel boşluk kalır? İkinci öğenin sol kenarını bul. (body'nin 8 piksel dış boşluğu var.)",
          html: `<div class="k">${Array.from({ length: n }, (_, i) => `<b>${i + 1}</b>`).join("")}</div>`,
          css: `.k {\n  display: flex;\n  justify-content: space-between;\n  width: ${w}px;\n}\nb {\n  width: ${g}px;\n}`,
          a: "İkinci öğenin soldan uzaklığı (piksel)",
          o: ["b:nth-child(2)", "x", 8 + g + b],
          n: `Boşluk: (${w} − ${n} × ${g}) ÷ ${n - 1} = ${b}. İkinci öğe: 8 + ${g} + ${b} = ${8 + g + b}.`,
          i: "Kalan boşluğu ara sayısına böl.",
          t: [[b, "Bu yalnız aradaki boşluk; soldan uzaklığı bul."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Öğe dikeyde ortalansın (yön row).",
        '<div class="k"><b>1</b></div>',
        ".k {\n  display: flex;\n  height: 100px;\n  ___: center;\n}\nb {\n  height: 40px;\n}",
        [["align-items"]],
        [["b", "y", 38]],
        "row yönünde çapraz eksen dikeydir.",
        "“Öğeleri hizala”.",
        [[0, ["justify-content"], "Bu yatay (ana) eksende hizalar."]],
      ),
      bc(
        "Öğeler iki uca yaslansın.",
        '<div class="k"><b class="a">1</b><b class="z">2</b></div>',
        ".k {\n  display: flex;\n  width: 300px;\n  justify-content: ___;\n}\nb {\n  width: 50px;\n}",
        [["space-between"]],
        [[".z", "x", 258]],
        "space-between uçlara yaslar, boşluğu araya koyar.",
        "“Araya boşluk”.",
        [
          [
            0,
            ["space-around", "space-evenly"],
            "Bu değer uçlarda da boşluk bırakır.",
          ],
        ],
      ),
      bc(
        "Yalnız ikinci öğe alta yaslansın.",
        '<div class="k"><b>1</b><b class="z">2</b></div>',
        ".k {\n  display: flex;\n  align-items: flex-start;\n  height: 100px;\n}\nb {\n  height: 30px;\n}\n.z {\n  ___: flex-end;\n}",
        [["align-self"]],
        [
          [".z", "y", 78],
          ["b", "y", 8],
        ],
        "align-self tek öğenin çapraz hizasını değiştirir.",
        "“Kendini hizala”.",
        [[0, ["align-items"], "Bu kapsayıcıya yazılır."]],
      ),
    ],
    kaynaklar: [
      ogren("CSS_layout/Flexbox", "Flexbox"),
      css("Properties/align-items", "align-items"),
    ],
  }),
  ders("w23-flex-paylasim", {
    neden:
      "Öğelerin neden beklediğin genişlikte olmadığını flex-basis, grow ve shrink açıklar. Bu üçlü bilinmeden yazılan genişlikler tahmindir.",
    nerede: "Arama kutusu ve düğmesi, kenar çubuklu sayfa, kart dizisi.",
    hedefler: [
      "Kalan boşluğun paylaşımını hesaplar.",
      "Sarma ve en küçük genişlik sorununu çözer.",
    ],
    on: ["w23-flex-hizalama"],
    sure: 35,
    zorluk: 3,
    giris: [
      ornek(
        "Boşluğu paylaşmak: flex-grow",
        "Önce herkesin temel genişliği (flex-basis, yoksa width) toplanır. Kalan boşluk, flex-grow sayıları oranında bölünür. Grow 0 olan pay almaz.",
        [
          '<div class="k"><b class="a">1</b><b class="c">2</b></div>',
          ".k {\n  display: flex;\n  width: 400px;\n}\n.a {\n  flex-basis: 100px;\n  flex-grow: 1;\n}\n.c {\n  flex-basis: 100px;\n  flex-grow: 3;\n}",
        ],
        [
          [".a", "g", 150],
          [".c", "g", 250],
        ],
      ),
      ornek(
        "Kısa yazım: flex",
        "flex: 1, “temel genişlik 0, boşluğu eşit paylaş” demektir; içeriği farklı kutular bile eşit olur. flex: auto içeriğin genişliğinden başlar. flex: none ise büyümez ve küçülmez.",
        [
          '<div class="k"><b class="a">Kısa</b><b class="c">Daha uzun bir yazı</b></div>\n<div class="ara"><input aria-label="Ara"><button>Bul</button></div>',
          ".k {\n  display: flex;\n  width: 400px;\n}\n.k b {\n  flex: 1;\n}\n.ara {\n  display: flex;\n  width: 400px;\n}\n.ara input {\n  flex: 1;\n}\n.ara button {\n  box-sizing: border-box;\n  flex: none;\n  width: 80px;\n}",
        ],
        [
          [".a", "g", 200],
          [".c", "g", 200],
          [".ara input", "g", 320],
        ],
      ),
      ornek(
        "Sarma",
        "flex-wrap: wrap sığmayanı alt satıra indirir. Temel genişlik ve grow birlikte verilirse kartlar ekrana göre kendiliğinden sütun sayısı değiştirir.",
        [
          '<div class="k"><b>1</b><b>2</b><b class="u">3</b></div>',
          ".k {\n  display: flex;\n  flex-wrap: wrap;\n  width: 500px;\n}\nb {\n  flex: 1 0 200px;\n  height: 40px;\n}",
        ],
        [
          ["b", "g", 250],
          [".u", "g", 500],
          [".u", "y", 48],
        ],
      ),
    ],
    ayrinti: [
      ornek(
        "Küçülme ve min-width: 0",
        "Sığmayınca öğeler flex-shrink oranında küçülür, ama içeriğinin en küçük genişliğinin altına inmez. Uzun metinli öğe bu yüzden taşar. min-width: 0 bu sınırı kaldırır.",
        [
          '<div class="k"><p class="m">cok-uzun-bir-dosya-adi-burada-duruyor-ve-bitmiyor.pdf</p><button>Sil</button></div>',
          ".k {\n  display: flex;\n  width: 260px;\n}\n.m {\n  flex: 1;\n  min-width: 0;\n  margin: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\nbutton {\n  box-sizing: border-box;\n  flex: none;\n  width: 60px;\n}",
        ],
        [[".m", "g", 200]],
      ),
      bolum(
        "order kullanırken",
        "order görünen sırayı değiştirir ama klavye ve ekran okuyucu HTML sırasını izler. Sıranın anlamı varsa HTML'yi değiştir.",
      ),
    ],
    terimler: [
      ["temel genişlik", "flex-basis", "Paylaşım başlamadan önceki genişlik."],
      ["büyüme payı", "flex-grow", "Kalan boşluktan alınan oran."],
      ["küçülme payı", "flex-shrink", "Sığmayınca küçülme oranı."],
    ],
    hatalar: [
      [
        "flex-grow: 2 olan kutunun iki kat geniş olacağını sanmak.",
        "Oran yalnız kalan boşluğa uygulanır, toplam genişliğe değil.",
        "Eşit başlasınlar istiyorsan flex: 2 ve flex: 1 yaz (temel 0).",
      ],
      [
        "Uzun metin taşınca her yere overflow: hidden eklemek.",
        "Neden, öğenin içeriğinden küçülmemesidir.",
        "Öğeye min-width: 0 ver.",
      ],
    ],
    gercek: [
      "Sohbet uygulamalarında mesaj kutusu flex: 1, gönder düğmesi flex: none ile yazılır.",
    ],
    kavram: [
      kv(
        "İki kutuda flex: 1 var, içerikleri farklı uzunlukta. Genişlikleri nasıl olur?",
        "Eşit",
        {
          "Uzun metinli olan geniş":
            "Bu flex: auto olurdu; flex: 1'de temel 0'dır.",
          "İkisi de içerik kadar": "Boşluk paylaşılır.",
          "Biri görünmez": "İkisi de pay alır.",
        },
        "Temel genişlik 0 olunca bütün alan eşit bölünür.",
        "flex: 1'de temel genişlik kaç?",
      ),
      kv(
        "Düğme, yanındaki alan ne olursa olsun aynı genişlikte kalsın. Hangisi?",
        "flex: none",
        {
          "flex: 1": "Boşluktan pay alır.",
          "order: 1": "Yalnız sırayı değiştirir.",
          "flex-wrap: wrap": "Kapsayıcıya yazılır, satır kırar.",
        },
        "none büyümeyi ve küçülmeyi kapatır.",
        "Ne büyüsün ne küçülsün.",
      ),
      kv(
        "Uzun dosya adı flex öğesinden taşıyor. İlk deneme ne olmalı?",
        "min-width: 0",
        {
          "width: 1000px": "Daha da taşar.",
          "flex-grow: 9": "Büyüme değil, küçülme sorunu var.",
          "justify-content: center": "Hizalama taşmayı çözmez.",
        },
        "Flex öğesinin hazır min-width değeri auto'dur ve içeriği korur.",
        "Küçülmeyi ne engelliyor?",
      ),
    ],
    olcu: [
      (r) => {
        const b = int(r, 5, 12) * 10;
        const p = int(r, 1, 4);
        const q = int(r, 1, 4);
        const birim = int(r, 2, 6) * 10;
        const w = 2 * b + (p + q) * birim;
        return {
          s: "Birinci öğe kaç piksel genişliktedir?",
          html: '<div class="k"><b class="a">1</b><b class="c">2</b></div>',
          css: `.k {\n  display: flex;\n  width: ${w}px;\n}\n.a {\n  flex: ${p} 0 ${b}px;\n}\n.c {\n  flex: ${q} 0 ${b}px;\n}`,
          a: "Genişlik (piksel)",
          o: [".a", "g", b + p * birim],
          n: `Kalan: ${w} − ${2 * b} = ${(p + q) * birim}. Payı: ${p}/${p + q} → ${p * birim}. Toplam ${b} + ${p * birim} = ${b + p * birim}.`,
          i: "Önce temel genişlikleri çıkar, kalanı oranla böl.",
          t: [
            [
              (w * p) / (p + q),
              "Oran bütün genişliğe değil, kalan boşluğa uygulanır.",
            ],
          ],
        };
      },
      (r) => {
        const s = int(r, 8, 20) * 10;
        const w = int(r, 30, 58) * 10;
        const g = pick(r, [0, 10, 20]);
        return {
          s: "Ana bölüm kaç piksel genişliktedir?",
          html: '<div class="k"><aside>Yan</aside><main>Ana</main></div>',
          css: `.k {\n  display: flex;\n  gap: ${g}px;\n  width: ${w}px;\n}\naside {\n  flex: none;\n  width: ${s}px;\n}\nmain {\n  flex: 1;\n}`,
          a: "Genişlik (piksel)",
          o: ["main", "g", w - s - g],
          n: `${w} − ${s} − ${g} = ${w - s - g}.`,
          i: "Yan bölümü ve aradaki boşluğu çıkar.",
          t: [[w, "Yan bölüm de yer kaplar."]],
        };
      },
      (r) => {
        const n = int(r, 4, 8);
        const b = pick(r, [150, 200, 250]);
        const kac = Math.floor(600 / b);
        const satir = Math.ceil(n / kac);
        const h = int(r, 2, 5) * 10;
        return {
          s: "Kapsayıcı kaç piksel yüksektir? (Öğeler küçülmez, sığmayan alt satıra iner.)",
          html: `<div class="k">${Array.from({ length: n }, (_, i) => `<b>${i + 1}</b>`).join("")}</div>`,
          css: `.k {\n  display: flex;\n  flex-wrap: wrap;\n  width: 600px;\n}\nb {\n  flex: 0 0 ${b}px;\n  height: ${h}px;\n}`,
          a: "Yükseklik (piksel)",
          o: [".k", "h", satir * h],
          n: `Bir satıra ${kac} öğe sığar; ${n} öğe ${satir} satır eder: ${satir} × ${h} = ${satir * h}.`,
          i: "Bir satıra kaç öğe sığar?",
          t: [[h, "Öğeler tek satıra sığmıyor."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Giriş alanı kalan bütün boşluğu alsın.",
        '<div class="k"><i class="a">Alan</i><i class="d">Bul</i></div>',
        ".k {\n  display: flex;\n  width: 300px;\n}\n.a {\n  flex-___: 1;\n}\n.d {\n  flex: none;\n  width: 80px;\n}",
        [["grow"]],
        [[".a", "g", 220]],
        "flex-grow kalan boşluktan pay verir.",
        "“Büyümek” sözcüğünün İngilizcesi.",
        [[0, ["shrink"], "shrink sığmayınca küçülmeyi ayarlar."]],
      ),
      bc(
        "Sığmayan öğeler alt satıra insin.",
        '<div class="k"><b>1</b><b>2</b><b class="u">3</b></div>',
        ".k {\n  display: flex;\n  flex-___: wrap;\n  width: 250px;\n}\nb {\n  flex: none;\n  width: 100px;\n  height: 30px;\n}",
        [["wrap"]],
        [[".u", "y", 38]],
        "flex-wrap: wrap satır kırmaya izin verir.",
        "“Sarmak” sözcüğünün İngilizcesi.",
        [
          [
            0,
            ["flow"],
            "flex-flow hem yönü hem sarmayı kapsar; burada istenen özel ad wrap'tır.",
          ],
        ],
      ),
      bc(
        "Uzun metinli öğe içeriğinden küçük olabilsin.",
        '<div class="k"><i class="a">birbirinedolananupuzuntekbirsozcukvarburada</i><i class="d">X</i></div>',
        ".k {\n  display: flex;\n  width: 160px;\n}\n.a {\n  flex: 1;\n  overflow-wrap: normal;\n  min-width: ___;\n}\n.d {\n  flex: none;\n  width: 40px;\n}",
        [["0", "0px"]],
        [[".a", "g", 120]],
        "min-width: 0 içerik sınırını kaldırır.",
        "En küçük sayı.",
        [[0, ["auto"], "auto zaten hazır değerdir ve içeriği korur."]],
      ),
    ],
    kaynaklar: [
      css("Properties/flex", "flex"),
      ogren("CSS_layout/Flexbox", "Flexbox"),
    ],
  }),
  ders("w23-grid-sutunlari", {
    neden:
      "Kart sayısı ve ekran genişliği değişse de düzgün kalan bir ızgara, tek bir grid-template-columns satırıyla kurulabilir; medya sorgusu gerekmez.",
    nerede: "Ürün listesi, galeri, pano, form düzeni.",
    hedefler: [
      "fr, minmax, repeat ve auto-fit birlikte okur.",
      "Kendiliğinden açılan satırların yüksekliğini ayarlar.",
    ],
    on: ["w05-grid"],
    sure: 35,
    zorluk: 3,
    giris: [
      ornek(
        "Sabit, esnek ve içerik kadar",
        "Önce sabit sütunlar ve gap çıkarılır; kalan alan fr sayılarına göre bölünür. auto sütun içeriğine göre genişler.",
        [
          '<div class="k"><b class="a">1</b><b class="o">2</b><b class="c">3</b></div>',
          ".k {\n  display: grid;\n  grid-template-columns: 100px 1fr 2fr;\n  gap: 10px;\n  width: 420px;\n}",
        ],
        [
          [".a", "g", 100],
          [".o", "g", 100],
          [".c", "g", 200],
        ],
      ),
      ornek(
        "Ekrana göre sütun sayısı",
        "repeat(auto-fit, minmax(160px, 1fr)) şöyle okunur: her sütun en az 160 piksel olsun, sığdığı kadar sütun aç, artanı eşit paylaştır.",
        [
          '<div class="k"><b class="a">1</b><b>2</b><b>3</b><b class="d">4</b></div>',
          ".k {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));\n  gap: 20px;\n  width: 540px;\n}\nb {\n  height: 40px;\n}",
        ],
        [
          [".a", "g", 166.67],
          [".d", "y", 68],
        ],
      ),
      bolum(
        "auto-fit ve auto-fill",
        "Öğe sayısı satırı dolduruyorsa ikisi aynıdır. Az öğe varsa auto-fit boş sütunları kapatıp öğeleri genişletir; auto-fill boş sütunları bırakır, öğeler küçük kalır.",
      ),
    ],
    ayrinti: [
      ornek(
        "Kendiliğinden açılan satırlar",
        "Yazmadığın satırlar yine oluşur; yükseklikleri grid-auto-rows ile verilir. minmax(80px, auto) “en az 80, gerekirse uzun” demektir.",
        [
          '<div class="k"><b>1</b><b>2</b><b class="u">3</b></div>',
          ".k {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  grid-auto-rows: minmax(80px, auto);\n  width: 300px;\n}",
        ],
        [
          [".u", "y", 88],
          [".u", "h", 80],
        ],
      ),
      bolum(
        "Dar ekranda taşma",
        "minmax(300px, 1fr) 280 piksellik ekranda taşar. minmax(min(300px, 100%), 1fr) yazınca en küçük değer kapsayıcıyı geçmez. Uzun içerik 1fr sütunu zorlarsa minmax(0, 1fr) kullan.",
      ),
    ],
    terimler: [
      ["pay birimi", "fr", "Kalan alanın bölündüğü birim."],
      [
        "alt ve üst sınır",
        "minmax()",
        "Sütunun en küçük ve en büyük genişliği.",
      ],
      [
        "kendiliğinden satır",
        "implicit row",
        "Yazılmadığı hâlde öğeler için açılan satır.",
      ],
    ],
    hatalar: [
      [
        "Üç sütuna yüzde 33 verip gap eklemek.",
        "Yüzdeler toplamı ve boşluk kapsayıcıyı aşar.",
        "1fr kullan; boşluk önceden çıkarılır.",
      ],
      [
        "Her ekran genişliği için ayrı medya sorgusu yazmak.",
        "Kural sayısı artar, aradaki genişlikler unutulur.",
        "auto-fit ve minmax'ı dene.",
      ],
    ],
    gercek: [
      "Fotoğraf galerileri çoğunlukla tek bir auto-fit satırıyla çalışır; telefonda bir, geniş ekranda beş altı sütun açılır.",
    ],
    kavram: [
      kv(
        "minmax(200px, 1fr) ne söyler?",
        "En az 200 piksel, yer varsa eşit pay",
        {
          "Tam 200 piksel": "Üst sınır 1fr'dir; genişleyebilir.",
          "En çok 200 piksel": "200 alt sınırdır.",
          "200 sütun": "Sütun sayısını repeat verir.",
        },
        "İlk değer alt, ikinci değer üst sınırdır.",
        "min ve max sırayla.",
      ),
      kv(
        "1fr 1fr 1fr ve 20px gap var, kapsayıcı 640 piksel. Bir sütun kaç pikseldir?",
        "200",
        {
          "213,3": "Önce iki boşluğu çıkar.",
          193.3: "Üç değil, iki boşluk var.",
          180: "Boşluk sayısı sütun sayısından bir eksiktir.",
        },
        "(640 − 2 × 20) ÷ 3 = 200.",
        "Üç sütun arasında kaç boşluk var?",
      ),
      kv(
        "Geniş ekranda yalnız iki kart var ve bütün satırı doldursunlar. Hangisi?",
        "auto-fit",
        {
          "auto-fill": "Boş sütunları bırakır, kartlar küçük kalır.",
          "grid-auto-rows": "Satır yüksekliğini verir.",
          "repeat(2, 100px)": "Sabit; genişlemez.",
        },
        "auto-fit boş sütunları kapatır.",
        "“Sığdır” mı, “doldur” mu?",
      ),
    ],
    olcu: [
      (r) => {
        const s = int(r, 5, 15) * 10;
        const g = pick(r, [10, 20]);
        const birim = int(r, 4, 12) * 10;
        const w = s + 2 * g + 3 * birim;
        return {
          s: "Üçüncü sütun kaç piksel genişliktedir?",
          html: '<div class="k"><b>1</b><b>2</b><b>3</b></div>',
          css: `.k {\n  display: grid;\n  grid-template-columns: ${s}px 1fr 2fr;\n  gap: ${g}px;\n  width: ${w}px;\n}`,
          a: "Genişlik (piksel)",
          o: ["b:nth-child(3)", "g", 2 * birim],
          n: `Kalan: ${w} − ${s} − 2 × ${g} = ${3 * birim}. Üç payın ikisi: ${2 * birim}.`,
          i: "Sabit sütunu ve iki boşluğu çıkar, kalanı üçe böl.",
          t: [[birim, "Bu bir pay; sütun iki pay alıyor."]],
        };
      },
      (r) => {
        const m = pick(r, [100, 120, 150, 180]);
        const w = int(r, 30, 58) * 10;
        const kac = Math.floor(w / m);
        const n = kac + int(r, 1, 3);
        return {
          s: "İlk satıra kaç öğe sığar? Yanıtı bul: ızgaranın kaç satırı olursa olsun ilk satırdaki öğe sayısı.",
          html: `<div class="k">${Array.from({ length: n }, (_, i) => `<b${i < kac ? ' class="ilk"' : ""}></b>`).join("")}</div>`,
          css: `.k {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(${m}px, 1fr));\n  width: ${w}px;\n}`,
          a: "İlk satırdaki öğe",
          o: ["b.ilk", "say", kac],
          n: `${w} ÷ ${m} = ${(w / m).toFixed(1).replace(".", ",")}; tam olarak ${kac} sütun sığar.`,
          i: "Genişliği en küçük sütuna böl, tam kısmını al.",
          t: [[n, "Bu toplam öğe sayısı."]],
        };
      },
      (r) => {
        const h = int(r, 4, 10) * 10;
        const n = int(r, 3, 9);
        const g = pick(r, [0, 10]);
        const s = Math.ceil(n / 3);
        return {
          s: "Izgara kaç piksel yüksektir?",
          html: `<div class="k">${Array.from({ length: n }, (_, i) => `<b>${i + 1}</b>`).join("")}</div>`,
          css: `.k {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  grid-auto-rows: ${h}px;\n  gap: ${g}px;\n}`,
          a: "Yükseklik (piksel)",
          o: [".k", "h", s * h + (s - 1) * g],
          n: `${n} öğe üç sütunda ${s} satır eder: ${s} × ${h} + ${s - 1} × ${g} = ${s * h + (s - 1) * g}.`,
          i: "Önce satır sayısını bul.",
          t: [[n * h, "Bir satırda üç öğe var."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Dört eşit sütun aç.",
        '<div class="k"><b>1</b><b>2</b><b>3</b><b>4</b></div>',
        ".k {\n  display: grid;\n  width: 400px;\n  grid-template-columns: repeat(___, 1fr);\n}",
        [["4"]],
        [["b", "g", 100]],
        "repeat(sayı, genişlik) aynı sütunu yineler.",
        "Sütun sayısı.",
        [
          [
            0,
            ["auto-fit"],
            "auto-fit sabit bir en küçük genişlik ister; yalnız 1fr ile geçersizdir.",
          ],
        ],
      ),
      bc(
        "Sütun en az 150 piksel olsun, artan yer paylaşılsın.",
        '<div class="k"><b>1</b><b>2</b></div>',
        ".k {\n  display: grid;\n  width: 400px;\n  grid-template-columns: repeat(auto-fit, ___(150px, 1fr));\n}",
        [["minmax"]],
        [["b", "g", 200]],
        "minmax alt ve üst sınırı birlikte verir.",
        "İki kısa sözcüğün bitişiği: en küçük, en büyük.",
        [[0, ["clamp", "max"], "Sütun sınırı bu işlevle verilmez."]],
      ),
      bc(
        "Kendiliğinden açılan satırlar 50 piksel olsun.",
        '<div class="k"><b>1</b><b>2</b></div>',
        ".k {\n  display: grid;\n  grid-___-rows: 50px;\n}",
        [["auto"]],
        [[".k", "h", 100]],
        "grid-auto-rows yazılmayan satırların ölçüsüdür.",
        "“Kendiliğinden”.",
        [
          [
            0,
            ["template"],
            "template yalnız yazdığın ilk satırı ayarlar; ikincisi içerik kadar olur.",
          ],
        ],
      ),
    ],
    kaynaklar: [
      ogren("CSS_layout/Grids", "Izgara"),
      css("Values/minmax", "minmax()"),
    ],
  }),
  ders("w23-grid-yerlestirme", {
    neden:
      "Sayfanın üst bölümü, menüsü ve gövdesi ızgarada adlarıyla yerleştirilince yerleşimi CSS'den “okuyabilirsin”; telefonda sırayı değiştirmek tek satır olur.",
    nerede: "Sayfa iskeleti, pano, öne çıkan kart.",
    hedefler: [
      "Çizgi numarası ve span ile öğeyi yayar.",
      "grid-template-areas ile sayfa iskeleti kurar.",
    ],
    on: ["w23-grid-sutunlari"],
    sure: 35,
    zorluk: 3,
    giris: [
      ornek(
        "Çizgi numaraları",
        "Üç sütunun dört çizgisi vardır. grid-column: 1 / 3, birinci çizgiden üçüncüye uzanır, yani iki sütun kaplar. span 2 de “iki sütun” demektir. −1 son çizgidir.",
        [
          '<div class="k"><b class="a">Geniş</b><b class="o">2</b><b class="t">Tam satır</b></div>',
          ".k {\n  display: grid;\n  grid-template-columns: repeat(3, 100px);\n}\nb {\n  height: 40px;\n}\n.a {\n  grid-column: 1 / 3;\n}\n.t {\n  grid-column: 1 / -1;\n}",
        ],
        [
          [".a", "g", 200],
          [".o", "x", 208],
          [".t", "g", 300],
        ],
      ),
      ornek(
        "Adlandırılmış bölgeler",
        "Yerleşimi metinle çizersin: her tırnak bir satır, her sözcük bir sütundur. Bölge dikdörtgen olmalıdır; boş hücre nokta ile yazılır.",
        [
          '<div class="s">\n  <header>Üst</header>\n  <nav>Menü</nav>\n  <main>Gövde</main>\n  <footer>Alt</footer>\n</div>',
          ".s {\n  display: grid;\n  grid-template-columns: 120px 1fr;\n  grid-template-rows: 40px 100px 30px;\n  grid-template-areas:\n    'ust ust'\n    'menu govde'\n    'alt alt';\n  width: 420px;\n}\nheader {\n  grid-area: ust;\n}\nnav {\n  grid-area: menu;\n}\nmain {\n  grid-area: govde;\n}\nfooter {\n  grid-area: alt;\n}",
        ],
        [
          ["header", "g", 420],
          ["main", "x", 128],
          ["main", "g", 300],
          ["footer", "y", 148],
        ],
      ),
      bolum(
        "Hizalama",
        "justify-items hücre içinde yatay, align-items dikey hizadır; place-items ikisini birden yazar. Tek öğeyi tam ortaya koymanın en kısa yolu: display: grid; place-items: center;",
      ),
    ],
    ayrinti: [
      ornek(
        "Üst üste yerleştirmek",
        "Aynı hücreye iki öğe konursa üst üste gelir. Resmin üstüne yazı koymak için position gerekmez.",
        [
          '<div class="k"><img src="dag.svg" alt="Dağ"><p>Kamp yeri</p></div>',
          ".k {\n  display: grid;\n  width: 320px;\n}\n.k > * {\n  grid-area: 1 / 1;\n}\nimg {\n  width: 320px;\n  height: 200px;\n}\np {\n  align-self: end;\n  margin: 0;\n  height: 40px;\n  background-color: rgb(255 255 255 / 0.85);\n}",
        ],
        [
          ["p", "y", 168],
          ["img", "y", 8],
        ],
      ),
      bolum(
        "Flex mi, grid mi?",
        "Tek yönde dizilen ve boyutunu içeriğin belirlediği işlerde (menü, düğme grubu) flex; satır ve sütunun birlikte hizalandığı işlerde (sayfa iskeleti, kart ızgarası) grid kullan. İkisi iç içe çok iyi çalışır.",
      ),
    ],
    terimler: [
      [
        "ızgara çizgisi",
        "grid line",
        "Sütun ve satırların kenarındaki numaralı çizgi.",
      ],
      ["bölge", "grid area", "Adlandırılmış, dikdörtgen hücre grubu."],
      ["yayılma", "span", "Öğenin kapladığı sütun ya da satır sayısı."],
    ],
    hatalar: [
      [
        "grid-column: 1 / 3 ile üç sütun kaplandığını sanmak.",
        "Sayılar sütunu değil çizgiyi gösterir.",
        "Farkı al: 3 − 1 = 2 sütun.",
      ],
      [
        "Bölgeleri L biçiminde yazmak.",
        "Bölge dikdörtgen değilse bütün grid-template-areas geçersiz olur.",
        "Her adı dikdörtgen oluşturacak biçimde yinele.",
      ],
    ],
    gercek: [
      "Pano ekranlarında büyük grafik iki sütun iki satır kaplar; küçük kutular çevresine kendiliğinden yerleşir.",
    ],
    kavram: [
      kv(
        "Dört sütunlu ızgarada grid-column: 2 / 4 kaç sütun kaplar?",
        "2",
        {
          3: "Çizgiler sayılır; 4 − 2 = 2.",
          4: "Bitiş çizgisi sütun sayısı değildir.",
          1: "2'den 4'e iki aralık vardır.",
        },
        "2-3 ve 3-4 aralıkları.",
        "Bitişten başlangıcı çıkar.",
      ),
      kv(
        "Bölge adı öğeye hangi özellikle verilir?",
        "grid-area",
        {
          "grid-template-areas": "Bu kapsayıcıya yazılır ve düzeni çizer.",
          class: "Sınıf adı bölgeye bağlanmaz.",
          "grid-column-name": "Böyle bir özellik yoktur.",
        },
        "Kapsayıcı çizer, öğe grid-area ile yerini söyler.",
        "“Alan” tekil.",
      ),
      kv(
        "Tek kutuyu hem yatay hem dikey ortalayan en kısa yazım?",
        "display: grid; place-items: center;",
        {
          "text-align: center;": "Yalnız yazıyı, yatayda hizalar.",
          "margin: 0 auto;": "Yalnız yatayda ortalar.",
          "vertical-align: middle;": "Blok kutuda işlemez.",
        },
        "place-items iki ekseni birden ayarlar. Kapsayıcının yüksekliği olmalıdır.",
        "İki ekseni birden yazan özellik.",
      ),
    ],
    olcu: [
      (r) => {
        const s = int(r, 4, 5);
        const w = int(r, 5, 11) * 10;
        const a = int(r, 1, 2);
        const b = int(r, a + 1, s + 1);
        return {
          s: "Birinci öğe kaç piksel genişliktedir?",
          html: '<div class="k"><b class="a">1</b><b>2</b></div>',
          css: `.k {\n  display: grid;\n  grid-template-columns: repeat(${s}, ${w}px);\n}\n.a {\n  grid-column: ${a} / ${b};\n}`,
          a: "Genişlik (piksel)",
          o: [".a", "g", (b - a) * w],
          n: `${b} − ${a} = ${b - a} sütun: ${b - a} × ${w} = ${(b - a) * w}.`,
          i: "Çizgi numaralarının farkını al.",
          t: [[b * w, "Bitiş çizgisi sütun sayısı değildir."]],
        };
      },
      (r) => {
        const m = int(r, 8, 20) * 10;
        const u = int(r, 3, 8) * 10;
        return {
          s: "Gövdenin üst kenarı kaç piksel aşağıdadır? (body'nin 8 piksel dış boşluğu var.)",
          html: '<div class="s"><header>Üst</header><nav>Menü</nav><main>Gövde</main></div>',
          css: `.s {\n  display: grid;\n  grid-template-columns: ${m}px 1fr;\n  grid-template-rows: ${u}px 100px;\n  grid-template-areas:\n    'ust ust'\n    'menu govde';\n}\nheader {\n  grid-area: ust;\n}\nnav {\n  grid-area: menu;\n}\nmain {\n  grid-area: govde;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: ["main", "y", 8 + u],
          n: `Gövde ikinci satırda: 8 + ${u} = ${8 + u}.`,
          i: "Gövde hangi satırda yazılı?",
          t: [[8 + m, "Bu menü sütununun genişliği."]],
        };
      },
      (r) => {
        const w = int(r, 6, 12) * 10;
        const g = pick(r, [10, 20]);
        return {
          s: "span 2 olan öğe kaç piksel genişliktedir?",
          html: '<div class="k"><b class="a">1</b><b>2</b></div>',
          css: `.k {\n  display: grid;\n  grid-template-columns: repeat(3, ${w}px);\n  gap: ${g}px;\n}\n.a {\n  grid-column: span 2;\n}`,
          a: "Genişlik (piksel)",
          o: [".a", "g", 2 * w + g],
          n: `İki sütun ve aralarındaki boşluk: 2 × ${w} + ${g} = ${2 * w + g}.`,
          i: "Aradaki boşluk kime kalır?",
          t: [[2 * w, "Kapladığı iki sütunun arasındaki boşluk da öğenindir."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Öğe ilk çizgiden son çizgiye uzansın.",
        '<div class="k"><b class="a">1</b></div>',
        ".k {\n  display: grid;\n  grid-template-columns: repeat(4, 50px);\n}\n.a {\n  grid-column: 1 / ___;\n}",
        [["-1", "5"]],
        [[".a", "g", 200]],
        "−1 son çizgidir; dört sütunda son çizgi 5'tir.",
        "Sondan birinci çizgi.",
        [[0, ["4"], "4. çizgi, dördüncü sütunun başıdır."]],
      ),
      bc(
        "Alt bilgi iki sütunu da kaplasın.",
        '<div class="s"><nav>M</nav><main>G</main><footer>A</footer></div>',
        ".s {\n  display: grid;\n  width: 300px;\n  grid-template-columns: 100px 200px;\n  grid-template-areas:\n    'menu govde'\n    'alt ___';\n}\nnav {\n  grid-area: menu;\n}\nmain {\n  grid-area: govde;\n}\nfooter {\n  grid-area: alt;\n}",
        [["alt"]],
        [["footer", "g", 300]],
        "Ad yinelenince bölge genişler.",
        "Aynı adı yinele.",
        [[0, ["."], "Nokta hücreyi boş bırakır."]],
      ),
      bc(
        "Kutuyu iki eksende birden ortala.",
        '<div class="k"><b class="a">1</b></div>',
        ".k {\n  display: grid;\n  width: 200px;\n  height: 100px;\n  ___: center;\n}\n.a {\n  width: 40px;\n  height: 20px;\n}",
        [["place-items"]],
        [
          [".a", "x", 88],
          [".a", "y", 48],
        ],
        "place-items, align-items ve justify-items'ın kısa yazımıdır.",
        "“Yerleştir” ve “öğeler”.",
        [
          [
            0,
            ["align-items", "justify-items"],
            "Bu yalnız bir eksende ortalar.",
          ],
        ],
      ),
    ],
    kaynaklar: [
      ogren("CSS_layout/Grids", "Izgara"),
      css("Properties/grid-template-areas", "grid-template-areas"),
    ],
  }),
  ders("w23-katmanlar", {
    neden:
      "“z-index: 9999 yazdım, menü yine altta kaldı.” Sorun sayıda değil, menünün içinde kaldığı yığındadır.",
    nerede: "Açılır menü, pencere, sabit üst çubuk, ipucu kutusu.",
    hedefler: [
      "z-index'in hangi öğelerde çalıştığını söyler.",
      "Yığın bağlamını bulup sorunu doğru yerde çözer.",
    ],
    on: ["w05-konumlandirma"],
    sure: 35,
    zorluk: 4,
    giris: [
      ornek(
        "Hangisi üstte?",
        "Üst üste gelen öğelerde HTML'de sonra yazılan öndedir; konumlandırılmış öğe (relative, absolute, fixed, sticky) konumlandırılmamışın önüne geçer. z-index yalnız konumlandırılmış öğelerde ve flex ile grid çocuklarında işler.",
        [
          '<div class="k"><div class="a">Önde</div><div class="b">Arkada</div></div>',
          ".k {\n  position: relative;\n  height: 110px;\n}\n.a,\n.b {\n  position: absolute;\n  width: 120px;\n  height: 70px;\n}\n.a {\n  z-index: 2;\n  background-color: rgb(246, 201, 69);\n}\n.b {\n  top: 30px;\n  left: 50px;\n  z-index: 1;\n  background-color: rgb(26, 90, 168);\n  color: white;\n}",
        ],
        [
          [".a", "z-index", "2"],
          [".b", "x", 58],
        ],
      ),
      ornek(
        "Yığın bağlamı",
        [
          "Bazı öğeler kendi içinde ayrı bir yığın kurar. İçindekiler dışarıdakilerle tek tek değil, kapsayıcının sırasıyla yarışır.",
          "Aşağıda .ic 9999 olsa da .kutu bağlamı 1'dir; komşusu 2 olduğu için .ic onun önüne geçemez.",
        ],
        [
          '<div class="kutu"><div class="ic">9999</div></div>\n<div class="komsu">2</div>',
          ".kutu {\n  position: relative;\n  z-index: 1;\n}\n.ic {\n  position: relative;\n  z-index: 9999;\n  height: 50px;\n  background-color: rgb(246, 201, 69);\n}\n.komsu {\n  position: relative;\n  z-index: 2;\n  height: 50px;\n  margin-top: -25px;\n  margin-left: 60px;\n  background-color: rgb(26, 90, 168);\n  color: white;\n}",
        ],
        [
          [".komsu", "y", 33],
          [".ic", "z-index", "9999"],
        ],
      ),
      bolum(
        "Yeni bağlam açanlar",
        "Kural listesi uzundur; en sık karşılaşılanlar bunlardır.",
        tablo(
          ["Özellik", "Değer"],
          ["position ve z-index", "relative ya da absolute ile sayı"],
          ["position", "fixed ya da sticky"],
          ["opacity", "1'den küçük"],
          ["transform, filter", "none dışında"],
          ["isolation", "isolate"],
        ),
      ),
    ],
    ayrinti: [
      bolum("Sorunu bulma yolu", [
        "Altta kalan öğeden başlayıp yukarı çık; her üst öğede listedeki özelliklerden biri var mı bak. İlk bulduğun, öğeni hapseden bağlamdır.",
        "Çözüm genellikle o kapsayıcının z-index değerini yükseltmek ya da öğeyi kapsayıcının dışına taşımaktır. dialog öğesinin showModal() ile açılanı bütün yığınların üstündedir; z-index gerekmez.",
      ]),
      ornek(
        "Bağlamı bilerek açmak",
        "isolation: isolate, bileşenin iç sıralamasını dışarı sızdırmaz. Kartın içinde z-index: 1 yazman sayfadaki menüyü etkilemez.",
        [
          '<div class="kart"><p>Kart</p></div>',
          ".kart {\n  isolation: isolate;\n}",
        ],
        [[".kart", "isolation", "isolate"]],
      ),
    ],
    terimler: [
      [
        "yığın sırası",
        "stacking order",
        "Üst üste gelen öğelerin öne arkaya dizilişi.",
      ],
      [
        "yığın bağlamı",
        "stacking context",
        "İçindekilerin sırasını kendi içinde tutan öğe.",
      ],
      [
        "üst katman",
        "top layer",
        "Kip pencerelerinin açıldığı, her şeyin üstündeki katman.",
      ],
    ],
    hatalar: [
      [
        "position yazmadan z-index vermek.",
        "Konumlandırılmamış öğede (flex ya da grid çocuğu değilse) etkisizdir.",
        "position: relative ekle.",
      ],
      [
        "Sayıyı sürekli büyütmek: 999, 9999, 99999.",
        "Bağlam sorunu sayıyla çözülmez.",
        "Hangi bağlamda olduğunu bul; küçük ve sıralı değerler kullan.",
      ],
    ],
    gercek: [
      "Üzerine gelince büyüyen kartın (transform) içindeki ipucunun komşu kartın altında kalması, bu dersin en sık görülen örneğidir.",
    ],
    kavram: [
      kv(
        "z-index: 5 yazdın, hiçbir şey değişmedi. Öğe olağan akışta bir div. Neden?",
        "position verilmemiş",
        {
          "5 çok küçük": "Sayı ne olursa olsun etkisizdir.",
          "div z-index almaz": "Konumlandırılınca alır.",
          "z-index yalnız resimlerde çalışır": "Böyle bir sınır yok.",
        },
        "z-index konumlandırılmış öğede ya da flex ile grid çocuğunda işler.",
        "Hangi öğelerde işliyordu?",
      ),
      kv(
        "A'nın z-index'i 1, içindeki çocuk 100. Kardeşi B'nin 2. Hangisi önde?",
        "B",
        {
          "A'nın çocuğu": "100 yalnız A'nın içinde geçerlidir.",
          A: "A 1, B 2'dir.",
          "HTML'de sonra gelen":
            "Değerler farklı olduğu için sıra kullanılmaz.",
        },
        "Dışarıda A ile B yarışır.",
        "Çocuk kiminle yarışıyor?",
      ),
      kv(
        "Hangisi tek başına yeni yığın bağlamı açar?",
        "opacity: 0.9",
        {
          "color: red": "Yığını etkilemez.",
          "display: block": "Yığını etkilemez.",
          "margin: 10px": "Yığını etkilemez.",
        },
        "1'den küçük opacity bağlam açar; bu yüzden solan kutular sıralamayı değiştirebilir.",
        "Listedeki özelliklerden biri.",
      ),
    ],
    olcu: [
      (r) => {
        const h = int(r, 4, 10) * 10;
        const m = int(r, 1, 3) * 10;
        return {
          s: "İkinci kutunun üst kenarı kaç piksel aşağıdadır? (body'nin 8 piksel dış boşluğu var.)",
          html: '<div class="a">A</div>\n<div class="b">B</div>',
          css: `div {\n  height: ${h}px;\n}\n.b {\n  position: relative;\n  z-index: 3;\n  margin-top: -${m}px;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: [".b", "y", 8 + h - m],
          n: `Eksi dış boşluk yukarı çeker: 8 + ${h} − ${m} = ${8 + h - m}. z-index yeri değiştirmez, yalnız önde gösterir.`,
          i: "z-index konumu değiştirir mi?",
          t: [[8 + h, "Eksi dış boşluğu da hesapla."]],
        };
      },
      (r) => {
        const a = int(r, 1, 5);
        const b = int(r, 6, 9);
        const c = int(r, 50, 900);
        return {
          s: "Dıştaki sıralamada .kutu ile .komsu yarışır. .kutu'nun bu yarıştaki z-index değeri kaçtır?",
          html: '<div class="kutu"><div class="ic">İç</div></div>\n<div class="komsu">Komşu</div>',
          css: `.kutu {\n  position: relative;\n  z-index: ${a};\n}\n.ic {\n  position: relative;\n  z-index: ${c};\n}\n.komsu {\n  position: relative;\n  z-index: ${b};\n}`,
          a: "z-index",
          o: [".kutu", "z-index", a],
          n: `İçerideki ${c} dışarı çıkmaz; kutu ${a} ile yarışır ve ${b} olan komşu öndedir.`,
          i: "İçerideki değer dışarıda sayılır mı?",
          t: [
            [c, "Bu yalnız .kutu'nun içinde geçerlidir."],
            [b, "Bu komşunun değeri."],
          ],
        };
      },
      (r) => {
        const x = int(r, 2, 15) * 10;
        const y = int(r, 2, 9) * 10;
        return {
          s: "İçteki kutunun sol kenarı pencereden kaç piksel uzaktadır? (body'nin 8 piksel dış boşluğu var.)",
          html: '<div class="k"><div class="ic">İç</div></div>',
          css: `.k {\n  position: relative;\n  margin-left: ${y}px;\n  height: 100px;\n}\n.ic {\n  position: absolute;\n  left: ${x}px;\n}`,
          a: "Soldan uzaklık (piksel)",
          o: [".ic", "x", 8 + y + x],
          n: `Uzaklık .k kutusundan ölçülür: 8 + ${y} + ${x} = ${8 + y + x}.`,
          i: "absolute öğe hangi üst öğeye göre yerleşir?",
          t: [[x, "Kapsayıcının kendi uzaklığını da ekle."]],
        };
      },
    ],
    bosluk: [
      bc(
        "z-index işlesin diye eksik satırı yaz; kutu yerinde kalsın.",
        '<div class="k">Kutu</div>',
        ".k {\n  ___: relative;\n  z-index: 2;\n}",
        [["position"]],
        [
          [".k", "position", "relative"],
          [".k", "y", 8],
        ],
        "relative kutuyu yerinde bırakır ve konumlandırılmış sayılmasını sağlar.",
        "“Konum” sözcüğünün İngilizcesi.",
      ),
      bc(
        "Kart kendi yığın bağlamını açsın, başka hiçbir şey değişmesin.",
        '<div class="k">Kart</div>',
        ".k {\n  isolation: ___;\n}",
        [["isolate"]],
        [[".k", "isolation", "isolate"]],
        "isolate yalnız yığın bağlamı açar.",
        "“Yalıtmak” sözcüğünün İngilizcesi.",
        [[0, ["auto"], "auto hazır değerdir; bağlam açmaz."]],
      ),
      bc(
        "Önde durması gereken kutuyu komşusunun önüne al.",
        '<div class="a">Menü</div>\n<div class="b">İçerik</div>',
        "div {\n  position: relative;\n}\n.a {\n  ___: 2;\n}\n.b {\n  z-index: 1;\n}",
        [["z-index"]],
        [[".a", "z-index", "2"]],
        "Büyük z-index öndedir.",
        "Derinlik ekseninin harfiyle başlar.",
        [[0, ["order"], "order flex ve grid içindeki diziliş sırasıdır."]],
      ),
    ],
    kaynaklar: [
      css("Properties/z-index", "z-index"),
      ogren("CSS_layout/Positioning", "Konumlandırma"),
    ],
  }),
);
