/** W25 Çağdaş CSS (0.9.6): değişkenler, dönüşüm, animasyon, koyu tema, erişilebilir CSS, bütün bir sayfa. */
import {
  bc,
  bolum,
  css,
  ders,
  dersler,
  int,
  kv,
  mdn,
  ogren,
  ornek,
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("w25-css-degiskenleri", {
    neden:
      "Marka rengi 60 yerde yazılıysa değiştirmek yarım gün sürer. Bir değişkende duruyorsa tek satırdır.",
    nerede: "Tema, tasarım sistemi, bileşen ayarları.",
    hedefler: [
      "Özel özellik tanımlar ve var() ile kullanır.",
      "Değişkeni bir bölümde ya da öğede değiştirir.",
    ],
    on: ["w20-ozel-degerler", "w21-renk-bicimleri"],
    sure: 30,
    zorluk: 3,
    giris: [
      ornek(
        "Tanımla ve kullan",
        "Değişken adı iki tireyle başlar. :root (html öğesi) içinde tanımlanan değer devralınarak bütün sayfaya ulaşır. var() değeri okur.",
        [
          "<h1>Çınar</h1>\n<button>Başvur</button>",
          ":root {\n  --ana: rgb(23, 83, 27);\n  --bosluk: 12px;\n}\nh1 {\n  color: var(--ana);\n}\nbutton {\n  padding: var(--bosluk);\n  color: white;\n  background-color: var(--ana);\n}",
        ],
        [
          ["h1", "color", "rgb(23, 83, 27)"],
          ["button", "padding-left", "12px"],
        ],
      ),
      ornek(
        "Bir bölümde değiştirmek",
        "Değişken devralınır ve basamaklanır. Bir öğede yeniden tanımlanırsa o öğe ve içindekiler yeni değeri görür; kuralı yinelemeye gerek kalmaz.",
        [
          '<p class="kutu a">Bilgi</p>\n<p class="kutu uyari">Uyarı</p>',
          ".kutu {\n  --renk: rgb(26, 90, 168);\n  padding: 8px;\n  border-left: 6px solid var(--renk);\n}\n.uyari {\n  --renk: rgb(163, 32, 32);\n}",
        ],
        [
          [".a", "border-left-color", "rgb(26, 90, 168)"],
          [".uyari", "border-left-color", "rgb(163, 32, 32)"],
        ],
      ),
      bolum(
        "Yedek değer ve hesap",
        "var(--bosluk, 16px), değişken tanımlı değilse 16 pikseli kullanır. Değişken calc() içinde de kullanılır: calc(var(--bosluk) * 2). Birimsiz sayıya birim eklemek için çarp: calc(var(--n) * 1px).",
      ),
    ],
    ayrinti: [
      bolum(
        "Adlandırma",
        "Değerin kendisini değil görevini yaz: --yesil yerine --ana-renk. Büyük projelerde iki katman kurulur: ham değerler (--yesil-700) ve görevler (--dugme-zemini: var(--yesil-700)). Tema değişince yalnız ikinci katman değişir.",
      ),
      bolum(
        "Geçersiz değer",
        "color: var(--olcu) içinde --olcu 20px ise bildirim yazılırken değil, hesaplanırken geçersiz olur. Tarayıcı bir önceki color kuralına dönmez; devralınan ya da ilk değeri kullanır. Beklenmedik siyah yazının sık nedeni budur. Medya sorgusunun koşulunda var() kullanılamaz.",
      ),
    ],
    terimler: [
      [
        "özel özellik",
        "custom property",
        "Adı -- ile başlayan, değeri senin belirlediğin özellik.",
      ],
      ["yedek değer", "fallback", "Değişken yoksa kullanılacak değer."],
      [
        "tasarım değişkeni",
        "design token",
        "Renk, boşluk gibi ortak kararların adlı değeri.",
      ],
    ],
    hatalar: [
      [
        "color: --ana yazmak.",
        "Değişken var() olmadan okunmaz.",
        "color: var(--ana) yaz.",
      ],
      [
        "Değişkeni bir bileşenin içinde tanımlayıp dışarıda kullanmak.",
        "Devralma yalnız aşağı doğrudur.",
        "Ortak değerleri :root içinde tanımla.",
      ],
    ],
    gercek: [
      "PraxByte'ın koyu ve açık görünümü de aynı değişkenlerin iki ayrı değer takımıyla kurulur.",
    ],
    kavram: [
      kv(
        "Değişken nasıl okunur?",
        "var(--ana)",
        {
          "--ana": "Bu yalnız addır.",
          $ana: "Bu başka araçların yazımıdır.",
          "get(--ana)": "Böyle bir CSS işlevi yoktur.",
        },
        "var() içine ad, istenirse virgülle yedek yazılır.",
        "Üç harfli işlev.",
      ),
      kv(
        ":root'ta --r: green, .kart'ta --r: blue. .kart içindeki p, color: var(--r) kullanıyor. Rengi ne olur?",
        "Mavi",
        {
          Yeşil: "En yakın üst öğedeki tanım geçerlidir.",
          Siyah: "Değişken tanımlı.",
          "Hata oluşur": "Yeniden tanımlamak geçerlidir.",
        },
        "Değer .kart'tan devralınır.",
        "p, değeri en yakın kimden alır?",
      ),
      kv(
        "var(--aralik, 10px) neden kullanılır?",
        "--aralik tanımlı değilse 10px olsun diye",
        {
          "İki değer toplansın diye": "Toplama calc() ile yapılır.",
          "En büyüğü seçilsin diye": "Bunun için max() vardır.",
          "Dört kenara verilsin diye": "Virgül kenar ayırmaz.",
        },
        "İkinci değer yedektir.",
        "Değişken yoksa ne olur?",
      ),
    ],
    olcu: [
      (r) => {
        const b = int(r, 4, 16);
        const k = int(r, 2, 4);
        return {
          s: "Sol iç boşluk kaç pikseldir?",
          html: '<p class="k">Metin</p>',
          css: `:root {\n  --bosluk: ${b}px;\n}\n.k {\n  padding-left: calc(var(--bosluk) * ${k});\n}`,
          a: "Sol iç boşluk (piksel)",
          o: [".k", "padding-left", b * k],
          n: `${b} × ${k} = ${b * k}.`,
          i: "Değişkeni yerine koy, sonra çarp.",
          t: [[b, "Çarpmayı da yap."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 14, 20), int(r, 22, 32)];
        return {
          s: "Kart içindeki paragrafın yazı boyutu kaç pikseldir?",
          html: '<p>Dışarıda</p>\n<div class="kart"><p class="i">İçeride</p></div>',
          css: `:root {\n  --boy: ${a}px;\n}\n.kart {\n  --boy: ${b}px;\n}\np {\n  font-size: var(--boy);\n}`,
          a: "Yazı boyutu (piksel)",
          o: [".i", "font-size", b],
          n: `En yakın tanım .kart'taki ${b}.`,
          i: "Değişkeni en yakın hangi üst öğe tanımlıyor?",
          t: [[a, "Bu dışarıdaki paragrafın boyutu."]],
        };
      },
      (r) => {
        const y = int(r, 5, 30);
        const d = int(r, 31, 60);
        const var_ = int(r, 0, 1) === 1;
        return {
          s: "Kutunun sol dış boşluğu kaç pikseldir?",
          html: '<p class="k">Metin</p>',
          css: `:root {\n  --${var_ ? "aralik" : "ara"}: ${d}px;\n}\n.k {\n  margin-left: var(--aralik, ${y}px);\n}`,
          a: "Sol dış boşluk (piksel)",
          o: [".k", "margin-left", var_ ? d : y],
          n: var_
            ? `--aralik tanımlı: ${d}. Yedek kullanılmaz.`
            : `Tanımlanan ad --ara; --aralik yok. Yedek değer ${y} kullanılır.`,
          i: "Tanımlanan ad ile okunan adı harf harf karşılaştır.",
          t: [[var_ ? y : d, "Değişkenin adına dikkat et."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Yazı rengini değişkenden al.",
        "<p>Metin</p>",
        ":root {\n  --ana: rgb(23, 83, 27);\n}\np {\n  color: ___(--ana);\n}",
        [["var"]],
        [["p", "color", "rgb(23, 83, 27)"]],
        "var() değişkenin değerini okur.",
        "“Değişken” (variable) sözcüğünün ilk üç harfi.",
        [[0, ["calc"], "calc hesap yapar, değişkeni kendi başına okumaz."]],
      ),
      bc(
        "Değişkeni tanımla.",
        "<p>Metin</p>",
        ":root {\n  ___: 24px;\n}\np {\n  font-size: var(--boy);\n}",
        [["--boy"]],
        [["p", "font-size", "24px"]],
        "Tanımda ad, okunduğu gibi iki tireyle yazılır.",
        "var() içindeki adın aynısı.",
        [[0, ["boy", "-boy"], "Ad iki tireyle başlamalı."]],
      ),
      bc(
        "Yalnız .uyari kutusunda renk değişsin; kenarlık kuralını yineleme.",
        '<p class="kutu uyari">Dikkat</p>',
        ".kutu {\n  --renk: rgb(26, 90, 168);\n  border: 2px solid var(--renk);\n}\n.uyari {\n  ___: rgb(163, 32, 32);\n}",
        [["--renk"]],
        [[".uyari", "border-top-color", "rgb(163, 32, 32)"]],
        "Değişkeni yeniden tanımlamak onu kullanan kuralları da değiştirir.",
        "Kuralın okuduğu ad.",
        [[0, ["renk"], "Ad iki tireyle başlamalı."]],
      ),
    ],
    kaynaklar: [
      mdn(
        "Web/CSS/Guides/Cascading_variables/Using_custom_properties",
        "Özel özellikler",
      ),
      css("Values/var", "var()"),
    ],
  }),
  ders("w25-donusumler", {
    neden:
      "Kartı üzerine gelince biraz büyütmek için width'i değiştirirsen komşular kayar. transform öğeyi yerinden oynatmadan çizimini değiştirir.",
    nerede: "Kart vurgusu, açılır ok, yana kayan menü, ortalama.",
    hedefler: [
      "Kaydırma, büyütme ve döndürmeyi yazar, yerleşime etkisini söyler.",
      "Dönüşümlerin sırasının sonucu değiştirdiğini açıklar.",
    ],
    on: ["w06-gecis-ve-hareket"],
    sure: 30,
    zorluk: 3,
    giris: [
      ornek(
        "Kaydır, büyüt, döndür",
        "translate kaydırır, scale büyütür, rotate döndürür. Öğenin yerleşimdeki yeri eski hâlinde kalır; yalnız görüntüsü değişir.",
        [
          '<div class="a">Kaydı</div>\n<div class="b">Büyüdü</div>\n<div class="c">Komşu</div>',
          "div {\n  width: 100px;\n  height: 40px;\n  background-color: rgb(223, 240, 224);\n}\n.a {\n  transform: translate(50px, 0);\n}\n.b {\n  transform: scale(1.5);\n}",
        ],
        [
          [".a", "x", 58],
          [".b", "g", 150],
          [".c", "y", 88],
        ],
      ),
      ornek(
        "Kendi boyunun yüzdesi",
        "translate içindeki yüzde öğenin kendi ölçüsüne bakar. Bu, boyutunu bilmediğin bir öğeyi ortalamanın bilinen yoludur: köşesini ortaya koy, kendi yarısı kadar geri çek.",
        [
          '<div class="k"><div class="o">Orta</div></div>',
          ".k {\n  position: relative;\n  width: 300px;\n  height: 120px;\n}\n.o {\n  position: absolute;\n  top: 50%;\n  left: 50%;\n  width: 80px;\n  height: 40px;\n  transform: translate(-50%, -50%);\n}",
        ],
        [
          [".o", "x", 118],
          [".o", "y", 48],
        ],
      ),
      bolum(
        "Tek tek yazım",
        "translate, scale ve rotate ayrı özellikler olarak da yazılabilir: scale: 1.1. Böylece birini değiştirirken ötekini yinelemek gerekmez.",
      ),
    ],
    ayrinti: [
      ornek(
        "Sıra önemlidir",
        "Kaydırıp büyütmek ile büyütüp kaydırmak aynı değildir. İşlevler soldan sağa, her biri bir öncekinin oluşturduğu eksende uygulanır: scale(2) translate(20px) sonucunda kayma da ikiye katlanır.",
        [
          '<div class="a"></div>\n<div class="b"></div>',
          "div {\n  width: 40px;\n  height: 20px;\n  background-color: rgb(246, 201, 69);\n  transform-origin: 0 0;\n}\n.a {\n  transform: translate(20px) scale(2);\n}\n.b {\n  transform: scale(2) translate(20px);\n}",
        ],
        [
          [".a", "x", 28],
          [".b", "x", 48],
        ],
      ),
      bolum(
        "Dönme noktası ve yan etkiler",
        "transform-origin sabit kalan noktayı belirler; ilk değeri merkezdir. transform verilen öğe yeni bir yığın bağlamı açar ve içindeki position: fixed öğeler artık ekrana değil ona göre yerleşir.",
      ),
    ],
    terimler: [
      [
        "dönüşüm",
        "transform",
        "Öğenin çizimini kaydıran, büyüten ya da döndüren özellik.",
      ],
      [
        "dönüşüm merkezi",
        "transform-origin",
        "Dönüşüm sırasında sabit kalan nokta.",
      ],
      ["kaydırma", "translate", "Öğeyi yerleşimi değiştirmeden öteleme."],
    ],
    hatalar: [
      [
        "İki ayrı transform satırı yazmak.",
        "İkincisi ilkini siler; ikisi birleşmez.",
        "Tek satırda yan yana yaz ya da scale ve rotate özelliklerini ayrı kullan.",
      ],
      [
        "Satır içi öğeye transform vermek.",
        "display: inline olan öğede işlemez.",
        "inline-block yap.",
      ],
    ],
    gercek: [
      "Açılır menünün oku, menü açılınca rotate(180deg) ile döndürülür; ikinci bir simge dosyası gerekmez.",
    ],
    kavram: [
      kv(
        "scale(1.2) verilen kartın altındaki paragraf aşağı kayar mı?",
        "Hayır",
        {
          "Evet, %20 kadar": "Yerleşim dönüşümden önceki ölçüyü kullanır.",
          "Evet, kart kadar": "Yerleşim değişmez.",
          "Yalnız flex içinde": "Hiçbir yerleşimde kaydırmaz.",
        },
        "Dönüşüm yalnız çizimi etkiler.",
        "Yerleşim mi, görüntü mü değişir?",
      ),
      kv(
        "transform: rotate(10deg); ardından transform: scale(2); yazıldı. Sonuç?",
        "Yalnız iki kat büyür",
        {
          "Döner ve büyür": "İkinci bildirim ilkinin yerine geçer.",
          "Yalnız döner": "Sonra yazılan geçerlidir.",
          "Hiçbiri olmaz": "Son bildirim geçerlidir.",
        },
        "Aynı özellik iki kez yazılırsa sonuncusu kalır.",
        "Aynı özellik iki kez yazılınca ne olur?",
      ),
      kv(
        "translate(-50%, 0) içindeki %50 neyin yarısıdır?",
        "Öğenin kendi genişliğinin",
        {
          "Üst öğenin genişliğinin": "left: 50% öyle çalışır.",
          Pencerenin: "Pencere birimi vw'dir.",
          "Yazı boyutunun": "O em'dir.",
        },
        "Bu yüzden ortalamada işe yarar.",
        "left ile translate farklı ölçülere bakar.",
      ),
    ],
    olcu: [
      (r) => {
        const x = int(r, 1, 15) * 10;
        const m = int(r, 0, 5) * 10;
        return {
          s: "Kutunun ekrandaki sol kenarı kaç piksel uzaktadır? (body'nin 8 piksel dış boşluğu var.)",
          html: '<div class="k">Kutu</div>',
          css: `.k {\n  width: 100px;\n  margin-left: ${m}px;\n  transform: translateX(${x}px);\n}`,
          a: "Soldan uzaklık (piksel)",
          o: [".k", "x", 8 + m + x],
          n: `8 + ${m} + ${x} = ${8 + m + x}.`,
          i: "Dış boşluğu ve kaymayı topla.",
          t: [[8 + m, "Kaymayı da ekle."]],
        };
      },
      (r) => {
        const h = int(r, 3, 8) * 10;
        const x = int(r, 2, 9) * 10;
        return {
          s: "Komşunun üst kenarı kaç piksel aşağıdadır? (body'nin 8 piksel dış boşluğu var.)",
          html: '<div class="a">Kayan</div>\n<div class="b">Komşu</div>',
          css: `div {\n  height: ${h}px;\n}\n.a {\n  transform: translateY(${x}px);\n}`,
          a: "Üstten uzaklık (piksel)",
          o: [".b", "y", 8 + h],
          n: `Dönüşüm yerleşimi değiştirmez: 8 + ${h} = ${8 + h}.`,
          i: "Komşu, kutunun yeni yerini görür mü?",
          t: [[8 + h + x, "Kayan kutu komşuyu itmez."]],
        };
      },
      (r) => {
        const w = int(r, 4, 20) * 10;
        const k = pick(r, [0.5, 1.5, 2]);
        return {
          s: "Kutu ekranda kaç piksel genişlikte görünür?",
          html: '<div class="k">Kutu</div>',
          css: `.k {\n  width: ${w}px;\n  transform: scale(${k});\n}`,
          a: "Görünen genişlik (piksel)",
          o: [".k", "g", w * k],
          n: `${w} × ${k} = ${w * k}.`,
          i: "Genişliği oranla çarp.",
          t: [[w, "Bu yerleşimdeki genişlik; görüneni soruyoruz."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Kutuyu yerleşimi bozmadan 30 piksel sağa kaydır.",
        '<div class="k">Kutu</div>',
        ".k {\n  transform: ___(30px);\n}",
        [["translate", "translateX"]],
        [[".k", "x", 38]],
        "translate kaydırır.",
        "“Ötelemek” anlamındaki İngilizce sözcük (çeviri anlamı da vardır).",
        [[0, ["move", "scale"], "Kaydırma işlevinin adı bu değil."]],
      ),
      bc(
        "Kutu iki kat büyük görünsün.",
        '<div class="k"></div>',
        ".k {\n  width: 50px;\n  height: 20px;\n  transform: ___(2);\n}",
        [["scale"]],
        [[".k", "g", 100]],
        "scale çizimi oranla büyütür.",
        "“Ölçek” sözcüğünün İngilizcesi.",
        [[0, ["zoom", "size"], "Dönüşüm işlevinin adı bu değil."]],
      ),
      bc(
        "Büyürken sol üst köşe yerinde kalsın.",
        '<div class="k"></div>',
        ".k {\n  width: 50px;\n  height: 20px;\n  transform: scale(2);\n  transform-___: 0 0;\n}",
        [["origin"]],
        [[".k", "x", 8]],
        "transform-origin sabit kalan noktadır.",
        "“Köken” sözcüğünün İngilizcesi.",
      ),
    ],
    kaynaklar: [
      css("Properties/transform", "transform"),
      css("Properties/transform-origin", "transform-origin"),
    ],
  }),
  ders("w25-animasyonlar", {
    neden:
      "Geçiş iki durum arasındadır. Yükleniyor işareti gibi kendi başına dönen ya da birkaç adımı olan hareket için animasyon gerekir.",
    nerede: "Yükleniyor göstergesi, bildirim, dikkat çekme.",
    hedefler: [
      "@keyframes ile adımları tanımlar ve öğeye bağlar.",
      "Hareketi azaltmak isteyen kullanıcıya uyar.",
    ],
    on: ["w25-donusumler"],
    sure: 30,
    zorluk: 3,
    giris: [
      ornek(
        "Adımları yaz, öğeye bağla",
        "@keyframes hareketin karelerini tanımlar; animation bir ada, süreye ve yineleme sayısına bağlar. Aşağıdaki gösterge 1 saniyede bir tur atar.",
        [
          '<div class="y" role="status" aria-label="Yükleniyor"></div>',
          "@keyframes don {\n  to {\n    transform: rotate(360deg);\n  }\n}\n.y {\n  width: 40px;\n  height: 40px;\n  border: 5px solid rgb(221, 221, 221);\n  border-top-color: rgb(23, 83, 27);\n  border-radius: 50%;\n  animation: don 1s linear infinite;\n}",
        ],
        [
          [".y", "animation-name", "don"],
          [".y", "animation-duration", "1s"],
          [".y", "animation-iteration-count", "infinite"],
        ],
      ),
      bolum(
        "Kısa yazımın parçaları",
        "animation: ad süre hız-eğrisi gecikme yineleme yön doldurma. Yazılan ilk zaman süre, ikincisi gecikmedir.",
        tablo(
          ["Özellik", "Örnek", "Anlamı"],
          ["animation-duration", "300ms", "Bir turun süresi"],
          ["animation-delay", "1s", "Başlamadan bekleme"],
          ["animation-iteration-count", "3", "Kaç kez yineleneceği"],
          ["animation-direction", "alternate", "Her turda yön değiştirme"],
          ["animation-fill-mode", "forwards", "Bitince son karede kalma"],
        ),
      ),
      ornek(
        "Hareketi azalt",
        "Büyük hareketler bazı insanlarda baş dönmesi ve bulantı yapar. İşletim sisteminde “hareketi azalt” seçen kullanıcıya hareketi kapat ya da solmaya çevir. En güvenlisi, hareketi yalnız izin varken eklemektir.",
        [
          '<div class="k">Bildirim</div>',
          "@keyframes gel {\n  from {\n    transform: translateX(100px);\n  }\n}\n@media (prefers-reduced-motion: no-preference) {\n  .k {\n    animation: gel 400ms ease-out;\n  }\n}",
        ],
        [[".k", "say", 1]],
      ),
    ],
    ayrinti: [
      bolum(
        "Akıcı kalması için",
        "transform ve opacity değiştirmek ucuzdur; tarayıcı yerleşimi yeniden hesaplamaz. width, top ya da margin değiştirmek her karede yerleşimi hesaplatır ve zayıf bilgisayarda takılır.",
      ),
      bolum(
        "Süre ve sayı",
        "Arayüz hareketleri 150-300 milisaniye arasında olmalı; daha uzunu bekletir. Beş saniyeden uzun süren ve kendiliğinden başlayan hareketi durdurma yolu verilmelidir. Saniyede üçten fazla yanıp sönen öğe kullanma; nöbet tetikleyebilir.",
      ),
    ],
    terimler: [
      ["ana kare", "keyframe", "Hareketin belirli bir anındaki görünüm."],
      [
        "hız eğrisi",
        "easing",
        "Hareketin başta ve sonda hızlanıp yavaşlaması.",
      ],
      [
        "doldurma",
        "fill mode",
        "Animasyon öncesinde ve sonrasında geçerli olan görünüm.",
      ],
    ],
    hatalar: [
      [
        "Animasyon bitince öğenin başa döndüğüne şaşırmak.",
        "Bittikten sonra kareler etkisizdir.",
        "animation-fill-mode: forwards ver ya da son durumu öğenin kendi kuralına yaz.",
      ],
      [
        "@keyframes adını yanlış yazmak.",
        "Hata iletisi çıkmaz, hareket olmaz.",
        "Adları karşılaştır.",
      ],
    ],
    gercek: [
      "İçerik beklenirken görülen gri, hafifçe parlayan kutular (iskelet ekran) sonsuz yinelenen bir arka plan animasyonudur.",
    ],
    kavram: [
      kv(
        "Geçiş yerine animasyon ne zaman gerekir?",
        "Hareket kendiliğinden yinelenecekse",
        {
          "Üzerine gelince renk değişecekse": "Bunun için transition yeter.",
          "Renk tek ise": "Hareketle ilgisi yok.",
          "Öğe resimse": "Öğenin türü önemsiz.",
        },
        "Geçiş bir durum değişimi bekler; animasyon kendi başlar.",
        "Kendi başlayan hangisi?",
      ),
      kv(
        "animation: gel 2s 1s; Hareket ne zaman biter?",
        "3 saniye sonra",
        {
          "1 saniye sonra": "İkinci zaman gecikmedir.",
          "2 saniye sonra": "Önce 1 saniye beklenir.",
          "Hiç bitmez": "infinite yazılmamış.",
        },
        "1 saniye bekler, 2 saniye sürer.",
        "İlk zaman süre, ikincisi gecikme.",
      ),
      kv(
        "prefers-reduced-motion: reduce kullanıcı hakkında ne söyler?",
        "Az hareket istediğini",
        {
          "Bilgisayarının yavaş olduğunu": "Hızla ilgisi yoktur.",
          "Koyu tema istediğini": "O prefers-color-scheme'dir.",
          "Fare kullanmadığını": "O pointer sorgusudur.",
        },
        "İşletim sistemindeki erişilebilirlik seçiminden gelir.",
        "Sorgunun adını çevir.",
      ),
    ],
    olcu: [
      (r) => {
        const x = int(r, 2, 15) * 10;
        return {
          s: "Animasyon duraklatılmış ve tam başında. Kutunun sol kenarı kaç piksel uzaktadır? (body'nin 8 piksel dış boşluğu var.)",
          html: '<div class="k">Kutu</div>',
          css: `@keyframes gel {\n  from {\n    transform: translateX(${x}px);\n  }\n}\n.k {\n  width: 100px;\n  animation: gel 2s paused;\n}`,
          a: "Soldan uzaklık (piksel)",
          o: [".k", "x", 8 + x],
          n: `Başlangıç karesi (from) geçerlidir: 8 + ${x} = ${8 + x}.`,
          i: "Başta hangi kare gösterilir?",
          t: [[8, "Bu hareketin sonundaki yer."]],
        };
      },
      (r) => {
        const w = int(r, 5, 15) * 10;
        const p = pick(r, [25, 50, 75]);
        const s = 100 * 4;
        return {
          s: `Doğrusal ilerleyen animasyon %${p} anında duraklatıldı. Kutu kaç piksel genişliktedir?`,
          html: '<div class="k"></div>',
          css: `@keyframes buyu {\n  from {\n    width: ${w}px;\n  }\n  to {\n    width: ${w + s}px;\n  }\n}\n.k {\n  height: 20px;\n  animation: buyu 4s linear -${(4 * p) / 100}s paused;\n}`,
          a: "Genişlik (piksel)",
          o: [".k", "g", w + (s * p) / 100],
          n: `Fark ${s}; ${s} × ${p} ÷ 100 = ${(s * p) / 100}. ${w} + ${(s * p) / 100} = ${w + (s * p) / 100}. Eksi gecikme, hareketi ilerlemiş başlatır.`,
          i: "Başlangıç ile bitiş farkının yüzdesini al.",
          t: [
            [
              ((w + s) * p) / 100,
              "Yüzde, farka uygulanır; başlangıca eklenir.",
            ],
          ],
        };
      },
      (r) => {
        const s = int(r, 2, 9);
        const g = int(r, 1, 4);
        return {
          s: "Animasyonun süresi (gecikme değil) kaç saniyedir?",
          html: '<div class="k">Kutu</div>',
          css: `@keyframes sol {\n  to {\n    opacity: 0.2;\n  }\n}\n.k {\n  animation: sol ${s}s ease ${g}s 3;\n}`,
          a: "Süre (saniye)",
          o: [".k", "animation-duration", s],
          n: `Yazılan ilk zaman süredir: ${s}. İkincisi (${g}) gecikme, 3 ise yineleme sayısıdır.`,
          i: "İki zamandan ilkine bak.",
          t: [
            [g, "Bu gecikme."],
            [3 * s, "Bu üç turun toplamı."],
          ],
        };
      },
    ],
    bosluk: [
      bc(
        "Hareketi tanımlayan kuralı tamamla.",
        '<div class="k">Kutu</div>',
        "@___ don {\n  to {\n    transform: rotate(1turn);\n  }\n}\n.k {\n  animation: don 1s;\n}",
        [["keyframes"]],
        [[".k", "canlandirma", 1]],
        "@keyframes kareleri tanımlar.",
        "“Ana kareler”.",
        [[0, ["animation", "frames"], "Kuralın adı bu değil."]],
      ),
      bc(
        "Hareket durmadan yinelensin.",
        '<div class="k">Kutu</div>',
        "@keyframes a {\n  to {\n    opacity: 0.5;\n  }\n}\n.k {\n  animation: a 1s ___;\n}",
        [["infinite"]],
        [[".k", "animation-iteration-count", "infinite"]],
        "infinite sınırsız yineler.",
        "“Sonsuz” sözcüğünün İngilizcesi.",
        [[0, ["loop", "repeat"], "CSS'de bu sözcük kullanılmaz."]],
      ),
      bc(
        "Kutu, hareket başlamadan önce ilk karede beklesin.",
        '<div class="k"></div>',
        "@keyframes a {\n  from {\n    width: 40px;\n  }\n}\n.k {\n  width: 200px;\n  height: 10px;\n  animation: a 1s 100s;\n  animation-fill-mode: ___;\n}",
        [["backwards", "both"]],
        [[".k", "g", 40]],
        "backwards gecikme süresince ilk kareyi uygular; both iki ucu da kapsar.",
        "“Geriye doğru”.",
        [[0, ["forwards"], "forwards bitişten sonrasını ayarlar."]],
      ),
    ],
    kaynaklar: [
      mdn("Web/CSS/Guides/Animations/Using", "Animasyon kullanmak"),
      css("At-rules/@media/prefers-reduced-motion", "prefers-reduced-motion"),
    ],
  }),
  ders("w25-koyu-tema", {
    neden:
      "Koyu tema renkleri tersine çevirmek değildir. Doğru kurulunca iki değişken takımıyla biter; yanlış kurulunca her öğe için ikinci bir kural yazılır.",
    nerede: "Uygulamalar, belgeler, gece okunan her sayfa.",
    hedefler: [
      "Sistemin renk tercihini okur ve değişkenleri değiştirir.",
      "Kullanıcının seçimini sistem tercihinin üstünde tutar.",
    ],
    on: ["w25-css-degiskenleri", "w24-mobil-oncelikli"],
    sure: 30,
    zorluk: 3,
    giris: [
      ornek(
        "Değişkenleri değiştir, kuralları değil",
        "Bileşenler yalnız değişken kullanır. Tema, değişkenlerin değerini değiştirir. Aşağıda koyu tema bir nitelikle açılmıştır; JavaScript yalnız bu niteliği değiştirir.",
        [
          '<div class="sayfa" data-tema="koyu">\n  <h2>Bugün</h2>\n  <p>Üç görev kaldı.</p>\n</div>',
          ".sayfa {\n  --zemin: rgb(255, 255, 255);\n  --yazi: rgb(27, 31, 27);\n  padding: 16px;\n  background-color: var(--zemin);\n  color: var(--yazi);\n}\n.sayfa[data-tema='koyu'] {\n  --zemin: rgb(20, 26, 20);\n  --yazi: rgb(232, 238, 232);\n}",
        ],
        [
          [".sayfa", "background-color", "rgb(20, 26, 20)"],
          ["p", "color", "rgb(232, 238, 232)"],
        ],
      ),
      bolum("Sistemin tercihi", [
        "@media (prefers-color-scheme: dark) kullanıcının işletim sisteminde koyu görünümü seçtiğini söyler. Değişkenleri bu sorgunun içinde yeniden tanımlarsın.",
        "color-scheme: light dark satırı, kaydırma çubuğu ve form alanları gibi tarayıcının çizdiği parçaların da uymasını sağlar.",
      ]),
      bolum(
        "Üç seçenek sun",
        "Açık, koyu ve “sistemle aynı”. Kullanıcı elle seçerse sistem tercihi ezilir. Seçim saklanır ve sayfa çizilmeden önce uygulanır; yoksa her açılışta kısa bir beyaz parlama görülür.",
      ),
    ],
    ayrinti: [
      bolum(
        "Koyu temada renk seçimi",
        "Açık temanın renklerini aynen taşımak yerine her birini yeniden seç.",
        tablo(
          ["Konu", "Öneri"],
          [
            "Zemin",
            "Saf siyah yerine çok koyu bir ton; siyahta beyaz yazı göz alır",
          ],
          ["Vurgu rengi", "Açık temadakinin daha açık ve az doygun hâli"],
          ["Derinlik", "Gölge az görünür; yükselen yüzeyi biraz açık yap"],
          ["Karşıtlık", "İki temada da ayrı ayrı ölç"],
          ["Resimler", "Saydam zeminli koyu logo kaybolur; açık sürümünü koy"],
        ),
      ),
      ornek(
        "light-dark()",
        "color-scheme verilmiş öğede iki değeri tek satırda yazmayı sağlar: ilk değer açık, ikincisi koyu görünüm içindir.",
        [
          '<p class="k">Koyu görünüm</p>',
          ".k {\n  color-scheme: dark;\n  color: light-dark(rgb(27, 31, 27), rgb(232, 238, 232));\n  background-color: light-dark(rgb(255, 255, 255), rgb(20, 26, 20));\n}",
        ],
        [[".k", "color", "rgb(232, 238, 232)"]],
      ),
    ],
    terimler: [
      [
        "renk düzeni tercihi",
        "prefers-color-scheme",
        "Kullanıcının sistemde açık ya da koyu seçimi.",
      ],
      ["koyu tema", "dark mode", "Koyu zemin ve açık yazıdan oluşan görünüm."],
      [
        "yüzey",
        "surface",
        "Kart ya da panel gibi, zeminin üstünde duran alan.",
      ],
    ],
    hatalar: [
      [
        "filter: invert(1) ile bütün sayfayı ters çevirmek.",
        "Fotoğraflar negatif görünür, marka renkleri bozulur.",
        "Değişken takımı kullan.",
      ],
      [
        "Renkleri bileşenlerin içine doğrudan yazmak.",
        "Tema değişince o öğeler açık kalır.",
        "Bütün renkleri değişkenden al.",
      ],
    ],
    gercek: [
      "PraxByte koyu görünümle açılır; bütün renkleri tema dosyasındaki değişkenlerden okur ve açık görünümde yalnız o değerler değişir.",
    ],
    kavram: [
      kv(
        "Tema değişince hangisi değişmelidir?",
        "Değişkenlerin değerleri",
        {
          "Bütün bileşen kuralları": "Aynı kurallar iki kez yazılır.",
          "HTML'deki metinler": "Tema yalnız görünüştür.",
          "Sayfanın adresi": "Gerek yoktur.",
        },
        "Bileşen kuralları tek kopya kalır.",
        "En az yerde değişiklik nerede?",
      ),
      kv(
        "Kullanıcı sistemde koyu, sitede açık seçmiş. Site nasıl görünmeli?",
        "Açık",
        {
          Koyu: "Siteye özel seçim daha belirgindir.",
          "Yarı koyu": "Böyle bir karışım istenmedi.",
          "Her açılışta sorulmalı": "Seçim saklanmalı.",
        },
        "Daha belirgin ve yeni seçim geçerlidir.",
        "Hangi seçim siteye özel?",
      ),
      kv(
        "Koyu temada form alanları ve kaydırma çubuğu açık kaldı. Ne eksik?",
        "color-scheme",
        {
          "z-index": "Sıralamayla ilgisi yok.",
          "background-image": "Çubuğu etkilemez.",
          opacity: "Yalnız soldurur.",
        },
        "color-scheme tarayıcının kendi çizdiği parçaları da uyarlar.",
        "Tarayıcının çizdiği parçalar nasıl haberdar olur?",
      ),
    ],
    olcu: [
      (r) => {
        const a = int(r, 230, 255);
        const k = int(r, 10, 40);
        const koyu = int(r, 0, 1) === 1;
        return {
          s: "Zemin renginin yeşil değeri kaçtır?",
          html: `<div class="s"${koyu ? ' data-tema="koyu"' : ""}>Metin</div>`,
          css: `.s {\n  --z: rgb(250 ${a} 250);\n  background-color: var(--z);\n}\n.s[data-tema='koyu'] {\n  --z: rgb(15 ${k} 15);\n}`,
          a: "Yeşil (0-255)",
          o: [".s", "yesil", koyu ? k : a],
          n: koyu
            ? `data-tema="koyu" yazılı; değişken ${k} değerini taşır.`
            : `data-tema niteliği yok; ilk değer ${a} geçerlidir.`,
          i: "HTML'de data-tema var mı?",
          t: [[koyu ? a : k, "Hangi temanın açık olduğuna bak."]],
        };
      },
      (r) => {
        const n = int(r, 2, 6);
        const m = int(r, 1, 3);
        return {
          s: "Rengi değişkenden almayan, temaya uymayacak kaç kutu var?",
          html: `${Array.from({ length: n }, (_, i) => `<p class="iyi">Kutu ${i + 1}</p>`).join("\n")}\n${Array.from({ length: m }, (_, i) => `<p class="sabit">Kutu ${n + i + 1}</p>`).join("\n")}`,
          css: ":root {\n  --zemin: white;\n}\n.iyi {\n  background-color: var(--zemin);\n}\n.sabit {\n  background-color: #ffffff;\n}",
          a: "Uymayan kutu",
          o: [".sabit", "say", m],
          n: `.sabit sınıfında renk doğrudan yazılı: ${m} kutu beyaz kalır.`,
          i: "var() kullanmayan kuralı bul.",
          t: [[n, "Bunlar değişken kullanıyor."]],
        };
      },
      (r) => {
        const y = int(r, 200, 250);
        const k = int(r, 20, 60);
        const koyu = int(r, 0, 1) === 1;
        return {
          s: "Zemin renginin mavi değeri kaçtır?",
          html: '<p class="k">Metin</p>',
          css: `.k {\n  color-scheme: ${koyu ? "dark" : "light"};\n  background-color: light-dark(rgb(240 240 ${y}), rgb(20 20 ${k}));\n}`,
          a: "Mavi (0-255)",
          o: [".k", "mavi", koyu ? k : y],
          n: `color-scheme: ${koyu ? "dark" : "light"} olduğu için ${koyu ? "ikinci" : "ilk"} değer kullanılır: ${koyu ? k : y}.`,
          i: "light-dark içinde önce açık, sonra koyu yazılır.",
          t: [[koyu ? y : k, "color-scheme satırına yeniden bak."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Koyu temada zemin değişkenini değiştir.",
        '<div class="s" data-tema="koyu">Metin</div>',
        ".s {\n  --zemin: rgb(255, 255, 255);\n  background-color: var(--zemin);\n}\n.s[data-tema='koyu'] {\n  ___: rgb(20, 26, 20);\n}",
        [["--zemin"]],
        [[".s", "background-color", "rgb(20, 26, 20)"]],
        "Kural yinelenmez, yalnız değişken yeniden tanımlanır.",
        "Üstteki değişkenin adı.",
        [[0, ["zemin"], "Ad iki tireyle başlar."]],
      ),
      bc(
        "Form alanı ve kaydırma çubuğu da koyu çizilsin.",
        '<div class="s">Metin</div>',
        ".s {\n  ___: dark;\n}",
        [["color-scheme"]],
        [[".s", "color-scheme", "dark"]],
        "color-scheme tarayıcının hazır parçalarını uyarlar.",
        "“Renk düzeni”.",
        [[0, ["color", "theme"], "Bu ad doğru özellik değil."]],
      ),
      bc(
        "Açık görünümde lacivert, koyu görünümde açık mavi yazı kullan.",
        '<p class="k">Metin</p>',
        ".k {\n  color-scheme: dark;\n  color: ___(rgb(20, 40, 90), rgb(150, 190, 250));\n}",
        [["light-dark"]],
        [[".k", "color", "rgb(150, 190, 250)"]],
        "light-dark(açık, koyu) sırasıyla yazılır.",
        "“Açık” ve “koyu”, tireyle.",
        [[0, ["dark-light"], "Önce açık renk yazılır."]],
      ),
    ],
    kaynaklar: [
      css("At-rules/@media/prefers-color-scheme", "prefers-color-scheme"),
      css("Values/color_value/light-dark", "light-dark()"),
    ],
  }),
  ders("w25-erisilebilir-css", {
    neden:
      "Doğru HTML yazdıktan sonra tek bir CSS satırı (outline: none, display: none, küçük gri yazı) erişilebilirliği bozabilir.",
    nerede: "Her sayfanın teslim öncesi denetimi.",
    hedefler: [
      "Odak, karşıtlık, büyütme ve hareket ölçütlerini denetler.",
      "Görünen sıra ile okunan sırayı birlikte korur.",
    ],
    on: ["w14-erisilebilir-html", "w25-animasyonlar", "w22-gorunurluk"],
    sure: 30,
    zorluk: 3,
    giris: [
      ornek(
        "Görünen odak",
        "Klavyeyle gezen kişinin faresi odak çizgisidir. Tarayıcının çizgisi tasarıma uymuyorsa silmek yerine değiştir; çizgi her zeminde seçilmelidir.",
        [
          '<a class="b" href="#">Kurslar</a>',
          ".b:focus-visible {\n  outline: 3px solid rgb(26, 90, 168);\n  outline-offset: 3px;\n  border-radius: 4px;\n}",
        ],
        [[".b", "say", 1]],
      ),
      bolum(
        "CSS'nin denetim listesi",
        "Sağdaki sütun en az değeri verir; daha iyisi serbesttir.",
        tablo(
          ["Konu", "Ölçüt"],
          ["Olağan yazı karşıtlığı", "4,5 : 1"],
          ["Büyük yazı, simge, alan kenarlığı", "3 : 1"],
          [
            "Büyütme",
            "%200'de içerik kaybolmaz; 320 pikselde yana kaydırma olmaz",
          ],
          ["Dokunma hedefi", "En az 24 × 24 piksel, rahatı 44"],
          ["Hareket", "prefers-reduced-motion'a uyar"],
        ),
      ),
      ornek(
        "Metin aralığını büyüten kullanıcı",
        "Disleksisi olan kişi satır ve harf aralığını artırabilir. Sabit yükseklikli kutuda metin kesilir; min-height ile kutu büyür.",
        [
          '<div class="k">Etkinlik kaydı cuma günü kapanıyor. Kayıt için danışmaya uğra.</div>',
          ".k {\n  width: 200px;\n  min-height: 40px;\n  line-height: 30px;\n  letter-spacing: 2px;\n}",
        ],
        [[".k", "min-height", "40px"]],
      ),
    ],
    ayrinti: [
      bolum(
        "Sıra",
        "flex-direction: row-reverse, order ve grid yerleştirme görünen sırayı değiştirir. Tab tuşu ve ekran okuyucu HTML sırasını izler. İkisi ayrılınca odak ekranda zıplar. Anlamlı sıra HTML'de kurulmalıdır.",
      ),
      bolum(
        "Yüksek karşıtlık kipi",
        "Windows'un karşıtlık temalarında zemin renkleri ve gölgeler kaldırılır. Sınırı yalnız gölgeyle belli olan düğme kaybolur. Saydam bir kenarlık (border: 1px solid transparent) bu kipte kendiliğinden görünür olur.",
      ),
    ],
    terimler: [
      [
        "odak göstergesi",
        "focus indicator",
        "Klavye odağının nerede olduğunu gösteren işaret.",
      ],
      [
        "yeniden akış",
        "reflow",
        "Büyütülünce içeriğin yana kaydırma olmadan yeniden dizilmesi.",
      ],
      [
        "karşıtlık teması",
        "forced colors",
        "Sistemin renkleri kullanıcının seçtikleriyle değiştirdiği kip.",
      ],
    ],
    hatalar: [
      [
        "* { outline: none } yazmak.",
        "Bütün sayfada odak görünmez olur.",
        "Kuralı kaldır; hazır çizgi yetmiyorsa tasarıma uyan bir çizgi yaz.",
      ],
      [
        "Tasarım öyle diye 11 piksellik açık gri yazı kullanmak.",
        "Çoğu kişi okuyamaz.",
        "Boyutu ve karşıtlığı artır; öneriyi ölçümle birlikte sun.",
      ],
    ],
    gercek: [
      "Kamu ihalelerinde teslim öncesi erişilebilirlik raporu istenir; odak ve karşıtlık en sık bulunan eksiklerdir.",
    ],
    kavram: [
      kv(
        "Tasarımcı odak çizgisini istemiyor. En iyi yanıt hangisi?",
        "Tasarıma uyan, belirgin bir odak biçimi önermek",
        {
          "outline: none yazıp geçmek": "Klavye kullanan kişi yolunu kaybeder.",
          "Tab tuşunu kapatmak": "Klavye kullanımını engeller.",
          "Yalnız fareyle kullanılsın demek": "Bir grup kullanıcıyı dışlar.",
        },
        "Görünüm değişebilir, bilgi kalmalıdır.",
        "İki isteği birden karşılayan yol hangisi?",
      ),
      kv(
        "order ile öğelerin yeri değişti. Tab sırası ne olur?",
        "HTML sırası olarak kalır",
        {
          "Görünen sıraya uyar": "order yalnız çizimi değiştirir.",
          "Tab çalışmaz": "Çalışır, ama görünenle uyuşmaz.",
          "Rastgele olur": "Her zaman HTML sırasıdır.",
        },
        "Bu yüzden anlamlı sıra HTML'de kurulur.",
        "Tab hangi sırayı izler?",
      ),
      kv(
        "%200 büyütmede metin kesiliyor. En olası neden?",
        "Sabit height ve overflow: hidden",
        {
          "rem kullanılması": "rem büyütmeye uyar.",
          "min-height kullanılması": "Kutunun büyümesine izin verir.",
          "line-height'ın birimsiz olması": "Doğru yazımdır.",
        },
        "Kutu büyüyemiyor.",
        "Hangi ikili metni keser?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 4);
        const h = pick(r, [20, 24, 30]);
        const m = int(r, 1, 3) * 10;
        return {
          s: "Kutu kaç piksel yüksektir? (Metin satırları br ile bölünmüş.)",
          html: `<div class="k">Satır 1${Array.from({ length: n - 1 }, (_, i) => `<br>Satır ${i + 2}`).join("")}</div>`,
          css: `.k {\n  min-height: ${m}px;\n  line-height: ${h}px;\n}`,
          a: "Yükseklik (piksel)",
          o: [".k", "h", n * h],
          n: `min-height yalnız alt sınırdır; içerik ${n} × ${h} = ${n * h} ister.`,
          i: "Kutu içeriğiyle büyüyebilir mi?",
          t: [[m, "min-height kutuyu bu yükseklikte tutmaz."]],
        };
      },
      (r) => {
        const y = int(r, 20, 26);
        const p = int(r, 4, 14);
        return {
          s: "Düğmenin dokunma yüksekliği kaç pikseldir?",
          html: "<button>Ara</button>",
          css: `button {\n  border: 0;\n  padding: ${p}px 16px;\n  line-height: ${y}px;\n}`,
          a: "Yükseklik (piksel)",
          o: ["button", "h", y + 2 * p],
          n: `${y} + 2 × ${p} = ${y + 2 * p}. ${y + 2 * p >= 44 ? "44 pikselin altında değil; rahat." : "44'ün altında; iç boşluğu artırmak iyi olur."}`,
          i: "Satır yüksekliğine iki iç boşluğu ekle.",
          t: [[y, "İç boşluk da dokunma alanıdır."]],
        };
      },
      (r) => {
        const g = int(r, 5, 12) * 10;
        const n = int(r, 3, 5);
        return {
          s: "HTML'deki ilk öğenin ekrandaki sol kenarı kaç piksel uzaktadır? (body'nin 8 piksel dış boşluğu var.)",
          html: `<div class="k">${Array.from({ length: n }, (_, i) => `<b>${i + 1}</b>`).join("")}</div>`,
          css: `.k {\n  display: flex;\n  flex-direction: row-reverse;\n  width: ${n * g}px;\n}\nb {\n  width: ${g}px;\n}`,
          a: "Soldan uzaklık (piksel)",
          o: ["b:first-child", "x", 8 + (n - 1) * g],
          n: `Ters dizilişte ilk öğe en sağdadır: 8 + ${n - 1} × ${g} = ${8 + (n - 1) * g}. Tab yine önce ona gider; odak sağdan başlar.`,
          i: "row-reverse ilk öğeyi hangi uca koyar?",
          t: [[8, "Ters dizilişte sol uçta son öğe durur."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Uzayan metin kesilmesin: kutu en az 40 piksel olsun ama büyüyebilsin.",
        '<div class="k">Bir<br>İki<br>Üç</div>',
        ".k {\n  ___: 40px;\n  line-height: 30px;\n}",
        [["min-height"]],
        [[".k", "h", 90]],
        "min-height alt sınırdır.",
        "“En az yükseklik”.",
        [
          [
            0,
            ["height", "max-height"],
            "Bu değer kutuyu 40 pikselde tutar ve metin taşar.",
          ],
        ],
      ),
      bc(
        "Odak çizgisi öğeden 3 piksel uzakta dursun.",
        "<button>Tamam</button>",
        "button {\n  outline: 2px solid rgb(26, 90, 168);\n  outline-___: 3px;\n}",
        [["offset"]],
        [["button", "outline-offset", "3px"]],
        "outline-offset çizgi ile öğe arasındaki boşluktur.",
        "“Uzaklık, kayma” anlamındaki İngilizce sözcük.",
        [[0, ["margin", "gap"], "Dış çizginin boşluğu bu adla verilmez."]],
      ),
      bc(
        "Kural yalnız az hareket istemeyen kullanıcıda işlesin.",
        '<div class="k">Kutu</div>',
        ".k {\n  width: 100px;\n}\n@media (prefers-reduced-___: no-preference) {\n  .k {\n    transition: width 200ms;\n  }\n}",
        [["motion"]],
        [["html", "sorgu", "tanindi"]],
        "prefers-reduced-motion kullanıcının hareket tercihidir.",
        "“Hareket” sözcüğünün İngilizcesi.",
        [[0, ["animation"], "Sorgunun adı bu değil."]],
      ),
    ],
    kaynaklar: [
      ogren("Accessibility/CSS_and_JavaScript", "CSS ve erişilebilirlik"),
      css("Selectors/:focus-visible", ":focus-visible"),
    ],
  }),
  ders("w25-gercek-yerlesim", {
    neden:
      "Tasarım dosyasından sayfa çıkarmak, özellikleri bilmekten farklıdır: önce değişkenler, sonra iskelet, sonra bileşenler, en son ayrıntı gelir.",
    nerede: "İşe alım ödevi, serbest çalışma, ekip içi görev.",
    hedefler: [
      "Bir sayfanın CSS'sini katman katman kurar.",
      "Sonucu genişlik, içerik ve tema değiştirerek sınar.",
    ],
    on: ["w14-gercek-sayfa", "w25-koyu-tema", "w25-erisilebilir-css"],
    sure: 50,
    zorluk: 4,
    giris: [
      bolum("İstek ve sıra", [
        "“Kütüphane sayfasını tasarıma göre giydir. Telefonda tek sütun, geniş ekranda etkinlikler yan yana, vurgu rengi tek yerden değişsin.”",
        "1. Değişkenler: renk, boşluk, köşe. 2. Taban: box-sizing, yazı, resim. 3. İskelet: gövde genişliği, ızgara. 4. Bileşenler: menü, kart, düğme. 5. Ekrana uyum ve odak.",
      ]),
      ornek(
        "Bütün sayfa",
        "Laboratuvarda aç, genişliği değiştir ve --ana değerini başka bir renk yap. Kart sayısı ekrana göre değişir; medya sorgusu yazılmamıştır.",
        [
          '<header class="ust">\n  <strong>Çınar Kütüphanesi</strong>\n  <nav aria-label="Ana menü"><a href="#saat">Saatler</a> <a href="#ay">Etkinlikler</a></nav>\n</header>\n<main class="govde">\n  <h1>Mahallenin okuma odası</h1>\n  <p class="ozet">12.000 kitap, sessiz salon, ücretsiz üyelik.</p>\n  <button class="dugme">Üye ol</button>\n  <h2 id="ay">Bu ay</h2>\n  <div class="kartlar">\n    <article class="kart"><h3>Masal saati</h3><p>7 Mart, 11.00</p></article>\n    <article class="kart"><h3>Yazarla söyleşi</h3><p>21 Mart, 14.00</p></article>\n    <article class="kart"><h3>Satranç günü</h3><p>28 Mart, 13.00</p></article>\n  </div>\n</main>',
          ":root {\n  --ana: rgb(23, 83, 27);\n  --yazi: rgb(27, 31, 27);\n  --cizgi: rgb(118, 127, 118);\n  --b: 16px;\n}\n* {\n  box-sizing: border-box;\n}\nbody {\n  margin: 0;\n  color: var(--yazi);\n  font-family: system-ui, sans-serif;\n  line-height: 1.5;\n}\n.ust {\n  display: flex;\n  flex-wrap: wrap;\n  gap: var(--b);\n  padding: var(--b);\n  border-bottom: 1px solid var(--cizgi);\n}\n.ust nav {\n  margin-left: auto;\n}\n.govde {\n  max-width: 960px;\n  margin-inline: auto;\n  padding: var(--b);\n}\n.ozet {\n  max-width: 60ch;\n  font-size: 1.125rem;\n}\n.dugme {\n  min-height: 44px;\n  padding: 0 24px;\n  border: 0;\n  border-radius: 8px;\n  background-color: var(--ana);\n  color: white;\n  font: inherit;\n}\n.dugme:focus-visible,\na:focus-visible {\n  outline: 3px solid var(--ana);\n  outline-offset: 3px;\n}\n.kartlar {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));\n  gap: var(--b);\n}\n.kart {\n  padding: var(--b);\n  border: 1px solid var(--cizgi);\n  border-radius: 8px;\n}\n.kart h3,\n.kart p {\n  margin: 0;\n}",
        ],
        [
          [".kart", "g", 343, 375],
          [".kart", "g", 298.67, 960],
          [".govde", "g", 960, 1280],
          [".govde", "x", 160, 1280],
          [".dugme", "h", 44],
        ],
      ),
    ],
    ayrinti: [
      bolum(
        "Sınama",
        "Sayfa ideal içerikle güzel durur; asıl sınav aşağıdaki durumlardır.",
        tablo(
          ["Deneme", "Ne bozulabilir?"],
          ["320 piksel genişlik", "Sabit genişlikli kutu taşar"],
          ["Çok uzun başlık", "Düğme satırı kırılır, kartlar eşitsiz görünür"],
          ["Tek kart, on kart", "Kartlar çok genişler ya da boşluk kalır"],
          ["%200 büyütme", "Sabit yükseklikte metin kesilir"],
          ["Yalnız klavye", "Odak görünmez ya da zıplar"],
        ),
      ),
      bolum(
        "Başka doğru yollar",
        "Menü grid ile, kartlar flex-wrap ile de kurulabilir. Kart ızgarası yerine medya sorgusu yazmak yanlış değildir, yalnız daha çok kural ister. Önemli olan, bir sonraki kişinin dosyayı okuyunca kararını anlayabilmesidir.",
      ),
      bolum(
        "Sıradaki adım",
        "Projeler bölümündeki web projelerinden birini aç. Müşteri isteği, başlangıç kodu ve otomatik denetim hazırdır; bu dersteki sırayı orada kendin uygula.",
      ),
    ],
    terimler: [
      ["taban biçem", "base styles", "Bütün sayfaya uygulanan ilk kurallar."],
      ["bileşen", "component", "Kart, düğme gibi yeniden kullanılan parça."],
      [
        "tasarımdan koda",
        "design handoff",
        "Tasarım kararlarının geliştiriciye aktarılması.",
      ],
    ],
    hatalar: [
      [
        "Sayfayı yukarıdan aşağı, gördükçe yazmak.",
        "Ortak değerler dağılır, sonradan toplamak zorlaşır.",
        "Önce değişkenleri ve tabanı kur.",
      ],
      [
        "Yalnız kendi ekranında bakıp teslim etmek.",
        "Uzun metin, dar ekran ve klavye denenmemiş olur.",
        "Sınama tablosundaki beş denemeyi yap.",
      ],
    ],
    gercek: [
      "Ekip incelemesinde ilk bakılanlar sabit pikseller, yinelenen renkler ve eksik odak biçimidir; bu sıralama hepsini baştan azaltır.",
    ],
    kavram: [
      kv(
        "Tasarımdan sayfa kurarken önce ne yazılır?",
        "Ortak değişkenler ve taban kurallar",
        {
          Animasyonlar: "En son, gerekiyorsa.",
          "Alt bilginin rengi": "Ortak renk belli olmadan yazılırsa yinelenir.",
          "Yalnız geniş ekran sorguları": "Temel dar ekrandır.",
        },
        "Sonraki kurallar bunlara dayanır.",
        "Hangisini herkes kullanacak?",
      ),
      kv(
        "minmax(min(200px, 100%), 1fr) neden yalnız 200px yazmaktan güvenlidir?",
        "180 piksellik yerde taşmaz",
        {
          "Kartları daha hızlı çizer": "Hızla ilgisi yok.",
          "Sütun sayısını sabitler": "Sayı yine değişir.",
          "Boşlukları kaldırır": "gap ayrı durur.",
        },
        "Kapsayıcı 200'den darsa en küçük değer kapsayıcı kadar olur.",
        "Yer 200'den darsa ne olur?",
      ),
      kv(
        "Vurgu rengini bütün sitede değiştireceksin. Kaç yeri düzeltmelisin?",
        "Bir: --ana değişkenini",
        {
          "Her düğmeyi": "Düğmeler değişkeni kullanıyor.",
          "Her sayfanın HTML'sini": "Renk HTML'de yazılı değil.",
          "Her medya sorgusunu": "Sorgular rengi yinelemez.",
        },
        "Renk tek yerde tanımlıdır.",
        "Renk nerede tanımlı?",
      ),
    ],
    olcu: [
      (r) => {
        const b = int(r, 1, 4) * 8;
        const g = pick(r, [800, 1000, 1200]);
        const m = pick(r, [600, 700]);
        return {
          s: `Pencere ${g} piksel. Gövdenin içindeki paragraf kaç piksel genişliktedir?`,
          html: '<main class="g"><p>Metin</p></main>',
          css: `* {\n  box-sizing: border-box;\n}\nbody {\n  margin: 0;\n}\n.g {\n  max-width: ${m}px;\n  margin-inline: auto;\n  padding: ${b}px;\n}`,
          a: "Genişlik (piksel)",
          o: ["p", "g", m - 2 * b, g],
          n: `Gövde ${m} ile sınırlı; border-box olduğu için iç boşluk içeridedir: ${m} − 2 × ${b} = ${m - 2 * b}.`,
          i: "Önce gövdenin genişliğini bul, sonra iki iç boşluğu çıkar.",
          t: [
            [m, "İç boşluğu çıkar."],
            [g - 2 * b, "max-width gövdeyi sınırlar."],
          ],
        };
      },
      (r) => {
        const n = int(r, 3, 6);
        const h = int(r, 5, 9) * 10;
        const g = pick(r, [320, 700]);
        const kac = Math.min(n, Math.floor((g + 16) / 216));
        const s = Math.ceil(n / kac);
        return {
          s: `Pencere ${g} piksel ve body boşluğu 0. Kart alanı kaç piksel yüksektir?`,
          html: `<div class="k">${Array.from({ length: n }, (_, i) => `<b>${i + 1}</b>`).join("")}</div>`,
          css: `body {\n  margin: 0;\n}\n.k {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));\n  gap: 16px;\n}\nb {\n  height: ${h}px;\n}`,
          a: "Yükseklik (piksel)",
          o: [".k", "h", s * h + (s - 1) * 16, g],
          n: `${kac} sütun sığar; ${n} kart ${s} satır eder: ${s} × ${h} + ${s - 1} × 16 = ${s * h + (s - 1) * 16}.`,
          i: "Bir satıra kaç tane 200 piksellik sütun (aralarında 16) sığar?",
          t: [[s * h, "Satırlar arasındaki boşluğu da ekle."]],
        };
      },
      (r) => {
        const p = int(r, 4, 12);
        const h = pick(r, [36, 44, 48]);
        return {
          s: "Düğme kaç piksel yüksektir? (Yazı satırı 24 piksel.)",
          html: '<button class="d">Üye ol</button>',
          css: `.d {\n  box-sizing: border-box;\n  min-height: ${h}px;\n  padding: ${p}px 24px;\n  border: 0;\n  line-height: 24px;\n}`,
          a: "Yükseklik (piksel)",
          o: [".d", "h", Math.max(h, 24 + 2 * p)],
          n: `İçerik 24 + 2 × ${p} = ${24 + 2 * p} ister; en az ${h}. Büyüğü: ${Math.max(h, 24 + 2 * p)}.`,
          i: "İçeriğin istediği ile alt sınırı karşılaştır.",
          t: [[Math.min(h, 24 + 2 * p), "İkisinden büyük olan geçerlidir."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Bütün öğelerde iç boşluk ve kenarlık genişliğin içinde kalsın.",
        '<div class="k">Kart</div>',
        "* {\n  box-sizing: ___;\n}\n.k {\n  width: 200px;\n  padding: 20px;\n}",
        [["border-box"]],
        [[".k", "g", 200]],
        "border-box ile width kenarlık dahil genişliktir.",
        "“Kenarlık kutusu”.",
        [[0, ["content-box"], "content-box hazır değerdir; kutu 240 olur."]],
      ),
      bc(
        "Menü sağa yaslansın.",
        '<header class="u"><b>Ad</b><nav class="m">Menü</nav></header>',
        ".u {\n  display: flex;\n  width: 400px;\n}\n.m {\n  width: 100px;\n  margin-left: ___;\n}",
        [["auto"]],
        [[".m", "x", 308]],
        "auto kalan boşluğu soluna alır.",
        "Kalan boşluğu yutan değer.",
        [[0, ["0", "right"], "Bu değer menüyü itmez."]],
      ),
      bc(
        "Kartlar en az 200 piksel, artan yer eşit paylaşılsın, sığdığı kadar sütun açılsın.",
        '<div class="k"><b>1</b><b>2</b></div>',
        ".k {\n  display: grid;\n  width: 500px;\n  grid-template-columns: repeat(___, minmax(200px, 1fr));\n}",
        [["auto-fit", "auto-fill"]],
        [["b", "g", 250]],
        "İki kart satırı doldurduğu için auto-fit ve auto-fill burada aynı sonucu verir.",
        "“Kendiliğinden sığdır”.",
        [[0, ["auto"], "repeat yalnız sayı, auto-fit ya da auto-fill alır."]],
      ),
    ],
    kaynaklar: [
      ogren("CSS_layout/Responsive_Design", "Uyarlanan tasarım"),
      ogren("Styling_basics/Organizing", "CSS'yi düzenlemek"),
    ],
  }),
);
