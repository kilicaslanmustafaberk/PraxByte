/** HTML ve CSS sorularının ikinci bölümü (0.9.5): az sorusu olan dersler. Ölçüler web-dogrula.mjs içindedir. */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("web");
const t = tahminKur("web", "Tarayıcı ne gösterir?");

export const HATALAR_2: HataSorusu[] = [
  h(
    "alt-eksik",
    "w00-baglantilar-ve-resimler",
    "Kolay",
    "mantik",
    "Resim yüklenmezse de ne anlattığı okunabilsin.",
    `
<h2>Ulaşım</h2>
<img src="harita.png">`,
    2,
    "Resmin yerinde “Ulaşım haritası” yazar.",
    [
      '<img src="harita.png" alt="Ulaşım haritası">',
      '<img src="harita.png" title="Ulaşım haritası">',
      '<img src="harita.png" name="Ulaşım haritası">',
    ],
    [
      "alt niteliği yok; resmin yerine geçecek yazı verilmemiş.",
      "img öğesinin bitiş etiketi unutulmuş.",
      "Resim h2'den sonra kullanılamaz.",
    ],
    "alt, resim görünmediğinde yerine geçer; ekran okuyucu da onu okur. title yalnız fareyle üzerine gelince çıkan ipucudur.",
  ),
  h(
    "gezinme-ogesi",
    "w01-anlamli-yapi",
    "Kolay",
    "mantik",
    "Ekran okuyucu bu bölümü sayfa gezinmesi olarak tanısın.",
    `
<div class="nav"><a href="#menu">Menü</a></div>
<h2 id="menu">Menü</h2>`,
    1,
    "Bağlantı bir gezinme bölgesinin içindedir.",
    [
      '<nav><a href="#menu">Menü</a></nav>',
      '<div id="nav"><a href="#menu">Menü</a></div>',
      '<section class="nav"><a href="#menu">Menü</a></section>',
    ],
    [
      "div'in anlamı yoktur; sınıf adı da ona anlam kazandırmaz.",
      "Bağlantı div içinde çalışmaz.",
      "Gezinme bölümü sayfanın sonunda olmalıdır.",
    ],
    "nav öğesi gezinme bölgesi demektir. class ve id değerleri yalnız senin seçtiğin adlardır; tarayıcı onlardan anlam çıkarmaz.",
  ),
  h(
    "eposta-turu",
    "w02-form-denetimi",
    "Orta",
    "mantik",
    "@ işareti olmayan yazı e-posta alanında geçersiz sayılsın.",
    `
<form>
  <input type="text" name="posta" value="ada.ornek" required>
</form>`,
    2,
    "Alan geçersizdir; form gönderilmez.",
    [
      '  <input type="email" name="posta" value="ada.ornek" required>',
      '  <input type="text" name="email" value="ada.ornek" required>',
      '  <input type="text" name="posta" value="ada.ornek" minlength="5" required>',
    ],
    [
      'type="text" her yazıyı kabul eder; e-posta biçimine bakmaz.',
      "required yalnız sayı alanlarında çalışır.",
      "value yazılınca denetim yapılmaz.",
    ],
    "Biçim denetimini type belirler. name, verinin gönderilirken taşıyacağı addır. Gerçek uygulamada sunucu da denetlemelidir.",
  ),
  h(
    "yapiskan-baslik",
    "w05-konumlandirma",
    "Orta",
    "mantik",
    "Sayfa kaydırılınca başlık üst kenara yapışsın.",
    `
<h2 class="b">Günün programı</h2>

.b {
  position: sticky;
}`,
    4,
    "Başlık üst kenarda kalır.",
    [
      "  position: sticky; top: 0;",
      "  position: sticky; margin-top: 0;",
      "  position: static; top: 0;",
    ],
    [
      "Nereye yapışacağı yazılmamış; top değeri gerekir.",
      "sticky yalnız div öğesinde çalışır.",
      "Başlığın yüksekliği belirtilmemiş.",
    ],
    "sticky, top gibi bir sınır verilince o sınırda tutunur. Sınır yoksa öğe olağan yerinde kalır ve sayfayla kayar.",
  ),
  h(
    "dikey-ortala",
    "w05-flexbox",
    "Kolay",
    "mantik",
    "Yazı, 100 piksellik kutuda dikeyde ortalansın.",
    `
<div class="f"><b>Açık</b></div>

.f {
  display: flex;
  height: 100px;
  justify-content: center;
}
b { height: 20px; }`,
    6,
    "Yazının üstünde ve altında 40'ar piksel kalır.",
    [
      "  align-items: center;",
      "  text-align: center;",
      "  vertical-align: middle;",
    ],
    [
      "justify-content satır yönünde, yani yatayda hizalar.",
      "height verilen kutuda hizalama yapılamaz.",
      "display: flex tek çocukla çalışmaz.",
    ],
    "Satır yönündeki flex kutusunda justify-content yatay, align-items dikey hizalamadır.",
  ),
  h(
    "gecis-yeri",
    "w06-gecis-ve-hareket",
    "Orta",
    "mantik",
    "Renk, fare gelirken de giderken de yumuşak değişsin.",
    `
<p class="d">Kaydet</p>

.d { background: white; }
.d:hover { background: gold; transition: background 0.3s; }`,
    3,
    "Geçiş iki yönde de 0,3 saniye sürer.",
    [
      ".d { background: white; transition: background 0.3s; }",
      ".d { background: white; transition: background 0.3; }",
      ".d { background: white; animation: background 0.3s; }",
    ],
    [
      "Geçiş yalnız :hover kuralında; fare ayrılınca kural kalkar ve renk birden döner.",
      "background özelliğine geçiş uygulanamaz.",
      "gold adlı bir renk yoktur.",
    ],
    "transition, öğenin olağan kuralına yazılır; o zaman her değişiklikte geçerlidir. Süre birimsiz yazılamaz: 0.3s.",
  ),
  h(
    "sinif-yazimi",
    "w07-uc-dil-birlikte",
    "Orta",
    "mantik",
    'JavaScript, classList.add("gizli") ile iletiyi gizleyebilsin.',
    `
<p class="ileti gizli">Kaydedildi</p>

.ileti { color: green; }
.Gizli { display: none; }`,
    4,
    "gizli sınıfını taşıyan ileti görünmez.",
    [
      ".gizli { display: none; }",
      "#gizli { display: none; }",
      "gizli { display: none; }",
    ],
    [
      "Sınıf adında büyük ve küçük harf farklıdır; .Gizli, gizli sınıfını seçmez.",
      "Bir öğede iki sınıf olamaz.",
      "JavaScript'in eklediği sınıf CSS'i etkilemez.",
    ],
    "Üç dil sınıf adı üzerinden anlaşır; adın HTML, CSS ve JavaScript'te aynı yazılması gerekir.",
  ),
  h(
    "baslik-duzeyi",
    "w07-sayfayi-denetlemek",
    "Orta",
    "mantik",
    "Bölüm başlığı doğru düzeyde olsun, yazısı 16 piksel kalsın.",
    `
<h1>Kurslar</h1>
<h4>Resim</h4>

.kucuk { font-size: 16px; }`,
    2,
    "Resim ikinci düzey başlıktır ve 16 pikseldir.",
    [
      '<h2 class="kucuk">Resim</h2>',
      "<h2>Resim</h2>",
      '<p class="kucuk">Resim</p>',
    ],
    [
      "h1'den h4'e atlanmış; başlık düzeyi görünüş için seçilmiş.",
      "Bir sayfada yalnız bir başlık olabilir.",
      "h4 öğesinin içine yazı konamaz.",
    ],
    "Başlık düzeyi sayfanın yapısını anlatır, boyutu CSS belirler. Ekran okuyucu kullananlar sayfada başlıktan başlığa gezer.",
  ),
  h(
    "alan-tirnakli",
    "w05-grid-alanlari",
    "Orta",
    "mantik",
    "Üst bölüm iki sütunu da kaplasın.",
    `
<div class="s"><header>Üst</header><nav>Menü</nav><main>İçerik</main></div>

.s { display: grid; grid-template-columns: 1fr 1fr;
  grid-template-areas: "ust ust" "menu icerik"; }
header { grid-area: "ust"; }`,
    5,
    "Üst bölüm satırın tamamını doldurur.",
    [
      "header { grid-area: ust; }",
      "header { grid-area: .ust; }",
      "header { grid-template-areas: ust; }",
    ],
    [
      "grid-area içinde alan adı tırnaksız yazılır; bu değer geçersizdir.",
      "Alan adı Türkçe olamaz.",
      "Krokide bir ad iki kez yazılamaz.",
    ],
    "Tırnak yalnız krokide kullanılır. grid-area: ust yazılınca öğe, krokide iki sütun kaplayan alana girer.",
  ),
  h(
    "content-eksik",
    "w05-sozde-ogeler",
    "Kolay",
    "mantik",
    "Paragrafın üstünde ince bir şerit görünsün.",
    `
<p>Duyuru</p>

p { line-height: 20px; }
p::before { display: block; height: 6px; background: green; }`,
    4,
    "Yazının üstünde 6 piksellik yeşil şerit vardır.",
    [
      'p::before { content: ""; display: block; height: 6px; background: green; }',
      'p::before { text: ""; display: block; height: 6px; background: green; }',
      "p::before { display: block; min-height: 6px; background: green; }",
    ],
    [
      "content yazılmadığı için sözde öğe hiç oluşmaz.",
      "Sözde öğeye yükseklik verilemez.",
      "Şerit için ::after gerekir.",
    ],
    "content olmadan sözde öğe oluşmaz, öteki özellikler de işe yaramaz. Yalnız süs isteniyorsa boş metin yeterlidir.",
  ),
  h(
    "cift-satirlar",
    "w05-sozde-ogeler",
    "Orta",
    "mantik",
    "İkinci, dördüncü, altıncı… satırlar kırmızı olsun.",
    `
<ul><li>Bir</li><li>İki</li><li>Üç</li><li>Dört</li></ul>

li:nth-child(2) { color: red; }`,
    3,
    "İki ve Dört kırmızıdır.",
    [
      "li:nth-child(even) { color: red; }",
      "li:nth-child(odd) { color: red; }",
      "li:nth-child(4) { color: red; }",
    ],
    [
      "nth-child(2) yalnız ikinci satırı seçer.",
      "nth-child saymaya 0'dan başlar.",
      "nth-child listede kullanılamaz.",
    ],
    "even ya da 2n, ikiye bölünebilen bütün sıraları seçer. Tek bir sayı ise yalnız o sıradaki öğeyi seçer.",
  ),
  h(
    "calc-bosluk",
    "w06-hesaplanan-olculer",
    "Orta",
    "mantik",
    "İçerik, 200 piksellik menüden kalan yeri alsın.",
    `
<main>İçerik</main>

body { margin: 0; }
main { width: calc(100%-200px); }`,
    4,
    "Sayfa 600 pikselken içerik 400 piksel olur.",
    [
      "main { width: calc(100% - 200px); }",
      "main { width: calc(100% -200px); }",
      "main { width: 100% - 200px; }",
    ],
    [
      "Eksi işaretinin iki yanında boşluk yok; değer geçersiz sayılır.",
      "Yüzde ile piksel aynı işlemde kullanılamaz.",
      "calc yalnız height özelliğinde çalışır.",
    ],
    "calc içinde + ve − işaretlerinin iki yanında boşluk zorunludur. Geçersiz değer yok sayılınca kutu bütün genişliği kaplar.",
  ),
  h(
    "min-max-ters",
    "w06-hesaplanan-olculer",
    "Orta",
    "mantik",
    "Kutu en çok 500 piksel olsun, telefonda daralsın.",
    `
<main>İçerik</main>

body { margin: 0; }
main { width: max(100%, 500px); }`,
    4,
    "Geniş ekranda 500, 375 piksellik telefonda 375 piksel olur.",
    [
      "main { width: min(100%, 500px); }",
      "main { width: calc(100% - 500px); }",
      "main { width: clamp(500px, 100%, 900px); }",
    ],
    [
      "max büyük olanı seçer; kutu 500'ün altına inmez ve geniş ekranda da sınırlanmaz.",
      "max içinde yüzde kullanılamaz.",
      "500px değeri tırnak içinde yazılmalıdır.",
    ],
    "min küçük olanı seçer. Bu yüzden “en çok” demek için min kullanılır.",
  ),
  h(
    "oran-iki-boyut",
    "w06-resim-orani",
    "Kolay",
    "mantik",
    "Video kutusu 16 / 9 oranında olsun.",
    `
<div class="v">Video</div>

.v { width: 320px; height: 320px; aspect-ratio: 16 / 9; }`,
    3,
    "Kutu 320 × 180 piksel olur.",
    [
      ".v { width: 320px; aspect-ratio: 16 / 9; }",
      ".v { width: 320px; height: 320px; aspect-ratio: 16:9; }",
      ".v { height: 320px; aspect-ratio: 16 / 9; }",
    ],
    [
      "Genişlik de yükseklik de verilmiş; oran kullanılmıyor.",
      "aspect-ratio yalnız resimlerde çalışır.",
      "Oranda büyük sayı sona yazılmalıdır.",
    ],
    "Tarayıcı, oranı yalnız boyutlardan biri boş bırakıldığında kullanır: 320 ÷ 16 × 9 = 180.",
  ),
];

