/** W22 Kutunun ayrıntıları (0.9.6): ölçü sınırları, kenar ve gölge, taşma, görünürlük. */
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
  ders("w22-olcu-sinirlari", {
    neden:
      "Sabit genişlik telefonda taşar, tamamen serbest genişlik geniş ekranda dağılır. Alt ve üst sınır koymak ikisini birden çözer.",
    nerede: "Sayfa gövdesi, kart, düğme, resim.",
    hedefler: [
      "width, min-width ve max-width birlikteyken sonucu hesaplar.",
      "Kutuyu ortalar ve en-boy oranı verir.",
    ],
    on: ["w04-kutu-modeli", "w21-birimler"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "Sayfa gövdesinin kalıbı",
        "max-width kutunun aşamayacağı genişliktir; ekran darsa kutu küçülür. margin-inline: auto kalan boşluğu iki yana eşit paylaştırır.",
        [
          "<main>Ortalanmış gövde</main>",
          "main {\n  max-width: 400px;\n  margin-inline: auto;\n  background-color: rgb(223, 240, 224);\n}",
        ],
        [
          ["main", "g", 400],
          ["main", "x", 100],
        ],
      ),
      ornek(
        "Sınırlar çakışınca",
        "Önce width hesaplanır, sonra max-width ile kesilir, en son min-width uygulanır. Bu yüzden min-width, max-width'ten büyükse min-width kazanır.",
        [
          '<div class="a">A</div>\n<div class="b">B</div>',
          ".a {\n  width: 500px;\n  max-width: 300px;\n}\n.b {\n  width: 50px;\n  min-width: 120px;\n}",
        ],
        [
          [".a", "g", 300],
          [".b", "g", 120],
        ],
      ),
      bolum(
        "height yerine min-height",
        "Metnin uzunluğu dile, ekrana ve yazı ayarına göre değişir. Sabit height verilen kutudan metin taşar. min-height en az yüksekliği verir, içerik uzunsa kutu büyür.",
      ),
    ],
    ayrinti: [
      ornek(
        "En-boy oranı",
        "aspect-ratio yüksekliği genişlikten hesaplar. Video yeri ve kare kart için uygundur; resim inmeden de yer ayrılmış olur.",
        [
          '<div class="v"></div>\n<div class="k"></div>',
          ".v {\n  width: 320px;\n  aspect-ratio: 16 / 9;\n  background-color: rgb(34, 34, 34);\n}\n.k {\n  width: 80px;\n  aspect-ratio: 1;\n  background-color: rgb(246, 201, 69);\n}",
        ],
        [
          [".v", "h", 180],
          [".k", "h", 80],
        ],
      ),
      ornek(
        "İçeriğe göre genişlik",
        "fit-content kutuyu içeriği kadar daraltır; min-content en uzun sözcüğe, max-content tek satırlık hâline göre ölçer.",
        [
          '<p class="e">Yeni ürün</p>',
          ".e {\n  width: fit-content;\n  padding: 4px 10px;\n  background-color: rgb(246, 201, 69);\n}",
        ],
        [[".e", "padding-left", "10px"]],
      ),
    ],
    terimler: [
      ["üst sınır", "max-width", "Kutunun aşamayacağı genişlik."],
      ["alt sınır", "min-width", "Kutunun inemeyeceği genişlik."],
      ["en-boy oranı", "aspect-ratio", "Genişliğin yüksekliğe oranı."],
    ],
    hatalar: [
      [
        "Gövdeye width: 1200px yazmak.",
        "Daha dar ekranda yatay kaydırma çubuğu çıkar.",
        "max-width: 1200px yaz.",
      ],
      [
        "Genişliği olmayan bloğu margin: auto ile ortalamaya çalışmak.",
        "Blok zaten bütün satırı kaplar; paylaşılacak boşluk yoktur.",
        "Önce width ya da max-width ver.",
      ],
    ],
    gercek: [
      "Resimler için img { max-width: 100%; height: auto; } kuralı neredeyse her sitede bulunur; resim kutusundan taşmaz ve oranı bozulmaz.",
    ],
    kavram: [
      kv(
        "width: 200px; max-width: 150px; min-width: 180px; Genişlik kaç olur?",
        "180",
        {
          200: "max-width bunu keser.",
          150: "min-width en son uygulanır ve kazanır.",
          165: "Ortalama alınmaz.",
        },
        "200 → 150 → 180. Son söz min-width'in.",
        "Sıra: width, max, min.",
      ),
      kv(
        "Kartın metni bazen uzuyor. Hangisi güvenlidir?",
        "min-height: 200px",
        {
          "height: 200px": "Uzun metin dışarı taşar.",
          "max-height: 200px": "Uzun metin yine taşar.",
          "line-height: 200px": "Her satırı 200 piksel yapar.",
        },
        "En az 200 piksel olur, gerektiğinde uzar.",
        "Hangisi büyümeye izin verir?",
      ),
      kv(
        "margin-inline: auto ne zaman ortalar?",
        "Kutu üst öğeden darsa",
        {
          "Her zaman": "Bütün satırı kaplayan kutuda boşluk yoktur.",
          "Yalnız metinlerde": "Metni text-align hizalar.",
          "Yalnız resimlerde": "Bütün blok kutularda çalışır.",
        },
        "Kalan boşluk iki yana bölünür.",
        "Bölünecek boşluk var mı?",
      ),
    ],
    olcu: [
      (r) => {
        const w = int(r, 20, 58) * 10;
        const m = int(r, 15, 50) * 10;
        return {
          s: "Kutu kaç piksel genişliktedir?",
          html: '<div class="k">Kutu</div>',
          css: `.k {\n  width: ${w}px;\n  max-width: ${m}px;\n}`,
          a: "Genişlik (piksel)",
          o: [".k", "g", Math.min(w, m)],
          n: `${w} ile ${m} değerlerinden küçüğü: ${Math.min(w, m)}.`,
          i: "max-width aşılamaz.",
          t: [[Math.max(w, m), "Küçük olan geçerlidir."]],
        };
      },
      (r) => {
        const w = int(r, 10, 27) * 20;
        return {
          s: "Kutunun sol kenarı pencerenin solundan kaç piksel uzaktadır? (body'nin iç genişliği 584, dış boşluğu 8 piksel.)",
          html: '<div class="k">Kutu</div>',
          css: `.k {\n  width: ${w}px;\n  margin-inline: auto;\n}`,
          a: "Soldan uzaklık (piksel)",
          o: [".k", "x", 8 + (584 - w) / 2],
          n: `Kalan ${584 - w} piksel ikiye bölünür: 8 + ${(584 - w) / 2} = ${8 + (584 - w) / 2}.`,
          i: "Kalan boşluğun yarısını body boşluğuna ekle.",
          t: [
            [(584 - w) / 2, "body'nin 8 pikselini ekle."],
            [8 + 584 - w, "Boşluk iki yana bölünür."],
          ],
        };
      },
      (r) => {
        const k = int(r, 5, 30);
        const [a, b] = pick(r, [
          [16, 9],
          [4, 3],
          [2, 1],
        ] as const);
        return {
          s: "Kutu kaç piksel yüksektir?",
          html: '<div class="k"></div>',
          css: `.k {\n  width: ${a * k}px;\n  aspect-ratio: ${a} / ${b};\n}`,
          a: "Yükseklik (piksel)",
          o: [".k", "h", b * k],
          n: `${a * k} × ${b} ÷ ${a} = ${b * k}.`,
          i: "Genişliği oranın ilk sayısına böl, ikincisiyle çarp.",
          t: [[a * k, "Bu genişlik."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Kutu 300 pikseli geçmesin ama dar ekranda küçülebilsin.",
        '<div class="k">Kutu</div>',
        ".k {\n  ___: 300px;\n}",
        [["max-width"]],
        [
          [".k", "g", 300],
          [".k", "g", 184, 200],
        ],
        "max-width yalnız üst sınır koyar.",
        "“En çok genişlik”.",
        [[0, ["width"], "width sabittir; dar ekranda taşar."]],
      ),
      bc(
        "Kutuyu yatayda ortala.",
        '<div class="k">Kutu</div>',
        ".k {\n  width: 200px;\n  margin-inline: ___;\n}",
        [["auto"]],
        [[".k", "x", 200]],
        "auto kalan boşluğu iki yana böler.",
        "“Otomatik” sözcüğünün kısaltması.",
        [[0, ["center"], "margin'in center değeri yoktur."]],
      ),
      bc(
        "Kutu kare olsun.",
        '<div class="k"></div>',
        ".k {\n  width: 90px;\n  ___: 1;\n}",
        [["aspect-ratio"]],
        [[".k", "h", 90]],
        "aspect-ratio: 1 eşit genişlik ve yükseklik demektir.",
        "“En-boy oranı”nın İngilizcesi.",
      ),
    ],
    kaynaklar: [
      ogren("Styling_basics/Sizing", "Ölçü vermek"),
      css("Properties/aspect-ratio", "aspect-ratio"),
    ],
  }),
  ders("w22-kenar-ve-golge", {
    neden:
      "Kenarlık kutunun boyutunu değiştirir, gölge ve dış çizgi değiştirmez. Bu farkı bilmeyen, üzerine gelince zıplayan düğmeler yapar.",
    nerede: "Kart, düğme, avatar, odak göstergesi.",
    hedefler: [
      "Kenarlık, köşe yuvarlaklığı ve gölgeyi yazar.",
      "Yerleşimi etkilemeyen vurgu seçer.",
    ],
    on: ["w22-olcu-sinirlari"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "Kenarlık",
        "Kısa yazım: kalınlık biçim renk. Biçim yazılmazsa kenarlık görünmez, çünkü ilk değeri none'dır. Tek kenar için border-left, border-bottom gibi özellikler vardır.",
        [
          '<p class="a">Dört kenar</p>\n<p class="b">Yalnız sol kenar</p>',
          ".a {\n  border: 2px solid rgb(23, 83, 27);\n}\n.b {\n  padding-left: 12px;\n  border-left: 6px solid rgb(246, 201, 69);\n}",
        ],
        [
          [".a", "border-top-width", "2px"],
          [".b", "border-left-width", "6px"],
          [".b", "border-top-width", "0px"],
        ],
      ),
      ornek(
        "Köşe ve gölge",
        "border-radius köşeyi yuvarlar; kare kutuda %50 daire yapar. box-shadow sırası: sağa kayma, aşağı kayma, bulanıklık, yayılma, renk. İkisi de kutunun ölçüsünü değiştirmez.",
        [
          '<div class="kart">Kart</div>\n<div class="top"></div>',
          ".kart {\n  width: 200px;\n  padding: 16px;\n  border-radius: 12px;\n  box-shadow: 0 4px 12px 0 rgb(0 0 0 / 0.2);\n}\n.top {\n  width: 60px;\n  height: 60px;\n  margin-top: 20px;\n  border-radius: 50%;\n  background-color: rgb(26, 90, 168);\n}",
        ],
        [
          [".kart", "g", 232],
          [".kart", "border-top-left-radius", "12px"],
          [".top", "g", 60],
        ],
      ),
      bolum(
        "Kutuyu büyüten ve büyütmeyen çizgiler",
        "Etkileşimde beliren çizgi için yer kaplamayanları seç.",
        tablo(
          ["Özellik", "Yer kaplar mı?", "Uygun yer"],
          ["border", "Evet", "Kalıcı çerçeve"],
          ["outline", "Hayır", "Klavye odağı"],
          ["box-shadow: 0 0 0 3px", "Hayır", "Halka biçimli vurgu"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Zıplamayan düğme",
        "Kenarlık üzerine gelince eklenirse düğme büyür ve komşuları kayar. Baştan saydam kenarlık verirsen yer hazırdır, yalnız renk değişir.",
        [
          '<button class="d">Sepete ekle</button>',
          ".d {\n  padding: 8px 14px;\n  border: 2px solid transparent;\n}\n.d:hover {\n  border-color: rgb(23, 83, 27);\n}",
        ],
        [[".d", "border-top-width", "2px"]],
      ),
      bolum(
        "Birden çok gölge",
        "Gölgeler virgülle çoğaltılır; ilk yazılan üstte durur. inset sözcüğü gölgeyi içeri alır. Yumuşak bir derinlik için küçük ve büyük iki soluk gölge, tek koyu gölgeden daha doğal görünür.",
      ),
    ],
    terimler: [
      [
        "köşe yuvarlaklığı",
        "border-radius",
        "Köşeye çizilen çemberin yarıçapı.",
      ],
      [
        "kutu gölgesi",
        "box-shadow",
        "Kutunun çevresine çizilen, yer kaplamayan gölge.",
      ],
      [
        "dış çizgi",
        "outline",
        "Kenarlığın dışına çizilen, yerleşimi etkilemeyen çizgi.",
      ],
    ],
    hatalar: [
      [
        "border: 2px green yazmak.",
        "Biçim eksik; kenarlık görünmez.",
        "border: 2px solid green yaz.",
      ],
      [
        "Yumuşak gölgeyi düğmenin tek ayırt edici özelliği yapmak.",
        "Zayıf gören kişi sınırı seçemez; yüksek karşıtlık kipinde gölge kaybolur.",
        "Belirgin bir kenarlık ya da zemin rengi de ver.",
      ],
    ],
    gercek: [
      "Kartların üzerine gelince gölgesinin artması, kartın yerinden oynamadan yükselmiş gibi görünmesini sağlar.",
    ],
    kavram: [
      kv(
        "Düğme odaklanınca komşuları kaymasın. Hangi vurgu uygundur?",
        "outline: 3px solid",
        {
          "border: 3px solid": "Sonradan eklenince kutuyu büyütür.",
          "padding: 3px": "Kutuyu büyütür.",
          "margin: 3px": "Komşuları iter.",
        },
        "outline yer kaplamaz.",
        "Hangisi yerleşime katılmaz?",
      ),
      kv(
        "border: 3px red; yazıldı ama çizgi yok. Neden?",
        "Biçim (solid gibi) yazılmamış",
        {
          "3px çok ince": "3 piksel görünür.",
          "red geçersiz renk": "Geçerli bir renk adıdır.",
          "border yalnız tabloda çalışır": "Bütün öğelerde çalışır.",
        },
        "Biçimin ilk değeri none'dır.",
        "Üç parçadan hangisi eksik?",
      ),
      kv(
        "120×120 kutuyu daire yapan en kısa yazım hangisi?",
        "border-radius: 50%",
        {
          "border-radius: 12px": "Yalnız köşeleri yumuşatır.",
          "border: 50% round": "round diye bir biçim yoktur.",
          "aspect-ratio: 50%": "Oranı köşeyi yuvarlamaz.",
        },
        "Yarıçap kenarın yarısı olunca köşeler birleşir.",
        "Yarıçap kenarın kaçta kaçı?",
      ),
    ],
    olcu: [
      (r) => {
        const w = int(r, 10, 30) * 10;
        const p = int(r, 5, 20);
        const b = int(r, 1, 8);
        return {
          s: "Kart gölgesiyle birlikte yazılmış. Yerleşimde kaç piksel genişlik kaplar?",
          html: '<div class="k">Kart</div>',
          css: `.k {\n  width: ${w}px;\n  padding: ${p}px;\n  border: ${b}px solid;\n  box-shadow: 0 0 20px 10px gray;\n}`,
          a: "Genişlik (piksel)",
          o: [".k", "g", w + 2 * p + 2 * b],
          n: `${w} + 2 × ${p} + 2 × ${b} = ${w + 2 * p + 2 * b}. Gölge yer kaplamaz.`,
          i: "Gölge hesaba girer mi?",
          t: [
            [w, "İç boşluk ve kenarlığı ekle."],
            [w + 2 * p + 2 * b + 20, "Gölge yerleşimi etkilemez."],
          ],
        };
      },
      (r) => {
        const h = int(r, 30, 60);
        const o = int(r, 2, 10);
        return {
          s: "İkinci kutunun üst kenarı kaç piksel aşağıda başlar? (body'nin 8 piksel dış boşluğu var.)",
          html: '<div class="a">Odaklı</div>\n<div class="b">Komşu</div>',
          css: `div {\n  height: ${h}px;\n}\n.a {\n  outline: ${o}px solid;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: [".b", "y", 8 + h],
          n: `outline yer kaplamaz: 8 + ${h} = ${8 + h}.`,
          i: "Dış çizgi komşuyu iter mi?",
          t: [[8 + h + 2 * o, "Bu, border yazılsaydı olurdu."]],
        };
      },
      (r) => {
        const a = int(r, 1, 6);
        const b = int(r, 7, 14);
        return {
          s: "Kutunun yerleşimdeki genişliği kaç pikseldir? (width 100 piksel.)",
          html: '<div class="k">K</div>',
          css: `.k {\n  width: 100px;\n  border-left: ${b}px solid;\n  border-right: ${a}px;\n}`,
          a: "Genişlik (piksel)",
          o: [".k", "g", 100 + b],
          n: `Sağ kenarlığın biçimi yazılmamış, kalınlığı 0 sayılır: 100 + ${b} = ${100 + b}.`,
          i: "İki kenarlıkta da biçim var mı?",
          t: [
            [100 + a + b, "Biçimi olmayan kenarlık çizilmez ve yer kaplamaz."],
          ],
        };
      },
    ],
    bosluk: [
      bc(
        "Kenarlığın görünmesi için eksik parçayı yaz.",
        '<p class="k">Not</p>',
        ".k {\n  border: 3px ___ rgb(23, 83, 27);\n}",
        [["solid", "dashed", "dotted", "double"]],
        [[".k", "border-top-width", "3px"]],
        "Kenarlık biçimi zorunludur; düz çizgi solid'dir.",
        "Düz çizgi sözcüğü.",
        [[0, ["none", "hidden"], "Bu değer çizgiyi kaldırır."]],
      ),
      bc(
        "Kare kutuyu daireye çevir.",
        '<div class="k"></div>',
        ".k {\n  width: 80px;\n  height: 80px;\n  ___: 50%;\n}",
        [["border-radius"]],
        [[".k", "border-top-left-radius", "50%"]],
        "border-radius köşe yarıçapıdır.",
        "“Kenarlık” ve “yarıçap”.",
        [[0, ["radius"], "Özelliğin adı border ile başlar."]],
      ),
      bc(
        "Kutuya aşağı 4 piksel kayan gölge ver.",
        '<div class="k">Kart</div>',
        ".k {\n  width: 100px;\n  ___: 0 4px 10px rgb(0, 0, 0);\n}",
        [["box-shadow"]],
        [[".k", "box-shadow", "rgb(0, 0, 0) 0px 4px 10px 0px"]],
        "box-shadow kutunun, text-shadow yazının gölgesidir.",
        "“Kutu” ve “gölge”.",
        [[0, ["text-shadow"], "Bu yazıya gölge verir."]],
      ),
    ],
    kaynaklar: [
      ogren("Styling_basics/Backgrounds_and_borders", "Kenarlıklar"),
      css("Properties/box-shadow", "box-shadow"),
    ],
  }),
  ders("w22-tasma", {
    neden:
      "İçerik kutuya sığmayınca tarayıcı onu gizlemez, dışarı taşırır. Yatay kaydırma çubuğu ve üst üste binen yazılar buradan çıkar.",
    nerede: "Kod kutusu, geniş tablo, sohbet penceresi, kart metni.",
    hedefler: [
      "overflow değerleri arasında seçim yapar.",
      "Taşmanın nedenini bulup kaydırma yerine çözer.",
    ],
    on: ["w22-olcu-sinirlari"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "Dört davranış",
        "visible taşırır (ilk değer), hidden keser, scroll çubuğu her zaman gösterir, auto yalnız gerekince gösterir. Kutunun kendi ölçüsü hiçbirinde değişmez.",
        [
          '<div class="k">Bu kutunun yüksekliği sabit. İçindeki metin uzun olduğu için sığmıyor ve kaydırılarak okunuyor. Kaydırma çubuğu yalnız gerektiğinde çıkıyor.</div>',
          ".k {\n  width: 160px;\n  height: 80px;\n  overflow: auto;\n  border: 1px solid;\n}",
        ],
        [
          [".k", "h", 82],
          [".k", "overflow-y", "auto"],
        ],
      ),
      ornek(
        "Geniş tablo",
        'Tabloyu kendi kaydırma kutusuna al; bütün sayfa değil yalnız tablo kayar. Klavyeyle de kaydırılabilsin diye kutuya tabindex="0" ve bir ad verilir.',
        [
          '<div class="sar" tabindex="0" role="region" aria-label="Aylık satışlar">\n  <table>\n    <tr><th>Ocak</th><th>Şubat</th><th>Mart</th><th>Nisan</th></tr>\n    <tr><td>120</td><td>98</td><td>143</td><td>160</td></tr>\n  </table>\n</div>',
          ".sar {\n  width: 250px;\n  overflow-x: auto;\n}\ntable {\n  width: 500px;\n}",
        ],
        [
          [".sar", "g", 250],
          ["table", "g", 500],
        ],
      ),
      bolum("Önce nedenini ara", [
        "Sayfa yana kayıyorsa overflow-x: hidden yazıp sorunu saklama; taşan bölüme kimse ulaşamaz.",
        "Sık nedenler: ekrandan geniş sabit width, max-width verilmemiş resim, bölünmeyen uzun adres, 100vw kullanılan kutu.",
      ]),
    ],
    ayrinti: [
      ornek(
        "Uzun sözcüğü bölmek",
        "Uzun bir bağlantı ya da kod satırı kutuyu zorlar. overflow-wrap: anywhere, sığmayan sözcüğü gereken yerden böler.",
        [
          '<p class="k">https://ornek.com/cok/uzun/bir/adres/burada/duruyor</p>',
          ".k {\n  width: 150px;\n  overflow-wrap: anywhere;\n  border: 1px solid;\n}",
        ],
        [[".k", "g", 152]],
      ),
      bolum(
        "Satır sayısını sınırlamak",
        "Kartlarda metni üç satırda kesmek için display: -webkit-box, -webkit-line-clamp: 3, -webkit-box-orient: vertical ve overflow: hidden birlikte yazılır. Adı eski olsa da bütün yeni tarayıcılar destekler. Kesilen metnin tamamına giden bir bağlantı bırak.",
      ),
    ],
    terimler: [
      ["taşma", "overflow", "İçeriğin kutusunun dışına çıkması."],
      ["kaydırma kutusu", "scroll container", "Kendi içinde kaydırılan kutu."],
      ["satır kesme", "line clamp", "Metni belirli satır sayısında bitirmek."],
    ],
    hatalar: [
      [
        "body { overflow-x: hidden } ile yatay taşmayı gizlemek.",
        "Taşan düğme ya da metin ulaşılamaz olur; sorun durur.",
        "Taşan öğeyi bul ve genişliğini düzelt.",
      ],
      [
        "Metin kutusuna sabit height ve overflow: hidden vermek.",
        "Yazıyı büyüten kullanıcı metnin sonunu okuyamaz.",
        "min-height kullan.",
      ],
    ],
    gercek: [
      "Belgeleme sitelerinde uzun kod satırları kutunun içinde yana kayar; sayfanın geri kalanı yerinde durur.",
    ],
    kavram: [
      kv(
        "Kaydırma çubuğu yalnız gerektiğinde görünsün. Hangisi?",
        "overflow: auto",
        {
          "overflow: scroll": "Çubuğu her zaman gösterebilir.",
          "overflow: hidden": "Taşanı keser, kaydırılamaz.",
          "overflow: visible": "Taşırır.",
        },
        "auto içeriğe göre karar verir.",
        "“Otomatik”.",
      ),
      kv(
        "Kutudan taşan metin, alttaki öğeyi aşağı iter mi?",
        "Hayır; üstüne biner",
        {
          "Evet, her zaman": "Yerleşim kutunun ölçüsüne bakar, taşana değil.",
          "Evet, overflow: visible ise": "visible taşırır ama yer açmaz.",
          "Metin silinir": "Metin silinmez.",
        },
        "height kutunun yerini belirler.",
        "Komşu, kutuyu mu taşanı mı görür?",
      ),
      kv(
        "Telefonda sayfa yana kayıyor. İlk iş ne olmalı?",
        "Ekrandan geniş öğeyi bulmak",
        {
          "body'ye overflow-x: hidden yazmak":
            "Belirtiyi gizler, içeriği keser.",
          "Yazıyı küçültmek": "Neden belli değil.",
          "Sayfayı 1200 piksele sabitlemek": "Sorunu büyütür.",
        },
        "Geliştirici araçlarında öğelerin genişliğine bakılır.",
        "Belirti mi, neden mi?",
      ),
    ],
    olcu: [
      (r) => {
        const h = int(r, 3, 9) * 10;
        const i = int(r, 10, 30) * 10;
        return {
          s: "Alttaki kutunun üst kenarı kaç piksel aşağıdadır? (body'nin 8 piksel dış boşluğu var.)",
          html: '<div class="a"><div class="ic"></div></div>\n<div class="b">Alt</div>',
          css: `.a {\n  height: ${h}px;\n}\n.ic {\n  height: ${i}px;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: [".b", "y", 8 + h],
          n: `Yerleşim dış kutunun yüksekliğine bakar: 8 + ${h} = ${8 + h}. İçerik taşar ama yer açmaz.`,
          i: "Taşan içerik komşuyu iter mi?",
          t: [[8 + i, "İçteki kutu dışarı taşar, yer kaplamaz."]],
        };
      },
      (r) => {
        const w = int(r, 10, 40) * 10;
        const t = w + int(r, 5, 20) * 10;
        return {
          s: "Kaydırma kutusunun içindeki tablo kaç piksel genişliktedir?",
          html: '<div class="s"><table><tr><td>Uzun satır</td></tr></table></div>',
          css: `.s {\n  width: ${w}px;\n  overflow-x: auto;\n}\ntable {\n  width: ${t}px;\n}`,
          a: "Genişlik (piksel)",
          o: ["table", "g", t],
          n: `overflow içeriği küçültmez; tablo ${t} kalır ve kutu içinde kaydırılır.`,
          i: "overflow içeriğin ölçüsünü değiştirir mi?",
          t: [[w, "Bu dıştaki kutunun genişliği."]],
        };
      },
      (r) => {
        const h = int(r, 4, 12) * 10;
        const p = int(r, 5, 15);
        return {
          s: "overflow: hidden olan kutu kaç piksel yüksektir?",
          html: '<div class="k"><p>Uzun metin</p><p>Uzun metin</p><p>Uzun metin</p></div>',
          css: `.k {\n  height: ${h}px;\n  padding: ${p}px;\n  overflow: hidden;\n}`,
          a: "Yükseklik (piksel)",
          o: [".k", "h", h + 2 * p],
          n: `${h} + 2 × ${p} = ${h + 2 * p}. Kesmek ölçüyü değiştirmez.`,
          i: "height ve iç boşluğu topla.",
          t: [[h, "İç boşluğu ekle."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Taşan içerik kutunun içinde kaydırılsın.",
        '<div class="k"><div class="ic"></div></div>',
        ".k {\n  height: 60px;\n  ___: auto;\n}\n.ic {\n  height: 300px;\n}",
        [["overflow", "overflow-y"]],
        [[".k", "overflow-y", "auto"]],
        "overflow taşan içeriğin ne olacağını söyler.",
        "“Taşma” sözcüğünün İngilizcesi.",
        [[0, ["scroll"], "scroll bir değerdir, özellik değil."]],
      ),
      bc(
        "Uzun adres kutunun içinde bölünsün.",
        '<p class="k">www.cokuzunbiradresornegi.com</p>',
        ".k {\n  width: 100px;\n  overflow-wrap: ___;\n}",
        [["anywhere", "break-word"]],
        [
          [".k", "g", 100],
          [".k", "tasma", "yok"],
        ],
        "Sözcük gereken yerden bölünür.",
        "“Herhangi bir yerde”.",
        [[0, ["normal"], "normal uzun sözcüğü bölmez."]],
      ),
      bc(
        "Köşeleri yuvarlak kartta resim taşmasın.",
        '<div class="k"><img src="dag.svg" alt="Dağ" width="160" height="100"></div>',
        ".k {\n  width: 160px;\n  border-radius: 20px;\n  overflow: ___;\n}",
        [["hidden", "clip"]],
        [
          [".k", "g", 160],
          // Yuvarlak köşenin dışında kalan nokta resme değil sayfaya aittir.
          [".k", "nokta 9 9", "BODY"],
        ],
        "hidden, kutunun yuvarlak köşesinin dışını da keser.",
        "“Gizli”.",
        [[0, ["visible"], "visible taşanı gösterir."]],
      ),
    ],
    kaynaklar: [
      ogren("Styling_basics/Overflow", "Taşma"),
      css("Properties/overflow", "overflow"),
    ],
  }),
  ders("w22-gorunurluk", {
    neden:
      "Bir öğeyi gizlemenin dört yolu vardır ve hepsi farklı sonuç verir: yeri kalır mı, tıklanır mı, ekran okuyucu okur mu?",
    nerede: "Menü, sekme, açılır panel, yalnız ekran okuyucuya yazılan metin.",
    hedefler: [
      "display değerlerinin yerleşime etkisini söyler.",
      "Duruma uygun gizleme yolunu seçer.",
    ],
    on: ["w22-tasma"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "block, inline, inline-block",
        "Satır içi öğede width, height ve üst-alt dış boşluk işlemez. inline-block ikisinin arasıdır: yan yana durur ama ölçü alır.",
        [
          '<span class="a">inline</span>\n<span class="b">inline-block</span>\n<span class="c">block</span>',
          "span {\n  width: 150px;\n  height: 40px;\n  background-color: rgb(223, 240, 224);\n}\n.b {\n  display: inline-block;\n}\n.c {\n  display: block;\n}",
        ],
        [
          [".b", "g", 150],
          [".b", "h", 40],
          [".c", "g", 150],
        ],
      ),
      ornek(
        "Dört gizleme yolu",
        "Aşağıda her kutunun yüksekliği 30 piksel. display: none yer bırakmaz; visibility: hidden ve opacity: 0 yerini korur.",
        [
          '<div class="yok">none</div>\n<div class="gizli">hidden</div>\n<div class="saydam">opacity</div>\n<div class="son">Son kutu</div>',
          "div {\n  height: 30px;\n}\n.yok {\n  display: none;\n}\n.gizli {\n  visibility: hidden;\n}\n.saydam {\n  opacity: 0;\n}",
        ],
        [
          [".son", "y", 68],
          [".yok", "h", 0],
        ],
      ),
      bolum(
        "Karşılaştırma",
        "HTML'deki hidden niteliği de display: none gibi davranır.",
        tablo(
          ["Yol", "Yeri kalır mı?", "Tıklanır mı?", "Ekran okuyucu okur mu?"],
          ["display: none", "Hayır", "Hayır", "Hayır"],
          ["visibility: hidden", "Evet", "Hayır", "Hayır"],
          ["opacity: 0", "Evet", "Evet", "Evet"],
          ["Görsel gizleme sınıfı", "Hayır", "Hayır", "Evet"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Yalnız ekran okuyucu için metin",
        "Simgeli düğmenin açıklaması ya da tablo başlığı görünmeden okunmalıysa bu sınıf kullanılır. Öğe bir piksele indirilir ve kesilir; display: none kullanılırsa hiç okunmaz.",
        [
          '<button><span aria-hidden="true">★</span><span class="gorsel-gizli">Beğen</span></button>',
          ".gorsel-gizli {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip-path: inset(50%);\n  white-space: nowrap;\n}",
        ],
        [[".gorsel-gizli", "g", 1]],
      ),
      bolum(
        "opacity: 0 tuzağı",
        "Saydam menü görünmez ama Tab ile odaklanılır ve tıklanır; kullanıcı görünmeyen bir bağlantıya basmış olur. Solarak kapanan menüde opacity ile birlikte visibility: hidden da ver.",
      ),
    ],
    terimler: [
      [
        "satır içi blok",
        "inline-block",
        "Satırda yan yana duran ama ölçü alan kutu.",
      ],
      [
        "görsel gizleme",
        "visually hidden",
        "Ekranda görünmeyen, ekran okuyucunun okuduğu metin.",
      ],
      [
        "görünürlük",
        "visibility",
        "Yerini koruyarak gizlemeyi sağlayan özellik.",
      ],
    ],
    hatalar: [
      [
        "span'a width verip değişmediğine şaşırmak.",
        "Satır içi öğe genişlik almaz.",
        "display: inline-block ya da block yaz.",
      ],
      [
        "Formun hata metnini display: none ile “okunur” sanmak.",
        "display: none metni ekran okuyucudan da siler.",
        "Görsel gizleme sınıfını kullan ya da metni göster.",
      ],
    ],
    gercek: [
      "Sekmeli panellerde açık olmayan panele hidden niteliği verilir; hem yer kaplamaz hem okunmaz hem odak almaz.",
    ],
    kavram: [
      kv(
        "Öğe gizlensin ama yeri boş kalsın ve tıklanmasın. Hangisi?",
        "visibility: hidden",
        {
          "display: none": "Yeri de kalkar.",
          "opacity: 0": "Hâlâ tıklanır.",
          "color: transparent": "Yalnız yazı görünmez.",
        },
        "visibility yeri korur, etkileşimi kapatır.",
        "Hem yer kalsın hem tıklanmasın.",
      ),
      kv(
        "a öğesinin height değeri işlemiyor. Neden?",
        "Satır içi öğedir",
        {
          "Bağlantılar biçimlenemez": "Biçimlenir.",
          "height yalnız resimde çalışır": "Bütün blok kutularda çalışır.",
          "href eksiktir": "href ölçüyü etkilemez.",
        },
        "display: block ya da inline-block gerekir.",
        "a öğesinin display değeri ne?",
      ),
      kv(
        "Ekran okuyucunun okuması gereken gizli metin için hangisi yanlıştır?",
        "display: none",
        {
          "Görsel gizleme sınıfı": "Bunun için vardır.",
          "aria-label": "Denetimlerde uygundur.",
          "Metni görünür bırakmak": "Her zaman en açık yoldur.",
        },
        "display: none öğeyi bütünüyle kaldırır.",
        "Hangisi okuyucudan da saklar?",
      ),
    ],
    olcu: [
      (r) => {
        const h = int(r, 20, 50);
        const n = int(r, 1, 3);
        const g = int(r, 1, 3);
        return {
          s: "Son kutunun üst kenarı kaç piksel aşağıdadır? (body'nin 8 piksel dış boşluğu var.)",
          html: `${Array.from({ length: n }, () => '<div class="yok">A</div>').join("\n")}\n${Array.from({ length: g }, () => '<div class="gizli">B</div>').join("\n")}\n<div class="son">Son</div>`,
          css: `div {\n  height: ${h}px;\n}\n.yok {\n  display: none;\n}\n.gizli {\n  visibility: hidden;\n}`,
          a: "Üstten uzaklık (piksel)",
          o: [".son", "y", 8 + g * h],
          n: `Yalnız visibility: hidden olanlar yer kaplar: 8 + ${g} × ${h} = ${8 + g * h}.`,
          i: "Hangi gizleme yolu yeri korur?",
          t: [
            [8 + (n + g) * h, "display: none yer kaplamaz."],
            [8, "visibility: hidden yerini korur."],
          ],
        };
      },
      (r) => {
        const w = int(r, 5, 25) * 10;
        return {
          s: "İkinci etiketin genişliği kaç pikseldir?",
          html: '<b class="x">Bir</b> <b class="y">İki</b>',
          css: `b {\n  width: ${w}px;\n}\n.y {\n  display: inline-block;\n}`,
          a: "Genişlik (piksel)",
          o: [".y", "g", w],
          n: `inline-block ölçü alır: ${w}. Birinci etiket satır içi olduğu için width'i yok sayar.`,
          i: "Hangi display değeri width kabul eder?",
          t: [[2 * w, "Yalnız bir etiketin genişliği soruluyor."]],
        };
      },
      (r) => {
        const h = int(r, 2, 6) * 10;
        const o = pick(r, [0, 0.2, 0.5]);
        return {
          s: "Dıştaki kutu kaç piksel yüksektir?",
          html: '<div class="d"><p class="s">Soluk</p><p>Net</p></div>',
          css: `p {\n  margin: 0;\n  height: ${h}px;\n}\n.s {\n  opacity: ${o};\n}`,
          a: "Yükseklik (piksel)",
          o: [".d", "h", 2 * h],
          n: `opacity yerleşimi değiştirmez: 2 × ${h} = ${2 * h}.`,
          i: "Saydam öğe yer kaplar mı?",
          t: [[h, "Saydam öğe de yer kaplar."]],
        };
      },
    ],
    bosluk: [
      bc(
        "Bağlantı, 120 piksel genişlik alsın ve yan yana dursun.",
        '<a class="k" href="#">Bir</a> <a href="#">İki</a>',
        ".k {\n  display: ___;\n  width: 120px;\n}",
        [["inline-block"]],
        [[".k", "g", 120]],
        "inline-block satırda kalır ve ölçü alır.",
        "“Satır içi” ve “blok”, tireyle.",
        [[0, ["inline"], "inline genişlik almaz."]],
      ),
      bc(
        "Kutu görünmesin ama yeri kalsın.",
        '<div class="k">Gizli</div>\n<p class="s">Alt</p>',
        ".k {\n  height: 50px;\n  ___: hidden;\n}\n.s {\n  margin: 0;\n}",
        [["visibility"]],
        [
          [".s", "y", 58],
          [".k", "visibility", "hidden"],
        ],
        "visibility: hidden yeri korur.",
        "“Görünürlük” sözcüğünün İngilizcesi.",
        [[0, ["overflow"], "overflow taşanı keser, kutuyu gizlemez."]],
      ),
      bc(
        "Kutu hem gizlensin hem yeri kapansın.",
        '<div class="k">Gizli</div>\n<p class="s">Alt</p>',
        ".k {\n  height: 50px;\n  display: ___;\n}\n.s {\n  margin: 0;\n}",
        [["none"]],
        [[".s", "y", 8]],
        "display: none öğeyi yerleşimden çıkarır.",
        "“Hiçbiri”.",
        [[0, ["hidden"], "hidden, visibility'nin değeridir."]],
      ),
    ],
    kaynaklar: [
      css("Properties/display", "display"),
      css("Properties/visibility", "visibility"),
    ],
  }),
);
