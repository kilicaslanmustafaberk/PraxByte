import type { HataMaddesi } from "../cpplab/hataRehberi.ts";
import { cev } from "../dil/index.ts";

/**
 * HTML ve CSS hata rehberi (0.9.5). İlk bölümdeki maddeler laboratuvardaki denetimin bulgularını açıklar; sondakiler
 * denetimin göremediği "neden olmuyor" sorularıdır ve yalnız sözcükle aranır. Sıra önemlidir: ilk uyan kullanılır.
 */
const d = (
  id: string,
  kalip: RegExp | null,
  ad: string,
  anlam: string,
  neden: string,
  yanlis: string,
  dogru: string,
  ders: string,
): HataMaddesi => ({
  id,
  kalip: kalip ?? /(?!)/,
  ad,
  anlam,
  neden,
  yanlis,
  dogru,
  ders: `web.${ders}`,
});

export const WEB_HATALARI: HataMaddesi[] = [
  d(
    "nitelik-adi",
    /bilinen bir nitelik değil/,
    cev("Nitelik adı yanlış yazılmış"),
    cev(
      "Tarayıcı tanımadığı niteliği sessizce yok sayar; bağlantı açılmaz ya da resim görünmez.",
    ),
    cev("Harflerin yeri değişmiş ya da bir harf unutulmuş."),
    '<a herf="#iletisim">İletişim</a>',
    '<a href="#iletisim">İletişim</a>',
    "w00-html-nedir",
  ),
  d(
    "nitelik-iki-kez",
    /aynı etikette iki kez/,
    cev("Aynı nitelik iki kez yazılmış"),
    cev(
      "Bir etikette her nitelik bir kez yazılır. Tarayıcı ilkini alır, ötekini atar.",
    ),
    cev(
      "İkinci sınıf için yeni bir class yazılmış. Birden çok sınıf tek class içinde boşlukla ayrılır.",
    ),
    '<p class="not" class="onemli">Yarın kapalıyız.</p>',
    '<p class="not onemli">Yarın kapalıyız.</p>',
    "w00-html-nedir",
  ),
  d(
    "kivrik-tirnak",
    /Kıvrık tırnak/,
    cev("Kıvrık tırnak kullanılmış"),
    cev(
      "HTML yalnız düz tırnağı tanır. Kıvrık tırnak değerin içinde kalır ve değer eşleşmez.",
    ),
    cev("Kod bir belgeden ya da web sayfasından yapıştırılmış."),
    "<p class=“not”>Merhaba</p>",
    '<p class="not">Merhaba</p>',
    "w00-html-nedir",
  ),
  d(
    "liste-ici",
    /Listenin her parçası/,
    cev("Listenin içinde li yok"),
    cev(
      "ul ve ol öğelerinin doğrudan çocuğu li olmalıdır. Ekran okuyucu, li olmayan parçayı liste öğesi saymaz.",
    ),
    cev("Metin ya da bağlantı li içine alınmamış."),
    '<ul>\n  <a href="#menu">Menü</a>\n</ul>',
    '<ul>\n  <li><a href="#menu">Menü</a></li>\n</ul>',
    "w01-listeler-ve-tablolar",
  ),
  d(
    "css-yorum",
    /\/\/ açıklama başlatmaz/,
    cev("CSS'te // ile açıklama yazılmış"),
    cev(
      "CSS'te açıklama yalnız /* ile */ arasına yazılır. // işaretini tarayıcı kuralın parçası sayar ve o kuralı atlar.",
    ),
    cev("JavaScript ya da C++ alışkanlığıyla yazılmış."),
    "// başlık rengi\nh1 {\n  color: navy;\n}",
    "/* başlık rengi */\nh1 {\n  color: navy;\n}",
    "w03-css-kurali",
  ),
  d(
    "secici-bozuk",
    /seçicisi bozuk/,
    cev("Seçici okunamıyor"),
    cev("Tarayıcı okuyamadığı seçicinin bütün kuralını atlar."),
    cev(
      "İki noktadan sonra boşluk kalmış, sonda fazladan virgül ya da nokta var veya sınıf adı rakamla başlıyor.",
    ),
    "a: hover {\n  color: navy;\n}",
    "a:hover {\n  color: navy;\n}",
    "w03-css-kurali",
  ),
  d(
    "secici-oge",
    /adında bir HTML öğesi yok/,
    cev("Seçicide nokta ya da # eksik"),
    cev(
      "İşaretsiz yazılan ad bir HTML öğesini seçer. Bu adda öğe olmadığı için kural hiçbir yere uygulanmaz.",
    ),
    cev("Sınıfın önündeki nokta ya da kimliğin önündeki # unutulmuş."),
    "kart {\n  color: navy;\n}",
    ".kart {\n  color: navy;\n}",
    "w03-css-kurali",
  ),
  d(
    "medya-iki-nokta",
    /ile değeri arasında : eksik/,
    cev("Ortam sorgusunda : eksik"),
    cev(
      "Koşul (max-width: 600px) biçiminde yazılır. Bozuk koşulun içindeki kurallar hiç uygulanmaz.",
    ),
    cev("İki nokta unutulmuş."),
    "@media (max-width 600px) {\n  p {\n    color: navy;\n  }\n}",
    "@media (max-width: 600px) {\n  p {\n    color: navy;\n  }\n}",
    "w06-duyarli-tasarim",
  ),
  d(
    "aciklama",
    /Açıklama --> ile/,
    cev("Açıklama kapatılmamış"),
    cev(
      "<!-- ile başlayan açıklama --> görülene kadar sürer; arada kalan her şey gizlenir.",
    ),
    cev("Sondaki --> unutulmuş ya da iki tire yerine tek tire yazılmış."),
    "<!-- Menü burada başlar\n<p>Hoş geldin</p>",
    "<!-- Menü burada başlar -->\n<p>Hoş geldin</p>",
    "w00-html-nedir",
  ),
  d(
    "tirnak",
    /Tırnak kapatılmamış/,
    cev("CSS'te tırnak kapatılmamış"),
    cev(
      "Açılan tırnak aynı satırda kapanmadı. Tarayıcı satırın kalanını metnin içinde sayar.",
    ),
    cev("Yazı tipi adında ya da content değerinde kapanış tırnağı unutulmuş."),
    'p {\n  font-family: "Segoe UI;\n}',
    'p {\n  font-family: "Segoe UI";\n}',
    "w03-css-kurali",
  ),
  d(
    "suslu-acik",
    /Bu \{ işareti kapatılmamış|Bir önceki kural \}/,
    cev("Kural } ile kapatılmamış"),
    cev(
      "Tarayıcı sonraki kuralı bu kuralın içinde sayar; ondan sonraki stiller beklediğin gibi uygulanmaz.",
    ),
    cev(
      "Kuralın sonundaki } silinmiş ya da hiç yazılmamış. Girintiye bakmak eksiği gösterir.",
    ),
    ".kart {\n  color: navy;\n\n.dugme {\n  color: white;\n}",
    ".kart {\n  color: navy;\n}\n\n.dugme {\n  color: white;\n}",
    "w03-css-kurali",
  ),
  d(
    "suslu-fazla",
    /Fazladan \} var/,
    cev("Fazladan } var"),
    cev(
      "Kapatılacak açık bir kural yokken } yazılmış. Tarayıcı onu bir sonraki kuralın parçası sayar ve o kuralı atlar.",
    ),
    cev(
      "Kural iki kez kapatılmış ya da üstteki bir satır silinirken } geride kalmış.",
    ),
    "p {\n  color: navy;\n}\n}",
    "p {\n  color: navy;\n}",
    "w03-css-kurali",
  ),
  d(
    "secici-yok",
    /\{ işaretinden önce seçici yok/,
    cev("Seçici yazılmamış"),
    cev(
      "{ işaretinden önce stilin hangi öğeye uygulanacağı söylenmemiş; kural hiçbir öğeye uymaz.",
    ),
    cev("Seçici silinmiş ya da bir önceki satırda } ile birlikte kalmış."),
    "{\n  color: navy;\n}",
    "p {\n  color: navy;\n}",
    "w03-css-kurali",
  ),
  d(
    "okunamadi",
    /okunamadı\. Bildirim/,
    cev("Bildirim okunamadı"),
    cev(
      'CSS bildirimi "özellik: değer;" biçimindedir. Bu satır o biçime uymadığı için atlandı.',
    ),
    cev("İki nokta unutulmuş ya da yerine = yazılmış."),
    "p {\n  color navy;\n}",
    "p {\n  color: navy;\n}",
    "w03-css-kurali",
  ),
  d(
    "noktali-virgul",
    /sonunda noktalı virgül eksik/,
    cev("Noktalı virgül eksik"),
    cev("İki bildirim tek bildirim gibi okundu; ikisi de uygulanmaz."),
    cev(
      "Satır sonundaki ; unutulmuş. Son bildirimden sonra da yazmak, yeni satır eklerken bu hatayı önler.",
    ),
    "p {\n  color: navy\n  font-size: 18px;\n}",
    "p {\n  color: navy;\n  font-size: 18px;\n}",
    "w03-css-kurali",
  ),
  d(
    "birim",
    /sayının birimi eksik/,
    cev("Sayının birimi eksik"),
    cev(
      "Uzunluk isteyen özellikte 0 dışındaki sayılar birim ister. Birimsiz değer geçersizdir ve satır atlanır.",
    ),
    cev(
      "px, rem ya da % yazılmamış. line-height gibi birkaç özellik birimsiz sayı kabul eder.",
    ),
    ".kart {\n  padding: 16;\n}",
    ".kart {\n  padding: 16px;\n}",
    "w04-kutu-modeli",
  ),
  d(
    "deger-yok",
    /değeri yazılmamış/,
    cev("Özelliğin değeri yok"),
    cev("İki noktadan sonra değer yazılmadığı için bildirim atlandı."),
    cev("Satır yarım bırakılmış."),
    "p {\n  color: ;\n}",
    "p {\n  color: navy;\n}",
    "w03-css-kurali",
  ),
  d(
    "ozellik",
    /bilinen bir CSS özelliği değil/,
    cev("Bilinmeyen CSS özelliği"),
    cev(
      "Tarayıcı bu adda bir özellik tanımaz; satırı sessizce atlar, öteki satırları uygular.",
    ),
    cev(
      "Özellik adında yazım yanlışı var ya da başka bir dildeki ad kullanılmış: fontSize yerine font-size yazılır.",
    ),
    "p {\n  colour: navy;\n}",
    "p {\n  color: navy;\n}",
    "w03-css-kurali",
  ),
  d(
    "deger",
    /değerini kabul etmez/,
    cev("Değer bu özelliğe uymuyor"),
    cev(
      "Özellik doğru, ama yazılan değer onun kabul ettiklerinden biri değil. Tarayıcı satırı atlar.",
    ),
    cev(
      "Renk adı Türkçe yazılmış, # işareti unutulmuş ya da sayı ile birim arasına boşluk girmiş.",
    ),
    "p {\n  color: lacivert;\n}",
    "p {\n  color: navy;\n}",
    "w03-renk-ve-yazi",
  ),
  d(
    "etiket-sonu",
    /etiketinin sonundaki > eksik/,
    cev("Etiketin sonundaki > eksik"),
    cev("Etiket bitmediği için sonraki yazılar da etiketin parçası sayılır."),
    cev("> yazılmamış ya da bir nitelikte açılan tırnak kapatılmamış."),
    "<h1>Merhaba</h1\n",
    "<h1>Merhaba</h1>",
    "w00-ilk-sayfa",
  ),
  d(
    "sira",
    /kapatılmadan <\/[\w-]+> yazılmış/,
    cev("Etiketler yanlış sırada kapatılmış"),
    cev(
      "En son açılan öğe en önce kapanır. Sıra bozulunca tarayıcı eksikleri kendine göre tamamlar ve sayfa beklenmedik görünebilir.",
    ),
    cev(
      "İki bitiş etiketinin yeri karışmış ya da içteki öğenin bitiş etiketi unutulmuş.",
    ),
    "<p>Bu <strong>önemli</p></strong>",
    "<p>Bu <strong>önemli</strong></p>",
    "w00-ilk-sayfa",
  ),
  d(
    "acik-yok",
    /var ama açık bir/,
    cev("Bitiş etiketinin başlangıcı yok"),
    cev("Kapatılacak açık bir öğe bulunmadığı için bitiş etiketi atlandı."),
    cev(
      "Başlangıç etiketi silinmiş, adı farklı yazılmış ya da öğe iki kez kapatılmış.",
    ),
    "<p>Merhaba</p></div>",
    "<div><p>Merhaba</p></div>",
    "w00-ilk-sayfa",
  ),
  d(
    "bitis-olmaz",
    /bitiş etiketi olmaz/,
    cev("Bu öğe kapatılmaz"),
    cev(
      "br, img, input ve hr gibi öğelerin içeriği yoktur; bu yüzden bitiş etiketleri de olmaz.",
    ),
    cev("Bütün öğelerin kapatıldığı düşünülmüş."),
    "<p>Birinci satır<br></br>İkinci satır</p>",
    "<p>Birinci satır<br>İkinci satır</p>",
    "w00-baglantilar-ve-resimler",
  ),
  d(
    "bilinmeyen",
    /bilinen bir HTML öğesi değil/,
    cev("Bilinmeyen HTML öğesi"),
    cev(
      "Tarayıcı içindeki yazıyı gösterir, ama öğeye başlık ya da paragraf gibi bir anlam ve görünüm vermez.",
    ),
    cev("Öğe adı yanlış ya da Türkçe yazılmış."),
    "<baslik>Haberler</baslik>",
    "<h1>Haberler</h1>",
    "w00-html-nedir",
  ),
  d(
    "kimlik",
    /Kimlik sayfada bir kez/,
    cev("Aynı id iki kez kullanılmış"),
    cev(
      "id sayfada tek bir öğeyi gösterir. Yinelenirse JavaScript yalnız ilkini bulur; etiket ve sayfa içi bağlantılar da ilkine gider.",
    ),
    cev(
      "Bir bölüm kopyalanırken id değiştirilmemiş. Birden çok öğe için class kullanılır.",
    ),
    '<p id="not">Bir</p>\n<p id="not">İki</p>',
    '<p class="not">Bir</p>\n<p class="not">İki</p>',
    "w03-css-kurali",
  ),
  d(
    "alt",
    /alt metni yok/,
    cev("Resmin alt metni yok"),
    cev(
      "Resmi göremeyen kişi ve resim yüklenmediğinde herkes, ne olduğunu alt metninden öğrenir.",
    ),
    cev('alt niteliği unutulmuş. Resim yalnız süsse alt="" yazılır.'),
    '<img src="kedi.svg">',
    '<img src="kedi.svg" alt="Pencerede uyuyan kedi">',
    "w00-baglantilar-ve-resimler",
  ),
  d(
    "etiketsiz",
    /alanının etiketi yok/,
    cev("Form alanının etiketi yok"),
    cev(
      "Ekran okuyucu alana ne yazılacağını söyleyemez; yazıya tıklamak da alanı seçmez.",
    ),
    cev(
      "Yanına düz yazı konmuş, ama label ile alana bağlanmamış. label içindeki for, alanın id değeriyle aynı olmalıdır.",
    ),
    '<p>Adın</p>\n<input id="ad">',
    '<label for="ad">Adın</label>\n<input id="ad">',
    "w02-formlar",
  ),
  d(
    "adsiz",
    /öğesinin adı yok/,
    cev("Düğmenin ya da bağlantının adı yok"),
    cev(
      'İçinde yazı olmadığı için ekran okuyucu yalnız "düğme" der; ne işe yaradığı anlaşılmaz.',
    ),
    cev("Yalnız simge kullanılmış. Yazı ekle ya da aria-label ile adını ver."),
    '<button type="button"></button>',
    '<button type="button">Kaydet</button>',
    "w01-anlamli-yapi",
  ),
  d(
    "dil",
    /Sayfanın dili belirtilmemiş/,
    cev("Sayfanın dili belirtilmemiş"),
    cev(
      "Ekran okuyucu yazıları yanlış dilin sesiyle okuyabilir; tarayıcı da çeviri önerirken yanılabilir.",
    ),
    cev("html öğesine lang niteliği yazılmamış."),
    "<html>\n<body><p>Merhaba</p></body>\n</html>",
    '<html lang="tr">\n<body><p>Merhaba</p></body>\n</html>',
    "w00-ilk-sayfa",
  ),
  d(
    "duzey",
    /başlığına atlanmış/,
    cev("Başlık düzeyi atlanmış"),
    cev(
      "Başlıklar sayfanın içindekiler listesidir. h1'den sonra h3 gelirse arada eksik bir bölüm varmış gibi görünür.",
    ),
    cev(
      "Başlık, düzeyine göre değil yazı boyuna göre seçilmiş. Boyu CSS ile değiştir.",
    ),
    "<h1>Tarifler</h1>\n<h3>Mercimek çorbası</h3>",
    "<h1>Tarifler</h1>\n<h2>Mercimek çorbası</h2>",
    "w00-basliklar-ve-metin",
  ),
  d(
    "kapanmamis",
    /<[\w-]+> kapatılmamış/,
    cev("Öğe kapatılmamış"),
    cev(
      "Tarayıcı öğenin nerede bittiğini bilemez; sonraki içerik de onun içinde sayılır ve onun stilini alır.",
    ),
    cev("Bitiş etiketi unutulmuş ya da / işareti yazılmamış."),
    "<div>\n  <p>Merhaba</p>",
    "<div>\n  <p>Merhaba</p>\n</div>",
    "w00-ilk-sayfa",
  ),
  d(
    "uygulanmiyor",
    null,
    cev("Stil yazdım ama uygulanmıyor"),
    cev(
      "Aynı özelliği daha güçlü bir seçici de veriyorsa o kazanır. id seçicisi sınıftan, sınıf da öğe adından güçlüdür; eşitlikte sonra yazılan geçerlidir.",
    ),
    cev(
      "Seçici başka bir öğeyi gösteriyor, daha güçlü bir kural var ya da sınıf adında HTML ile CSS arasında yazım farkı var.",
    ),
    "#fiyat { color: navy; }\n.indirim { color: crimson; }",
    ".fiyat { color: navy; }\n.indirim { color: crimson; }",
    "w03-oncelik-ve-kalitim",
  ),
  d(
    "ortalanmiyor",
    null,
    cev("Kutu ortalanmıyor"),
    cev(
      "margin: 0 auto kalan boşluğu iki yana böler. Blok öğe zaten bütün satırı kaplıyorsa bölünecek boşluk yoktur.",
    ),
    cev(
      "Genişlik verilmemiş. Bir kutunun içindekileri ortalamak istiyorsan kapsayıcıda display: flex ile justify-content: center kullan.",
    ),
    ".kart {\n  margin: 0 auto;\n}",
    ".kart {\n  width: 320px;\n  margin: 0 auto;\n}",
    "w04-kutu-modeli",
  ),
  d(
    "dikey",
    null,
    cev("Dikey ortalama çalışmıyor"),
    cev(
      "vertical-align yalnız satır içi öğelerde ve tablo hücrelerinde etkilidir; blok kutunun içeriğini ortalamaz.",
    ),
    cev(
      "Bu iş için flex kapsayıcıda align-items: center kullanılır. Kapsayıcının yüksekliği içeriğinden büyük olmalıdır.",
    ),
    ".kutu {\n  height: 200px;\n  vertical-align: middle;\n}",
    ".kutu {\n  height: 200px;\n  display: flex;\n  align-items: center;\n}",
    "w05-flexbox",
  ),
  d(
    "tasma",
    null,
    cev("Kutu sayfadan taşıyor"),
    cev(
      "Varsayılan ölçüde iç boşluk ve kenarlık genişliğe eklenir: %100 genişlik ile 20px iç boşluk, kapsayıcıdan 40px geniş bir kutu yapar.",
    ),
    cev(
      "box-sizing: border-box yazılmamış ya da kutuya ekrandan büyük sabit bir genişlik verilmiş.",
    ),
    ".kart {\n  width: 100%;\n  padding: 20px;\n}",
    ".kart {\n  box-sizing: border-box;\n  width: 100%;\n  padding: 20px;\n}",
    "w04-kutu-modeli",
  ),
  d(
    "satirici",
    null,
    cev("Genişlik ve yükseklik etki etmiyor"),
    cev(
      "Satır içi öğeler (span, a, strong) genişliğini içindeki yazıdan alır; width ve height onlarda yok sayılır.",
    ),
    cev(
      "Öğe satır içi. display: inline-block ya da block yapınca ölçüler geçerli olur.",
    ),
    ".etiket {\n  display: inline;\n  width: 120px;\n}",
    ".etiket {\n  display: inline-block;\n  width: 120px;\n}",
    "w04-blok-ve-satirici",
  ),
  d(
    "zindex",
    null,
    cev("z-index işe yaramıyor"),
    cev(
      "z-index yalnız konumlandırılmış öğelerde ve flex ile grid çocuklarında çalışır.",
    ),
    cev(
      "position yazılmamış ya da öğe, daha altta kalan bir kapsayıcının içinde. İkinci durumda kapsayıcının z-index değeri değiştirilir.",
    ),
    ".menu {\n  z-index: 10;\n}",
    ".menu {\n  position: relative;\n  z-index: 10;\n}",
    "w05-konumlandirma",
  ),
  d(
    "mutlak",
    null,
    cev("position: absolute öğesi yanlış yere gidiyor"),
    cev(
      "Öğe, konumlandırılmış en yakın kapsayıcıya göre yerleşir. Öyle bir kapsayıcı yoksa sayfanın köşesine gider.",
    ),
    cev("Kapsayıcıya position: relative yazılmamış."),
    ".kart { padding: 16px; }\n.rozet {\n  position: absolute;\n  top: 0;\n  right: 0;\n}",
    ".kart {\n  position: relative;\n  padding: 16px;\n}\n.rozet {\n  position: absolute;\n  top: 0;\n  right: 0;\n}",
    "w05-konumlandirma",
  ),
  d(
    "sigmiyor",
    null,
    cev("Kartlar alt satıra geçmiyor"),
    cev(
      "Flex kapsayıcı varsayılan olarak öğeleri tek satırda tutar; yer daralınca onları küçültür ya da taşırır.",
    ),
    cev("flex-wrap: wrap yazılmamış."),
    ".kartlar {\n  display: flex;\n}",
    ".kartlar {\n  display: flex;\n  flex-wrap: wrap;\n}",
    "w05-flexbox",
  ),
  d(
    "telefon",
    null,
    cev("Sayfa telefonda küçücük görünüyor"),
    cev(
      "viewport bilgisi yoksa telefon sayfayı geniş bir masaüstü sayfası sayıp küçültür; @media koşulları da beklediğin genişlikte çalışmaz.",
    ),
    cev("head içindeki meta viewport satırı unutulmuş."),
    "<head>\n  <title>Menü</title>\n</head>",
    '<head>\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Menü</title>\n</head>',
    "w06-duyarli-tasarim",
  ),
  d(
    "gecis",
    null,
    cev("Geçiş yalnız tek yönde çalışıyor"),
    cev(
      "transition :hover içinde yazılırsa fare ayrılınca kural da kalkar ve renk bir anda geri döner.",
    ),
    cev(
      "transition öğenin kendi kuralına yazılmalıdır. display gibi ara değeri olmayan özelliklerde geçiş görülmez.",
    ),
    ".dugme:hover {\n  background: navy;\n  transition: background 0.2s;\n}",
    ".dugme {\n  transition: background 0.2s;\n}\n.dugme:hover {\n  background: navy;\n}",
    "w06-gecis-ve-hareket",
  ),
  d(
    "bulunamadi",
    null,
    cev("JavaScript öğeyi bulamıyor (null)"),
    cev(
      "Tarayıcı sayfayı yukarıdan aşağıya okur. Betik, öğe henüz oluşmadan çalışırsa querySelector null döndürür.",
    ),
    cev(
      "script öğeden önce yazılmış ya da seçicide # veya . unutulmuş. Ayrı dosyada defer kullanmak da çözer.",
    ),
    '<script>\n  document.querySelector("#sayac").textContent = "0";\n</script>\n<p id="sayac"></p>',
    '<p id="sayac"></p>\n<script>\n  document.querySelector("#sayac").textContent = "0";\n</script>',
    "w07-uc-dil-birlikte",
  ),
  d(
    "yenileniyor",
    null,
    cev("Form gönderilince sayfa yenileniyor"),
    cev(
      "Form varsayılan olarak bilgiyi sunucuya gönderir ve sayfayı yeniden açar; JavaScript'in yaptığı değişiklik kaybolur.",
    ),
    cev("Olay içinde preventDefault() çağrılmamış."),
    'form.addEventListener("submit", () => {\n  kaydet();\n});',
    'form.addEventListener("submit", (olay) => {\n  olay.preventDefault();\n  kaydet();\n});',
    "w02-form-denetimi",
  ),
];

export const webHatasi = (ileti: string): HataMaddesi | undefined =>
  WEB_HATALARI.find((h) => h.kalip.test(ileti));