export const TAHMINLER_2: TahminSorusu[] = [
  t(
    "yorum-gorunmez",
    "w00-html-nedir",
    "Kolay",
    `
<!-- Yazın güncelle -->
<p>Hafta sonu açığız.</p>`,
    [
      "Yalnız “Hafta sonu açığız.”",
      "İki satırın ikisi de",
      "Yalnız “Yazın güncelle”",
      "Boş sayfa",
    ],
    "<!-- ile --> arası yorumdur: sayfada görünmez, ama kaynağa bakan herkes okur. Gizli bilgi yazılmaz.",
  ),
  t(
    "sekme-basligi",
    "w00-ilk-sayfa",
    "Kolay",
    `
<title>Köşe Kafe</title>
<h1>Menü</h1>
<p>Çay</p>`,
    ["Menü ve Çay", "Köşe Kafe, Menü ve Çay", "Yalnız Köşe Kafe", "Yalnız Çay"],
    "title yazısı tarayıcı sekmesinde ve arama sonuçlarında çıkar, sayfanın içinde görünmez. Sayfadaki büyük başlık h1'dir.",
    "Sayfanın içinde hangi yazılar görünür?",
  ),
  t(
    "br-ve-paragraf",
    "w00-basliklar-ve-metin",
    "Kolay",
    `
<p>Ada Kaya<br>Çiçek Sokak 5</p>
<p>Ankara</p>`,
    [
      "2 paragraf, 3 satır",
      "3 paragraf, 3 satır",
      "2 paragraf, 2 satır",
      "1 paragraf, 3 satır",
    ],
    "br aynı paragrafın içinde satır başı yapar; yeni paragraf açmaz.",
    "Kaç paragraf, kaç satır yazı vardır?",
  ),
  t(
    "href-siz",
    "w00-baglantilar-ve-resimler",
    "Orta",
    `
<a>Adres</a>
<a href="#saatler">Saatler</a>
<p id="saatler">09.00 - 18.00</p>`,
    ["Yalnız Saatler", "İkisi de", "Yalnız Adres", "Hiçbiri"],
    "a öğesini bağlantı yapan href niteliğidir. Adres gidecek yeri olmadığı için düz yazı gibi davranır.",
    "Hangi yazı tıklanabilir bir bağlantıdır?",
  ),
  t(
    "altbilgi-yeri",
    "w01-anlamli-yapi",
    "Orta",
    `
<footer>İletişim</footer>
<main>Duyurular</main>`,
    [
      "İletişim üstte, Duyurular altta",
      "Duyurular üstte, İletişim altta",
      "İkisi yan yana",
      "İletişim ekranın en altında",
    ],
    "Anlamlı öğeler yeri değil anlamı bildirir. Tarayıcı kaynaktaki sırayla alt alta dizer; altbilgiyi sona sen yazarsın.",
  ),
  t(
    "bos-zorunlu",
    "w02-form-denetimi",
    "Orta",
    `
<input required>
<input required value="Ada">
<input type="number" min="1" max="10">
<input type="number" min="1" max="10" value="12">`,
    ["2", "1", "3", "4"],
    "Birincisi zorunlu ama boş, dördüncüsü 10'u aşıyor. Üçüncüsü boştur, ama zorunlu olmadığı için geçerlidir.",
    "Kaç alan geçersizdir?",
  ),
  t(
    "virgullu-secici",
    "w03-css-kurali",
    "Kolay",
    `
<h2 class="not">Uyarı</h2>
<h2>Saatler</h2>
<p>Geç kalma.</p>

.not, p { color: green; }`,
    ["Uyarı ve Geç kalma.", "Yalnız Uyarı", "Yalnız Geç kalma.", "Üçü de"],
    "Virgül “ya da” demektir: kural hem not sınıfını taşıyan öğeye hem de bütün p öğelerine uygulanır.",
    "Hangi yazılar yeşil olur?",
  ),
  t(
    "bitisik-secici",
    "w03-css-kurali",
    "Orta",
    `
<p class="not">Bir</p>
<div class="not">İki</div>
<p>Üç</p>

p.not { color: green; }`,
    ["Yalnız Bir", "Bir ve İki", "Bir ve Üç", "Üçü de"],
    "Arada boşluk ya da virgül olmayınca iki koşul birlikte aranır: hem p öğesi olacak hem not sınıfını taşıyacak.",
    "Hangi yazılar yeşil olur?",
  ),
  t(
    "gizli-yer-tutar",
    "w04-blok-ve-satirici",
    "Orta",
    `
<div class="a">A</div>
<div class="b">B</div>
<div>C</div>

div { height: 40px; }
.a { display: none; }
.b { visibility: hidden; }`,
    ["48 piksel", "8 piksel", "88 piksel", "40 piksel"],
    "display: none kutuyu tümüyle kaldırır. visibility: hidden görüntüyü gizler, yerini bırakır: 8 + 40 = 48.",
    "C, sayfanın üst kenarından kaç piksel aşağıdadır? (body boşluğu 8 piksel)",
  ),
  t(
    "satir-ici-blok",
    "w04-blok-ve-satirici",
    "Orta",
    `
<b>A</b><b>B</b><b>C</b>

b { display: inline-block; width: 100px; }`,
    ["208 piksel", "8 piksel", "108 piksel", "308 piksel"],
    "inline-block kutular yan yana dizilir ve verilen genişliği kullanır: 8 + 100 + 100 = 208.",
    "C, sol kenardan kaç piksel içeridedir? (body boşluğu 8 piksel)",
  ),
  t(
    "span-ve-aralik",
    "w05-grid",
    "Zor",
    `
<div class="g"><b class="u">A</b><b>B</b></div>

.g { display: grid; grid-template-columns: 100px 100px 100px; gap: 10px; }
.u { grid-column: span 2; }`,
    ["210 piksel", "200 piksel", "220 piksel", "100 piksel"],
    "A iki sütunu ve aralarındaki boşluğu kaplar: 100 + 10 + 100.",
    "A kaç piksel genişliktedir?",
  ),
  t(
    "absolute-baba",
    "w05-konumlandirma",
    "Orta",
    `
<div class="dis"><b>!</b></div>

.dis { margin-left: 50px; height: 40px; }
b { position: absolute; left: 0; }`,
    ["0 piksel", "58 piksel", "50 piksel", "8 piksel"],
    "Üstteki kutunun position değeri yok; b sayfanın kenarını ölçü alır. .dis kuralına position: relative eklenseydi 58 olurdu.",
    "! işareti sol kenardan kaç piksel içeridedir? (body boşluğu 8 piksel)",
  ),
  t(
    "en-cok-genislik",
    "w06-duyarli-tasarim",
    "Kolay",
    `
<main>Haberler</main>

body { margin: 0; }
main { width: 100%; max-width: 400px; }`,
    [
      "600'de 400, 320'de 320 piksel",
      "İkisinde de 400 piksel",
      "600'de 600, 320'de 320 piksel",
      "600'de 400, 320'de 400 piksel",
    ],
    "width ekranı izler, max-width üst sınırı koyar. Dar ekranda sınıra gelinmediği için taşma olmaz.",
    "Sayfa 600 ve 320 piksel genişlikteyken main kaç pikseldir?",
  ),
  t(
    "kaydirma-komsu",
    "w06-gecis-ve-hareket",
    "Zor",
    `
<div class="a">A</div>
<div class="b">B</div>

div { height: 40px; }
.a { transform: translateY(100px); }`,
    ["48 piksel", "148 piksel", "108 piksel", "8 piksel"],
    "transform yalnız A'nın çizildiği yeri değiştirir; A'nın ayrılan yeri korunur ve B kıpırdamaz: 8 + 40.",
    "B, üst kenardan kaç piksel aşağıdadır? (body boşluğu 8 piksel)",
  ),
  t(
    "iki-sinif",
    "w07-uc-dil-birlikte",
    "Orta",
    `
<p class="ileti">Bir</p>
<p class="ileti acik">İki</p>
<p class="acik">Üç</p>

.ileti { display: none; }
.ileti.acik { display: block; }`,
    ["İki ve Üç", "Yalnız İki", "Yalnız Üç", "Bir ve İki"],
    "Bir gizlidir. İki, iki sınıfı birden taşıdığı için açılır. Üç'te ileti sınıfı olmadığından hiç gizlenmemiştir.",
    "Hangi yazılar görünür?",
  ),
  t(
    "dar-ekranda-tasma",
    "w07-sayfayi-denetlemek",
    "Orta",
    `
<table><tr><td>Program</td></tr></table>

body { margin: 0; }
table { width: 500px; }`,
    [
      "Yalnız dar ekranda, 125 piksel",
      "İki ekranda da",
      "Hiçbirinde",
      "Yalnız geniş ekranda, 100 piksel",
    ],
    "Sabit 500 piksel, 375 piksellik telefona sığmaz: 500 - 375 = 125. Denetlerken sayfaya dar ekranda da bak.",
    "Sayfa 600 ve 375 piksel genişlikteyken tablo nerede taşar?",
  ),
  t(
    "alan-iki-satir",
    "w05-grid-alanlari",
    "Orta",
    `
<div class="g"><b class="c">C</b></div>

body { margin: 0; }
.g { display: grid; width: 600px;
  grid-template-columns: 100px 1fr;
  grid-template-areas: "a b" "a c"; }
.c { grid-area: c; }`,
    ["500 piksel", "600 piksel", "300 piksel", "100 piksel"],
    "c alanı ikinci satırda, ikinci sütundadır. a alanı ilk sütunu iki satır boyunca tutar; ikinci sütuna 600 − 100 = 500 kalır.",
    "C kutusu kaç piksel genişliktedir?",
  ),
  t(
    "uclu-gizle",
    "w05-sozde-ogeler",
    "Orta",
    `
<ul><li>1</li><li>2</li><li>3</li><li>4</li><li>5</li><li>6</li><li>7</li></ul>

li:nth-child(3n) { display: none; }`,
    ["1, 2, 4, 5, 7", "1, 2, 4, 5, 6, 7", "3, 6", "4, 5, 6, 7"],
    "3n; 3 ve 6. sıraları seçer. Bu ikisi gizlenir, kalan beş satır görünür.",
    "Hangi satırlar görünür?",
  ),
  t(
    "max-yazi",
    "w06-hesaplanan-olculer",
    "Orta",
    `
<h1>Haberler</h1>

h1 { font-size: max(2vw, 20px); }`,
    ["20 piksel", "12 piksel", "32 piksel", "8 piksel"],
    "2vw, 600 pikselin yüzde ikisidir: 12. max büyük olanı seçer: 20. Bu yazım yazının 20'den küçük olmasını önler.",
    "Sayfa 600 piksel genişlikteyken başlığın yazı boyutu nedir?",
  ),
  t(
    "orandan-genislik",
    "w06-resim-orani",
    "Zor",
    `
<div class="k">Kapak</div>

.k { height: 90px; aspect-ratio: 16 / 9; }`,
    ["160 piksel", "90 piksel", "51 piksel", "Sayfanın genişliği kadar"],
    "Yükseklik verilmiş, genişlik boş bırakılmış. Tarayıcı genişliği orandan bulur: 90 ÷ 9 × 16 = 160.",
    "Kutu kaç piksel genişliktedir?",
  ),
  t(
    "cover-kutusu",
    "w06-resim-orani",
    "Orta",
    `
<img src="deniz.svg" alt="Deniz">

img { width: 200px; height: 100px; object-fit: cover; }`,
    [
      "200 × 100 piksel",
      "160 × 100 piksel",
      "200 × 125 piksel",
      "640 × 400 piksel",
    ],
    "object-fit kutunun boyutunu değiştirmez; resmin kutunun içine nasıl yerleşeceğini söyler. Oranı 8:5 olan resmin alt ve üst kenarı kesilir.",
    "Asıl boyutu 640 × 400 olan resim sayfada ne kadar yer kaplar?",
  ),
];
