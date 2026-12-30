/** W11 Metin ve tablo ayrıntıları (0.9.6): anlam taşıyan metin, liste türleri, birleşik hücre, div ve span. */
import {
  bh,
  bolum,
  ders,
  dersler,
  html,
  int,
  kv,
  mdn,
  ogren,
  ornek,
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("w11-metin-ogeleri", {
    neden:
      "Alıntıyı, tarihi ya da kodu yalnız görünüşüyle ayırırsan ekran okuyucu ve arama motoru onun ne olduğunu bilemez.",
    nerede: "Haber, tarif, teknik yazı, sözleşme ve ürün açıklaması.",
    hedefler: [
      "Alıntı, kısaltma, tarih ve kod için doğru öğeyi seçer.",
      "br ve hr öğelerini boşluk için kullanmaz.",
    ],
    on: ["w00-basliklar-ve-metin"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "Metnin içindeki özel parçalar",
        "mark önemli yeri işaretler, small dipnot gibi yan bilgidir, sup ve sub üst ve alt simge yazar. time, tarihi makinenin de okuyacağı biçimde verir.",
        [
          '<p>Kayıtlar <time datetime="2026-09-14">14 Eylül</time> günü açılıyor. <mark>Son gün cuma.</mark></p>\n<p>Alan: 24 m<sup>2</sup>, su: H<sub>2</sub>O</p>\n<p><small>Fiyatlara vergi dahildir.</small></p>',
        ],
        [
          ["time", "metin", "14 Eylül"],
          ["mark", "say", 1],
          ["sup", "metin", "2"],
        ],
      ),
      ornek(
        "Alıntı",
        "Uzun alıntı blockquote ile ayrı bir blok olur; cümle içindeki kısa alıntıda q kullanılır ve tırnağı tarayıcı koyar. cite eserin adını gösterir.",
        [
          "<blockquote>\n  <p>Okumak, başkasının gözünden bakmaktır.</p>\n</blockquote>\n<p>Bu söz <cite>Kitaplık Günlüğü</cite> adlı yazıda geçer.</p>\n<p>Tabelada <q>Kapıyı itiniz</q> yazıyor.</p>",
        ],
        [
          ["blockquote", "margin-left", "40px"],
          ["q", "metin", "Kapıyı itiniz"],
        ],
      ),
      bolum(
        "Hangi öğe?",
        "Görünüşe değil anlama bak; görünüşü sonra CSS ile değiştirebilirsin.",
        tablo(
          ["Anlam", "Öğe"],
          ["Bilgisayar kodu", "code"],
          ["Boşlukları korunan metin", "pre"],
          ["Klavye tuşu", "kbd"],
          ["Kısaltma ve açılımı", "abbr"],
          ["Silinen ve eklenen metin", "del, ins"],
          ["Konu değişimi", "hr"],
          ["Satır sonu metnin parçası (adres, şiir)", "br"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Boşluğu koruyan pre",
        "HTML art arda gelen boşlukları teke indirir. pre içinde boşluk ve satır sonu yazıldığı gibi kalır; kod örnekleri bu yüzden pre içinde code ile yazılır.",
        [
          "<pre><code>if (yas >= 18) {\n  izinVer();\n}</code></pre>",
          "pre {\n  margin: 0;\n  line-height: 20px;\n}",
        ],
        [
          ["pre", "h", 60],
          ["pre", "white-space-collapse", "preserve"],
        ],
      ),
      ornek(
        "Kısaltma",
        "abbr öğesinin title niteliği açılımı verir, ama dokunmatik ekranda görünmez. Açılımı ilk kullanımda metne de yaz.",
        [
          '<p>Türk Standardları Enstitüsü (<abbr title="Türk Standardları Enstitüsü">TSE</abbr>) belgesi istenir.</p>',
        ],
        [["abbr", "metin", "TSE"]],
      ),
    ],
    terimler: [
      ["alıntı", "quotation", "Başkasının sözünü aynen aktaran metin."],
      [
        "kısaltma",
        "abbreviation",
        "Uzun adın kısa yazımı; abbr öğesiyle gösterilir.",
      ],
      [
        "önceden biçimlenmiş metin",
        "preformatted text",
        "Boşlukları ve satır sonları korunan metin (pre).",
      ],
    ],
    hatalar: [
      [
        "Paragraflar arasına boşluk açmak için art arda br yazmak.",
        "Boşluk görünüştür; ekran okuyucu bu satırları boş okuyabilir.",
        "Ayrı p öğeleri yaz, aralığı CSS'de margin ile ver.",
      ],
      [
        "Metni girintilemek için blockquote kullanmak.",
        "Alıntı olmayan metni alıntı diye bildirir.",
        "Girintiyi CSS ile ver.",
      ],
    ],
    gercek: [
      "Belgeleme sitelerinde kısayollar kbd, komutlar code ile yazılır; okuyan neyi tuşlayacağını hemen ayırır.",
    ],
    kavram: [
      kv(
        "Bir adresi satır satır yazacaksın. Satır sonları için hangisi uygundur?",
        "br",
        {
          "Her satıra ayrı blockquote": "blockquote alıntı içindir.",
          hr: "hr konu değişimini gösteren çizgidir.",
          "Dört boşluk": "Tarayıcı boşlukları teke indirir.",
        },
        "Adreste satır sonu içeriğin parçasıdır; br bunun içindir.",
        "Satırı kıran boş öğe hangisi?",
      ),
      kv(
        "Kullanıcıya “Ctrl ve S tuşlarına bas” diyeceksin. Tuş adları hangi öğeye yazılır?",
        "kbd",
        {
          code: "code bilgisayar kodu içindir.",
          mark: "mark dikkat çekilen metindir.",
          q: "q kısa alıntıdır.",
        },
        "kbd klavyeden girilen şeyi gösterir.",
        "“Klavye” sözcüğünün İngilizcesinin kısaltması.",
      ),
      kv(
        "Tarihi “14 Eylül” diye gösterip makinenin de anlamasını istiyorsun. Hangisi?",
        '<time datetime="2026-09-14">14 Eylül</time>',
        {
          "<date>14 Eylül</date>": "HTML'de date adlı öğe yoktur.",
          '<abbr title="14 Eylül">14.09</abbr>': "abbr kısaltma içindir.",
          "<mark>14 Eylül</mark>": "mark yalnız dikkat çeker.",
        },
        "datetime yıl-ay-gün sırasıyla yazılır.",
        "“Zaman” sözcüğünün İngilizcesi.",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 6);
        const h = pick(r, [18, 20, 24, 30]);
        return {
          s: `Satır yüksekliği ${h} piksel. pre öğesi kaç piksel yüksek olur?`,
          html: `<pre>${Array.from({ length: n }, (_, i) => `satır ${i + 1}`).join("\n")}</pre>`,
          css: `pre {\n  margin: 0;\n  line-height: ${h}px;\n}`,
          a: "Yükseklik (piksel)",
          o: ["pre", "h", n * h],
          n: `pre satır sonlarını korur: ${n} × ${h} = ${n * h}.`,
          i: "Satır sonları korunuyor mu?",
          t: [[h, "p öğesinde öyle olurdu; pre satır sonlarını korur."]],
        };
      },
      (r) => {
        const n = int(r, 1, 5);
        const h = pick(r, [20, 24, 30]);
        return {
          s: `Satır yüksekliği ${h} piksel. Paragraf kaç piksel yüksek olur?`,
          html: `<p>Ev${Array.from({ length: n }, (_, i) => `<br>Satır ${i + 1}`).join("")}</p>`,
          css: `p {\n  line-height: ${h}px;\n}`,
          a: "Yükseklik (piksel)",
          o: ["p", "h", (n + 1) * h],
          n: `${n} br, metni ${n + 1} satıra böler: ${n + 1} × ${h} = ${(n + 1) * h}.`,
          i: "Bir br kaç satır oluşturur?",
          t: [[n * h, "br sayısı değil, satır sayısı önemli."]],
        };
      },
      (r) => {
        const a = int(r, 1, 4);
        const b = int(r, 1, 4);
        return {
          s: "Metinde kaç satır içi alıntı var?",
          html: `<blockquote>\n${Array.from({ length: a }, (_, i) => `  <p>Uzun söz ${i + 1}</p>`).join("\n")}\n</blockquote>\n<p>${Array.from({ length: b }, (_, i) => `<q>Söz ${i + 1}</q>`).join(" ve ")}</p>`,
          a: "Satır içi alıntı",
          o: ["q", "say", b],
          n: `Satır içi alıntı q ile yazılır: ${b}. blockquote ayrı blok olan alıntıdır.`,
          i: "Cümlenin içinde duran öğeyi say.",
          t: [[a + b, "blockquote içindekiler blok alıntıdır."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Metrekare yazımındaki 2 üstte dursun.",
        "<p>Alan 24 m<___>2</___></p>",
        [["sup"], ["sup"]],
        [["sup", "metin", "2"]],
        "sup (superscript) üst simgedir.",
        "“Üst” anlamına gelen İngilizce ekin üç harfi.",
        [[0, ["sub"], "sub alt simgedir: H₂O."]],
      ),
      bh(
        "Kod örneğinin boşlukları ve satır sonları korunsun.",
        "<___>adim 1\n  adim 2</___>",
        [["pre"], ["pre"]],
        [["pre", "say", 1]],
        "pre içindeki metin yazıldığı gibi gösterilir.",
        "“Önceden biçimlenmiş” sözünün İngilizcesinin ilk üç harfi.",
        [[0, ["code"], "code tek başına boşlukları korumaz."]],
      ),
      bh(
        "Tarihi makine de okusun.",
        '<p>Açılış: <time ___="2026-05-04">4 Mayıs</time></p>',
        [["datetime"]],
        [["time[datetime]", "say", 1]],
        "datetime, yıl-ay-gün biçimindeki değeri taşır.",
        "“Tarih” ve “saat” sözcüklerinin İngilizcesi bitişik.",
        [[0, ["date", "value"], "time öğesinin niteliği bu değildir."]],
      ),
    ],
    kaynaklar: [
      ogren(
        "Structuring_content/Advanced_text_features",
        "Gelişmiş metin öğeleri",
      ),
      html("Elements/time", "time öğesi"),
    ],
  }),
  ders("w11-liste-turleri", {
    neden:
      "Menüler, adımlar, soru ve yanıtlar hep listedir. Doğru tür seçilince ekran okuyucu “beş maddelik liste” der ve kullanıcı ne kadar kaldığını bilir.",
    nerede: "Menü, tarif adımları, sık sorulan sorular, ürün özellikleri.",
    hedefler: [
      "İç içe listeyi doğru yere yazar.",
      "Terim ve açıklama çiftleri için dl kullanır.",
    ],
    on: ["w01-listeler-ve-tablolar"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "İç içe liste",
        "Alt liste, ait olduğu li öğesinin içine yazılır; iki li'nin arasına değil. Böylece alt maddelerin hangi maddeye ait olduğu bellidir.",
        [
          "<ul>\n  <li>İçecekler\n    <ul>\n      <li>Çay</li>\n      <li>Ayran</li>\n    </ul>\n  </li>\n  <li>Tatlılar</li>\n</ul>",
        ],
        [
          ["li", "say", 4],
          ["ul ul", "say", 1],
          ["ul ul", "x", 48],
        ],
      ),
      ornek(
        "Terim ve açıklama",
        "dl bir açıklama listesidir: dt terimi, dd açıklamayı taşır. Bir terimin birden çok açıklaması olabilir.",
        [
          "<dl>\n  <dt>Kargo süresi</dt>\n  <dd>İki iş günü</dd>\n  <dt>İade</dt>\n  <dd>14 gün içinde</dd>\n  <dd>Ürün kullanılmamış olmalı</dd>\n</dl>",
        ],
        [
          ["dt", "say", 2],
          ["dd", "say", 3],
          ["dd", "margin-left", "40px"],
        ],
      ),
      bolum(
        "Hangi liste?",
        "Sırayı değiştirince anlam bozuluyorsa ol, bozulmuyorsa ul kullan.",
        tablo(
          ["İçerik", "Liste"],
          ["Alışveriş listesi, menü bağlantıları", "ul"],
          ["Tarif adımları, yarış sonucu", "ol"],
          ["Sözlük, özellik ve değeri, soru ve yanıt", "dl"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Numarayı ayarlamak",
        "ol öğesinde start ilk numarayı, type numara biçimini (1, a, A, i, I) verir; reversed sayıları azaltır. Bir maddeye value yazılırsa numara oradan sürer.",
        [
          '<ol start="4" type="a">\n  <li>Dördüncü madde</li>\n  <li>Beşinci madde</li>\n</ol>\n<ol reversed>\n  <li>Bronz</li>\n  <li>Gümüş</li>\n  <li>Altın</li>\n</ol>',
        ],
        [
          ['ol[start="4"]', "list-style-type", "lower-alpha"],
          ["ol[reversed] > li", "say", 3],
        ],
      ),
      ornek(
        "İşareti CSS ile değiştirmek",
        "list-style-type işareti seçer; none işareti kaldırır. Menü listelerinde işaret ve soldaki boşluk çoğunlukla kaldırılır.",
        [
          '<ul class="menu">\n  <li>Ana sayfa</li>\n  <li>İletişim</li>\n</ul>',
          ".menu {\n  margin: 0;\n  padding: 0;\n  list-style-type: none;\n}",
        ],
        [
          [".menu > li", "x", 8],
          [".menu", "list-style-type", "none"],
        ],
      ),
    ],
    terimler: [
      ["iç içe liste", "nested list", "Bir maddenin içinde duran alt liste."],
      [
        "açıklama listesi",
        "description list",
        "Terim (dt) ve açıklama (dd) çiftlerinden oluşan liste.",
      ],
      [
        "liste işareti",
        "list marker",
        "Maddenin başındaki nokta ya da numara.",
      ],
    ],
    hatalar: [
      [
        "Alt listeyi li öğelerinin arasına yazmak.",
        "ul'un doğrudan çocuğu yalnız li olabilir; alt liste hiçbir maddeye bağlanmaz.",
        "Alt listeyi ait olduğu li'nin içine al.",
      ],
      [
        "Numaraları elle yazmak: “1. Unu ele”.",
        "Araya madde girince bütün numaralar elle değiştirilir.",
        "ol kullan, numarayı tarayıcı versin.",
      ],
    ],
    gercek: [
      "Sitelerin gezinme menüsü neredeyse her zaman nav içinde bir ul listesidir; açılan alt menü de iç içe listedir.",
    ],
    kavram: [
      kv(
        "Üç maddelik listenin numaraları 3, 2, 1 diye geriye saysın. Hangisi?",
        "<ol reversed>",
        {
          '<ol start="3">': "3'ten başlar ama 3, 4, 5 diye artar.",
          "<ul reversed>": "ul numara göstermez; reversed yalnız ol içindir.",
          '<ol type="1">':
            "Yalnız numaranın biçimini seçer; 1, 2, 3 diye sayar.",
        },
        "reversed sayıları azaltır; başlangıç verilmezse madde sayısından başlar.",
        "“Ters çevrilmiş” sözünün İngilizcesi.",
      ),
      kv(
        "Açıklama listesinde bir terimin iki ayrı açıklaması var. Nasıl yazılır?",
        "Bir dt, ardından iki dd",
        {
          "İki dt, ardından bir dd":
            "Bu, iki terimin aynı açıklamayı paylaştığını söyler.",
          "İki ayrı dl": "İkinci açıklamanın terimle bağı kopar.",
          "Bir dt, içinde iki li": "li, dl listesinin öğesi değildir.",
        },
        "dt'den sonra gelen bütün dd'ler, yeni bir dt gelene kadar o terime aittir.",
        "Terim bir kez, açıklama iki kez yazılır.",
      ),
      kv(
        "Ürünün “Ağırlık: 2 kg, Renk: Mavi” özellikleri için hangisi anlamlıdır?",
        "dl içinde dt ve dd",
        {
          "ol içinde li":
            "Özelliklerin sırası yoktur ve ad ile değer ayrılmaz.",
          "Art arda br": "Ad ile değer arasında bağ kurmaz.",
          "Her özellik için h2": "Başlıklar sayfanın bölümleri içindir.",
        },
        "dt adı, dd değeri taşır.",
        "Ad ve değer çifti hangi listeyle yazılır?",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 2, 4);
        const b = int(r, 2, 5);
        return {
          s: "Sayfada toplam kaç li öğesi var?",
          html: `<ul>\n  <li>Sebzeler\n    <ul>\n${Array.from({ length: b }, (_, i) => `      <li>Sebze ${i + 1}</li>`).join("\n")}\n    </ul>\n  </li>\n${Array.from({ length: a }, (_, i) => `  <li>Ürün ${i + 1}</li>`).join("\n")}\n</ul>`,
          a: "Madde sayısı",
          o: ["li", "say", a + b + 1],
          n: `Alt listede ${b}, üst listede ${a + 1} madde var: ${a + b + 1}.`,
          i: "Alt listeyi taşıyan madde de sayılır.",
          t: [[a + b, "“Sebzeler” maddesini de say."]],
        };
      },
      (r) => {
        const p = int(r, 1, 6) * 10;
        return {
          s: "Liste maddesinin kutusu soldan kaç piksel içeride başlar? (body'nin 8 piksel dış boşluğu var.)",
          html: "<ul>\n  <li>Çay</li>\n</ul>",
          css: `ul {\n  margin: 0;\n  padding-left: ${p}px;\n}`,
          a: "Soldan uzaklık (piksel)",
          o: ["li", "x", 8 + p],
          n: `8 + ${p} = ${8 + p}. İşaret bu boşluğun içinde durur.`,
          i: "body boşluğu ile listenin iç boşluğunu topla.",
          t: [[p, "body'nin 8 pikselini ekle."]],
        };
      },
      (r) => {
        const a = int(r, 2, 4);
        const b = int(r, 1, 3);
        return {
          s: "Bu listede kaç açıklama (dd) var?",
          html: `<dl>\n${Array.from({ length: a }, (_, i) => `  <dt>Terim ${i + 1}</dt>\n  <dd>Açıklama</dd>`).join("\n")}\n${Array.from({ length: b }, () => "  <dd>Ek açıklama</dd>").join("\n")}\n</dl>`,
          a: "Açıklama sayısı",
          o: ["dd", "say", a + b],
          n: `Her terimin bir açıklaması, son terimin ${b} ek açıklaması var: ${a + b}.`,
          i: "Bir dt'nin birden çok dd'si olabilir.",
          t: [[a, "Son terimin ek açıklamalarını da say."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Liste 5 numaradan başlasın.",
        '<ol ___="5">\n  <li>Beşinci adım</li>\n</ol>',
        [["start"]],
        [['ol[start="5"]', "say", 1]],
        "start ilk maddenin numarasıdır.",
        "“Başla” sözcüğünün İngilizcesi.",
        [
          [
            0,
            ["begin", "value"],
            "ol öğesinde ilk numarayı bu nitelik vermez.",
          ],
        ],
      ),
      bh(
        "Terim ve açıklamayı doğru öğelere yaz.",
        "<dl>\n  <___>Teslimat</___>\n  <___>İki gün</___>\n</dl>",
        [["dt"], ["dt"], ["dd"], ["dd"]],
        [
          ["dt", "metin", "Teslimat"],
          ["dd", "metin", "İki gün"],
        ],
        "dt terim, dd açıklamadır.",
        "İki harfli iki öğe: t terim (term), d açıklama (description) içindir.",
        [[0, ["dd"], "Terim dt içine yazılır."]],
      ),
      bh(
        "Alt liste sıralı olsun.",
        "<ul>\n  <li>Hazırlık\n    <___>\n      <li>Unu ele</li>\n      <li>Yağı erit</li>\n    </___>\n  </li>\n</ul>",
        [["ol"], ["ol"]],
        [["li ol > li", "say", 2]],
        "Üst liste sırasız, alt liste sıralı olabilir.",
        "Sıralı listenin öğesi.",
        [[0, ["ul"], "ul sırasız listedir."]],
      ),
    ],
    kaynaklar: [
      ogren("Structuring_content/Lists", "Listeler"),
      html("Elements/dl", "dl öğesi"),
    ],
  }),
  ders("w11-birlesik-hucreler", {
    neden:
      "Ders programı ya da fiyat tablosunda bir başlık birden çok sütunu kapsar. Hücreyi yanlış birleştirince satırlar kayar ve tablo dağılır.",
    nerede: "Ders programı, karşılaştırma tablosu, fatura.",
    hedefler: [
      "colspan ve rowspan sayısını satırdaki sütunlara göre bulur.",
      "Başlık hücresinin neyi anlattığını scope ile söyler.",
    ],
    on: ["w01-listeler-ve-tablolar"],
    sure: 30,
    zorluk: 3,
    giris: [
      ornek(
        "Yana doğru birleştirmek",
        "colspan bir hücreyi yan sütunlara yayar. Kapladığı sütunların hücreleri o satıra yazılmaz: aşağıda toplam satırı üç sütunu iki hücreyle doldurur.",
        [
          '<table>\n  <tr><th>Ürün</th><th>Adet</th><th>Tutar</th></tr>\n  <tr><td>Defter</td><td>2</td><td>80 TL</td></tr>\n  <tr><td class="t" colspan="2">Toplam</td><td>80 TL</td></tr>\n</table>',
          "table {\n  border-spacing: 0;\n}\nth,\ntd {\n  width: 100px;\n  padding: 0;\n}",
        ],
        [
          [".t", "g", 200],
          ["table", "g", 300],
        ],
      ),
      ornek(
        "Aşağı doğru birleştirmek",
        "rowspan hücreyi alttaki satırlara uzatır. Uzadığı satırda o sütun için hücre yazılmaz.",
        [
          '<table>\n  <tr><th class="g" rowspan="2">Pazartesi</th><td>Matematik</td></tr>\n  <tr><td>Fizik</td></tr>\n</table>',
          "table {\n  border-spacing: 0;\n}\nth,\ntd {\n  height: 30px;\n  padding: 0 8px;\n  border: 0;\n}",
        ],
        [
          [".g", "h", 60],
          ["tr:last-child > *", "say", 1],
        ],
      ),
      bolum(
        "Satırı denetleme yolu",
        "Her satırda, hücrelerin colspan değerlerini ve yukarıdan rowspan ile uzayan hücreleri topla. Sonuç her satırda aynı sütun sayısını vermeli. Bir satır eksik ya da fazlaysa birleştirme yanlıştır.",
      ),
    ],
    ayrinti: [
      ornek(
        "Tablonun bölümleri ve scope",
        "thead başlık satırlarını, tbody verileri, tfoot toplamı gruplar. th üzerindeki scope, başlığın sütunu mu (col) satırı mı (row) anlattığını söyler; ekran okuyucu hücreyi okurken bu başlığı da söyler.",
        [
          '<table>\n  <caption>Haftalık satış</caption>\n  <thead>\n    <tr><th scope="col">Gün</th><th scope="col">Adet</th></tr>\n  </thead>\n  <tbody>\n    <tr><th scope="row">Salı</th><td>14</td></tr>\n    <tr><th scope="row">Çarşamba</th><td>9</td></tr>\n  </tbody>\n  <tfoot>\n    <tr><th scope="row">Toplam</th><td>23</td></tr>\n  </tfoot>\n</table>',
        ],
        [
          ['th[scope="row"]', "say", 3],
          ["tfoot td", "metin", "23"],
        ],
      ),
      bolum(
        "Tabloyu yerleşim için kullanma",
        "Tablo satır ve sütunu olan veri içindir. Sayfayı bölmek için tablo kurmak eski bir yöntemdir; telefonda daralmaz ve okuma sırası bozulur. Sayfa yerleşimi CSS'nin işidir.",
      ),
    ],
    terimler: [
      [
        "sütun birleştirme",
        "colspan",
        "Hücrenin yana doğru kaç sütun kapladığı.",
      ],
      [
        "satır birleştirme",
        "rowspan",
        "Hücrenin aşağı doğru kaç satır kapladığı.",
      ],
      [
        "başlığın kapsamı",
        "scope",
        "Başlık hücresinin satırı mı sütunu mu anlattığı.",
      ],
    ],
    hatalar: [
      [
        "colspan yazıp kapladığı hücreleri de bırakmak.",
        "Satırda fazladan sütun oluşur ve tablo sağa taşar.",
        "Birleşen hücrelerin yerine geçtiği td'leri sil.",
      ],
      [
        "rowspan değerini alttaki satır sayısından büyük yazmak.",
        "Hücre var olmayan satıra uzanamaz; tarayıcı onu bölümün sonunda keser.",
        "Kapladığı satırları say.",
      ],
    ],
    gercek: [
      "Uçuş ve ders tablolarında gün adı rowspan ile birkaç satırı kaplar; faturada “Ara toplam” yazısı colspan ile yayılır.",
    ],
    kavram: [
      kv(
        "Dört sütunlu tabloda bir satırın tamamını kaplayan “Öğle arası” hücresi nasıl yazılır?",
        '<td colspan="4">Öğle arası</td>',
        {
          '<td rowspan="4">Öğle arası</td>': "rowspan aşağı doğru uzatır.",
          '<td width="4">Öğle arası</td>': "width birleştirme yapmaz.",
          "Dört ayrı td": "Her biri kendi sütununda durur, birleşmez.",
        },
        "colspan yana doğru kaç sütun kaplandığını söyler.",
        "Yana mı, aşağı mı uzayacak?",
      ),
      kv(
        'Bir hücre rowspan="3" aldı. Alttaki iki satırda ne yapılır?',
        "O sütun için hücre yazılmaz",
        {
          "Boş td yazılır": "Boş hücre de yer kaplar ve satır kayar.",
          "Aynı hücre yinelenir":
            "Yer dolu olduğu için yanlarına ek sütun açılır.",
          "Satırlar silinir": "Öteki sütunların verisi kaybolur.",
        },
        "Üstteki hücre o yeri zaten kaplar.",
        "O yer dolu mu, boş mu?",
      ),
      kv(
        "Sütun başlığı için doğru yazım hangisidir?",
        '<th scope="col">',
        {
          '<th scope="row">': "row satır başlığı içindir.",
          "<td><b>": "Kalın yazı, hücreyi başlık yapmaz.",
          "<caption>": "caption bütün tablonun adıdır.",
        },
        'scope="col" başlığın aşağıdaki sütunu anlattığını söyler.',
        "“Sütun” sözcüğünün İngilizcesinin ilk üç harfi.",
      ),
    ],
    olcu: [
      (r) => {
        const w = int(r, 6, 15) * 10;
        const k = pick(r, [2, 3]);
        return {
          s: "“Toplam” hücresi kaç piksel genişliktedir?",
          html: `<table>\n  <tr>${"<td>a</td>".repeat(k + 1)}</tr>\n  <tr><th colspan="${k}">Toplam</th><td>9</td></tr>\n</table>`,
          css: `table {\n  border-spacing: 0;\n}\ntd {\n  width: ${w}px;\n  padding: 0;\n}`,
          a: "Genişlik (piksel)",
          o: ["th", "g", k * w],
          n: `${k} sütun kaplar: ${k} × ${w} = ${k * w}.`,
          i: "colspan sayısı ile sütun genişliğini çarp.",
          t: [[w, "Bu tek sütunun genişliği."]],
        };
      },
      (r) => {
        const h = int(r, 2, 6) * 10;
        const k = pick(r, [2, 3, 4]);
        return {
          s: "Gün hücresi kaç piksel yüksektir?",
          html: `<table>\n  <tr><th rowspan="${k}">Salı</th><td>1. ders</td></tr>\n${Array.from({ length: k - 1 }, (_, i) => `  <tr><td>${i + 2}. ders</td></tr>`).join("\n")}\n</table>`,
          css: `table {\n  border-spacing: 0;\n}\ntd {\n  height: ${h}px;\n  padding: 0;\n}`,
          a: "Yükseklik (piksel)",
          o: ["th", "h", k * h],
          n: `${k} satırı kaplar: ${k} × ${h} = ${k * h}.`,
          i: "Kaç satıra uzadığına bak.",
          t: [[h, "Bu bir satırın yüksekliği."]],
        };
      },
      (r) => {
        const s = int(r, 4, 7);
        const c = int(r, 2, s - 2);
        return {
          s: `Tablo ${s} sütunlu. İkinci satırda birleşik hücreden sonra kaç td yazılmıştır?`,
          html: `<table>\n  <tr>${Array.from({ length: s }, (_, i) => `<th>S${i + 1}</th>`).join("")}</tr>\n  <tr class="i"><th colspan="${c}">Ara</th>${"<td>1</td>".repeat(s - c)}</tr>\n</table>`,
          a: "td sayısı",
          o: ["tr.i > td", "say", s - c],
          n: `${s} sütunun ${c} tanesi dolu; ${s} − ${c} = ${s - c} hücre kalır.`,
          i: "Sütun sayısından kaplananı çıkar.",
          t: [[s - 1, "Birleşik hücre tek sütun saymaz."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Başlık iki sütunu kaplasın.",
        '<table>\n  <tr><th ___="2">Sınav</th></tr>\n  <tr><td>Yazılı</td><td>Sözlü</td></tr>\n</table>',
        [["colspan"]],
        [['th[colspan="2"]', "say", 1]],
        "colspan yan yana sütunları birleştirir.",
        "“Sütun” (col) ve “yayılma” (span).",
        [[0, ["rowspan"], "rowspan aşağı doğru uzatır."]],
      ),
      bh(
        "Gün adı üç satır boyunca uzasın.",
        '<table>\n  <tr><th rowspan="___">Salı</th><td>1</td></tr>\n  <tr><td>2</td></tr>\n  <tr><td>3</td></tr>\n</table>',
        [["3"]],
        [
          ['th[rowspan="3"]', "say", 1],
          ["tr", "say", 3],
        ],
        "Değer, hücrenin kendi satırı dahil kapladığı satır sayısıdır.",
        "Kendi satırını da say.",
        [[0, ["2"], "Kendi satırını da say; toplam üç satır var."]],
      ),
      bh(
        "Hücrenin satır başlığı olduğunu bildir.",
        '<table>\n  <tr><th ___="row">Çay</th><td>25 TL</td></tr>\n</table>',
        [["scope"]],
        [['th[scope="row"]', "metin", "Çay"]],
        'scope="row" başlığın yanındaki hücreleri anlattığını söyler.',
        "“Kapsam” sözcüğünün İngilizcesi.",
        [[0, ["type", "for"], "Başlığın kapsamını bu nitelik söylemez."]],
      ),
    ],
    kaynaklar: [
      ogren(
        "Structuring_content/Table_accessibility",
        "Tablo erişilebilirliği",
      ),
      html("Elements/td", "td öğesi"),
    ],
  }),
  ders("w11-div-span-sinif", {
    neden:
      "CSS ve JavaScript bir öğeyi adıyla bulur. Gruplamayı ve ad vermeyi bilmeden yalnız “bütün paragrafları” biçimleyebilirsin.",
    nerede: "Kart, kutu, rozet, renkli sözcük; bütün siteler.",
    hedefler: [
      "div ile span arasındaki farkı yerleşimden anlatır.",
      "Sınıf ile kimliği doğru yerde kullanır.",
    ],
    on: ["w01-anlamli-yapi"],
    sure: 20,
    zorluk: 1,
    giris: [
      ornek(
        "Biri blok, biri satır içi",
        "div satırın tamamını kaplayan bir kutudur; span cümlenin içinde kalır. İkisinin de anlamı yoktur, yalnız gruplar. Uygun anlamlı öğe (nav, article, strong…) varsa önce onu kullan.",
        [
          '<div class="kutu">Bu bir div</div>\n<p>Kalan: <span class="sayi">3</span> ürün</p>',
          ".kutu {\n  background: #dfe8f5;\n}\n.sayi {\n  color: #a32020;\n}",
        ],
        [
          [".kutu", "g", 584],
          [".sayi", "display", "inline"],
        ],
      ),
      ornek(
        "Sınıf ve kimlik",
        "class bir türü anlatır ve birçok öğede yinelenebilir. id tek bir öğenin adıdır; sayfada bir kez geçer. Bir öğe, boşlukla ayrılmış birden çok sınıf alabilir.",
        [
          '<div id="sepet">\n  <p class="urun">Kalem</p>\n  <p class="urun indirimli">Defter</p>\n</div>',
          ".urun {\n  padding: 6px;\n}\n.indirimli {\n  background: #fff3c4;\n}",
        ],
        [
          [".urun", "say", 2],
          [".urun.indirimli", "say", 1],
          ["#sepet", "say", 1],
        ],
      ),
      bolum(
        "Hangisini kullanmalı?",
        "Kararsızsan sınıf seç; kimlik yalnız tek olan yer içindir.",
        tablo(
          ["İş", "Uygun olan"],
          ["CSS ile biçim vermek", "class"],
          ["Sayfa içi bağlantının hedefi", "id"],
          ["label ile alanı bağlamak", "id"],
          ["Aynı görünen kartlar", "class"],
        ),
      ),
    ],
    ayrinti: [
      bolum(
        "İyi ad vermek",
        "Sınıf adına görünüşü değil görevi yaz: “kirmizi” yerine “uyari”. Uyarı yarın turuncu olursa ad yanlış kalmaz. Boşluk yerine kısa çizgi kullan: urun-karti.",
      ),
      ornek(
        "data- nitelikleri",
        "Öğeye kendi bilgini eklemek için data- ile başlayan nitelik yazılır. Görünümü değiştirmez; JavaScript bu değeri okur.",
        ['<button data-urun="42">Sepete ekle</button>'],
        [['button[data-urun="42"]', "say", 1]],
      ),
    ],
    terimler: [
      [
        "genel kapsayıcı",
        "generic container",
        "Anlam taşımayan gruplama öğesi: div ve span.",
      ],
      ["sınıf", "class", "Birden çok öğeye verilebilen ad."],
      ["kimlik", "id", "Sayfada yalnız bir öğeye verilen ad."],
    ],
    hatalar: [
      [
        "Aynı id değerini iki öğeye vermek.",
        "Bağlantı ve label yalnız ilkini bulur.",
        "Yinelenen ad için class kullan.",
      ],
      [
        "p içine div yazmak.",
        "p öğesi içinde blok öğe duramaz; tarayıcı paragrafı div'den önce kapatır.",
        "Dıştaki öğeyi de div yap ya da içeride span kullan.",
      ],
    ],
    gercek: [
      "Ürün listesinde her kart aynı sınıfı taşır; indirimdekilere ikinci bir sınıf eklenir.",
    ],
    kavram: [
      kv(
        "Cümledeki tek bir sözcüğü renklendireceksin. Anlam ya da önem katmıyor. Hangisi?",
        "span",
        {
          div: "div satırı böler ve sözcüğü alt satıra atar.",
          section: "section bir sayfa bölümüdür.",
          p: "Paragraf cümlenin içine konmaz.",
        },
        "span satır içi, anlamsız bir gruplayıcıdır.",
        "Satırı bölmeyen kapsayıcı hangisi?",
      ),
      kv(
        "On ürün kartına aynı görünümü vereceksin. Ne kullanırsın?",
        "Hepsine aynı class",
        {
          "Hepsine aynı id": "id sayfada tek olmalıdır.",
          "Her karta ayrı id ve ayrı kural": "Aynı kural on kez yazılır.",
          "Kartları ayrı sayfalara koymak": "Gerek yok.",
        },
        "Sınıf yinelenebilir; kural bir kez yazılır.",
        "Hangi ad birden çok öğede kullanılabilir?",
      ),
      kv(
        'class="kart buyuk" yazan öğe kaç sınıf taşır?',
        "İki: kart ve buyuk",
        {
          "Bir: “kart buyuk”": "Boşluk sınıfları ayırır.",
          "Hiç; boşluk yazım hatasıdır": "Boşlukla ayırmak doğru yazımdır.",
          "Bir: yalnız kart": "Boşluktan sonraki de sınıftır.",
        },
        "Boşluk ayırıcıdır; bir öğe birçok sınıf alabilir.",
        "Boşluk ne işe yarar?",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 2, 5);
        const b = int(r, 1, 4);
        return {
          s: "Kaç öğe hem urun hem yeni sınıfını taşır?",
          html: `${Array.from({ length: a }, (_, i) => `<p class="urun">Ürün ${i + 1}</p>`).join("\n")}\n${Array.from({ length: b }, (_, i) => `<p class="urun yeni">Yeni ${i + 1}</p>`).join("\n")}\n<p class="yeni">Duyuru</p>`,
          a: "Öğe sayısı",
          o: [".urun.yeni", "say", b],
          n: `İki sınıfı birden taşıyan ${b} paragraf var; duyuru yalnız yeni sınıfındadır.`,
          i: "İki adı da taşıyanları ara.",
          t: [[b + 1, "Son paragrafta urun sınıfı yok."]],
        };
      },
      (r) => {
        const n = int(r, 1, 4);
        const h = int(r, 20, 40);
        return {
          s: "Son div'in üst kenarı sayfanın kaç piksel altında başlar? (body'nin 8 piksel dış boşluğu var.)",
          html: `${Array.from({ length: n }, () => "<div>Kutu</div>").join("\n")}\n<div class="son">Son</div>`,
          css: `div {\n  height: ${h}px;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: [".son", "y", 8 + n * h],
          n: `div'ler alt alta dizilir: 8 + ${n} × ${h} = ${8 + n * h}.`,
          i: "div satırı kaplar; hepsi alt alta durur.",
          t: [[8, "span olsalardı yan yana dururlardı."]],
        };
      },
      (r) => {
        const g = int(r, 20, 50) * 10;
        return {
          s: "İçteki div kaç piksel genişliktedir?",
          html: '<div class="dis">\n  <div class="ic">İç</div>\n</div>',
          css: `.dis {\n  width: ${g}px;\n}`,
          a: "Genişlik (piksel)",
          o: [".ic", "g", g],
          n: `div, içinde bulunduğu kutunun genişliğini doldurur: ${g}.`,
          i: "Blok öğe neyin genişliğini kaplar?",
          t: [[584, "Bu body'nin içi; iç div dıştakinin içindedir."]],
        };
      },
    ],
    bosluk: [
      bh(
        "Paragraf iki sınıf taşısın: kart ve yeni.",
        '<p ___="kart yeni">Duyuru</p>',
        [["class"]],
        [[".kart.yeni", "say", 1]],
        "Sınıflar tek bir class niteliğine boşlukla ayrılarak yazılır.",
        "“Sınıf” sözcüğünün İngilizcesi.",
        [[0, ["id"], "id boşluk içeremez ve tek bir addır."]],
      ),
      bh(
        "Yalnız “3” sözcüğünü grupla; satır bölünmesin.",
        "<p>Sepette <___>3</___> ürün var.</p>",
        [["span"], ["span"]],
        [["p > span", "metin", "3"]],
        "span satır içi gruplayıcıdır.",
        "Satır içi, anlamsız kapsayıcı.",
        [[0, ["div"], "div paragrafı böler."]],
      ),
      bh(
        "Kutuya tek olan bir ad ver.",
        '<div ___="sepet">Sepet boş</div>',
        [["id"]],
        [["#sepet", "say", 1]],
        "id sayfada tek bir öğenin adıdır.",
        "“Kimlik” sözcüğünün kısaltması.",
        [[0, ["class"], "class yinelenebilen addır."]],
      ),
    ],
    kaynaklar: [
      html("Elements/div", "div öğesi"),
      mdn("Web/HTML/Reference/Global_attributes/class", "class niteliği"),
    ],
  }),
);
