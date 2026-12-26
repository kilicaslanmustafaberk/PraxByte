/**
 * HTML ve CSS soruları (0.9.5). Ölçüler, renkler ve öğe sayıları görünmez tarayıcıda çizilerek sınanır
 * (tools/egitim/web-dogrula.mjs). Sayfa 600 piksel genişliktedir; soruda yazılmadıkça body'nin 8 piksel
 * dış boşluğu vardır.
 */

import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";
import { HATALAR_2, TAHMINLER_2 } from "./web-2.ts";
import { HATALAR_3, TAHMINLER_3 } from "./web-3.ts";
import { HATALAR_4, TAHMINLER_4 } from "./web-4.ts";
import { TAHMINLER_5 } from "./web-5.ts";

const h = hataKur("web");
const t = tahminKur("web", "Tarayıcı ne gösterir?");

export const HATALAR: HataSorusu[] = [
  h(
    "eksik-bitis",
    "w00-html-nedir",
    "Kolay",
    "mantik",
    "Sayfada iki paragraf olsun; aralarında boş paragraf oluşmasın.",
    `
<h1>Duyurular</h1>
<p>Salon cuma kapalı.<p>
<p>Kurs pazartesi başlar.</p>`,
    2,
    "İki paragraf",
    [
      "<p>Salon cuma kapalı.</p>",
      "</p>Salon cuma kapalı.</p>",
      "<p>Salon</p> cuma kapalı.<p>",
    ],
    [
      "Bitiş etiketinde eğik çizgi yok; tarayıcı yeni bir paragraf başlatıyor.",
      "p öğesinin içine yazı konamaz.",
      "h1'den sonra p kullanılamaz.",
    ],
    "<p> her zaman yeni bir paragraf açar. Paragrafı bitiren etiket </p>'dir.",
  ),
  h(
    "sayfa-ici",
    "w00-baglantilar-ve-resimler",
    "Kolay",
    "mantik",
    "Bağlantı, sayfadaki “Ulaşım” bölümüne gitsin.",
    `
<a href="ulasim">Nasıl gelirim?</a>
<h2>Program</h2>
<h2 id="ulasim">Ulaşım</h2>`,
    1,
    "Bağlantı Ulaşım başlığına gider.",
    [
      '<a href="#ulasim">Nasıl gelirim?</a>',
      '<a href="#Ulaşım">Nasıl gelirim?</a>',
      '<a id="#ulasim">Nasıl gelirim?</a>',
    ],
    [
      "# işareti yok; tarayıcı ulasim adlı başka bir sayfa arıyor.",
      "id değeri h2 öğesine yazılamaz.",
      "Bağlantı, gittiği bölümden sonra yazılmalı.",
    ],
    "Aynı sayfadaki bölüm, # ve o öğenin id değeriyle gösterilir.",
  ),
  h(
    "etiket-bagi",
    "w02-formlar",
    "Orta",
    "mantik",
    "“E-posta” yazısına basınca alan seçilsin.",
    `
<form>
  <label for="eposta">E-posta</label>
  <input id="posta" name="eposta" type="email">
</form>`,
    2,
    "Etiket alana bağlanır.",
    [
      '<label for="posta">E-posta</label>',
      '<label name="posta">E-posta</label>',
      '<label id="posta">E-posta</label>',
    ],
    [
      "for değeri, alanın id değeriyle aynı değil.",
      "for değeri, alanın name değeriyle aynı olmamalı.",
      "Etiket alandan sonra yazılmalı.",
    ],
    "for, name değerine değil id değerine bakar. İkisi harfi harfine aynı olmalıdır.",
  ),
  h(
    "radyo-grubu",
    "w02-formlar",
    "Orta",
    "mantik",
    "Kullanıcı iki boydan yalnız birini seçebilsin.",
    `
<form>
  <label><input type="radio" name="boy" value="k"> Küçük</label>
  <label><input type="radio" name="boy2" value="b"> Büyük</label>
</form>`,
    3,
    "Aynı anda bir seçenek seçilir.",
    [
      '<label><input type="radio" name="boy" value="b"> Büyük</label>',
      '<label><input type="checkbox" name="boy" value="b"> Büyük</label>',
      '<label><input type="radio" name="boy2" value="k"> Büyük</label>',
    ],
    [
      "name değerleri farklı olduğu için iki ayrı grup oluşuyor.",
      "value değerleri aynı olmalı.",
      "radio yerine button kullanılmalı.",
    ],
    "Radyo düğmelerini tek seçimlik grup yapan şey ortak name değeridir.",
  ),
  h(
    "noktasiz-sinif",
    "w03-css-kurali",
    "Kolay",
    "mantik",
    "Uyarı metni kırmızı olsun.",
    `
<p class="uyari">Kapı kilitli.</p>

uyari {
  color: red;
}`,
    3,
    "Uyarı metni kırmızı görünür.",
    [".uyari {", "#uyari {", "class uyari {"],
    [
      "Sınıf seçicisinin başında nokta yok.",
      "red geçerli bir renk değil.",
      "class niteliği p öğesinde kullanılamaz.",
    ],
    "Noktasız yazım <uyari> adlı bir HTML öğesi arar. Sınıf için .uyari gerekir.",
  ),
  h(
    "gecersiz-ozellik",
    "w07-sayfayi-denetlemek",
    "Kolay",
    "mantik",
    "Başlık ortada dursun.",
    `
<h1>Hoş geldin</h1>

h1 {
  align-text: center;
}`,
    4,
    "Başlık ortada görünür.",
    ["text-align: center;", "align: center;", "justify-content: center;"],
    [
      "Özelliğin adı yanlış; tarayıcı tanımadığı satırı atlıyor.",
      "center değeri tırnak içinde olmalı.",
      "Başlık ortalanamaz.",
    ],
    "Yazıyı yatayda hizalayan özellik text-align'dır. Tarayıcı yanlış adı düzeltmez, uyarmadan geçer.",
  ),
  h(
    "tasan-kart",
    "w04-kutu-modeli",
    "Orta",
    "mantik",
    "Kart, iç boşluğu ve kenarlığıyla birlikte tam 300 piksel genişlikte olsun.",
    `
<div class="kart">Kart</div>

.kart {
  box-sizing: content-box;
  width: 300px;
  padding: 20px;
  border: 1px solid black;
}`,
    4,
    "Kart 300 piksel genişlikte olur.",
    ["box-sizing: border-box;", "box-sizing: padding-box;", "display: inline;"],
    [
      "content-box'ta width yalnız içeriği ölçer; kart 342 piksel oluyor.",
      "padding, width değerinden önce yazılmalı.",
      "border genişliğe hiç eklenmez.",
    ],
    "border-box yazınca width; iç boşluk ve kenarlık dahil toplam genişlik olur.",
  ),
  h(
    "flex-yanlis-yer",
    "w05-flexbox",
    "Orta",
    "mantik",
    "Üç düğme yan yana ve aralıklı dursun.",
    `
<div class="grup">
  <div>Kes</div>
  <div>Kopyala</div>
  <div>Yapıştır</div>
</div>

.grup > div {
  display: flex;
  gap: 8px;
}`,
    7,
    "Üç parça yan yana durur.",
    [".grup {", ".grup > div:first-child {", "body {"],
    [
      "display: flex çocuklara yazılmış; dizilecek öğelerin üst öğesine yazılmalı.",
      "gap yalnız grid içinde çalışır.",
      "div öğeleri yan yana gelemez.",
    ],
    "display: flex, yazıldığı öğenin kendisini değil doğrudan çocuklarını dizer.",
  ),
  h(
    "rozet-konumu",
    "w05-konumlandirma",
    "Zor",
    "mantik",
    "Rozet, sayfanın değil kartın sağ üst köşesinde dursun.",
    `
<div class="kart">Sepet <span class="rozet">3</span></div>

.kart {
  position: static;
  width: 200px;
}
.rozet {
  position: absolute;
  top: 0;
  right: 0;
}`,
    4,
    "Rozet kartın köşesinde görünür.",
    ["position: relative;", "position: inherit;", "text-align: right;"],
    [
      "Kartta konum verilmediği için rozet sayfaya göre yerleşiyor.",
      "top ile right birlikte kullanılamaz.",
      "span öğesine absolute verilemez.",
    ],
    "absolute, konumu static olmayan en yakın üst öğeye göre ölçülür. relative kartı yerinden oynatmaz.",
  ),
  h(
    "sabit-genislik",
    "w06-duyarli-tasarim",
    "Orta",
    "mantik",
    "Bölüm geniş ekranda en çok 700 piksel olsun, telefonda taşmasın.",
    `
<main>Yazı</main>

main {
  width: 700px;
  margin: 0 auto;
}`,
    4,
    "Bölüm telefonda ekrana sığar.",
    ["max-width: 700px;", "min-width: 700px;", "height: 700px;"],
    [
      "width sabittir; dar ekranda daralmaz.",
      "margin: 0 auto telefonda çalışmaz.",
      "main öğesine genişlik verilemez.",
    ],
    "max-width üst sınırdır. Yer 700 pikselden azsa öğe daralır.",
  ),
  h(
    "sorgu-sirasi",
    "w06-duyarli-tasarim",
    "Zor",
    "mantik",
    "Yazı 600 piksel ve üstünde 24 piksel olsun.",
    `
<p>Başlık</p>

p {
  font-size: 16px;
}
@media (max-width: 599px) {
  p {
    font-size: 24px;
  }
}`,
    6,
    "Geniş ekranda yazı 24 piksel olur.",
    [
      "@media (min-width: 600px) {",
      "@media (max-width: 600px) {",
      "@media (width: 600px) {",
    ],
    [
      "Koşul ters: kural yalnız dar ekranda uygulanıyor.",
      "@media içindeki kurallar her zaman atlanır.",
      "font-size ekran sorgusunda değiştirilemez.",
    ],
    "“En az 600” min-width ile yazılır. max-width “en çok” demektir.",
  ),
  h(
    "gecersiz-tablo",
    "w01-listeler-ve-tablolar",
    "Orta",
    "mantik",
    "Tablonun ilk satırındaki adlar başlık hücresi olsun.",
    `
<table>
  <tr><td>Gün</td><td>Saat</td></tr>
  <tr><td>Salı</td><td>10.00</td></tr>
</table>`,
    2,
    "İki başlık hücresi oluşur.",
    [
      "<tr><th>Gün</th><th>Saat</th></tr>",
      "<th><td>Gün</td><td>Saat</td></th>",
      "<tr><h2>Gün</h2><h2>Saat</h2></tr>",
    ],
    [
      "Başlıklar veri hücresi (td) ile yazılmış.",
      "Tabloda en az üç satır olmalı.",
      "İlk satır caption içine yazılmalı.",
    ],
    "Başlık hücresi th ile yazılır; ekran okuyucu her veriyi başlığıyla birlikte okur.",
  ),
  h(
    "secici-gucu",
    "w03-oncelik-ve-kalitim",
    "Zor",
    "mantik",
    "Uyarı kutusunun zemini kırmızı (rgb(255, 0, 0)) olsun.",
    `
<main id="icerik"><p class="uyari">Kapalı</p></main>

#icerik p {
  background-color: white;
}
.uyari {
  background-color: red;
}`,
    6,
    "Kutunun zemini kırmızı olur.",
    ["#icerik .uyari {", "p.uyari {", "main .uyari {"],
    [
      "#icerik p seçicisindeki kimlik, tek sınıftan güçlüdür.",
      "Sonra yazılan kural hiçbir zaman uygulanmaz.",
      "p öğesine zemin rengi verilemez.",
    ],
    "Önce seçicilerin gücüne bakılır. Kimlik içeren kuralı ancak kimliği de olan bir seçici geçer.",
  ),
  h(
    "kapat-dugmesi",
    "w05-konumlandirma",
    "Zor",
    "mantik",
    "Kapat düğmesi pencerenin sağ üst köşesinde dursun.",
    `
<div class="pencere"><button class="kapat">Kapat</button></div>

.pencere {
  position: static;
  width: 300px;
  height: 120px;
}
.kapat {
  position: absolute;
  right: 0;
}`,
    4,
    "Düğmenin sağ kenarı pencerenin sağ kenarına değer.",
    ["position: relative;", "display: block;", "float: right;"],
    [
      "Pencere konumlandırılmamış; düğme sayfaya göre yerleşiyor.",
      "right yalnız relative konumlu öğede çalışır.",
      "Düğmeler mutlak konumlandırılamaz.",
    ],
    "absolute, konumlandırılmış en yakın üst öğeye göre yerleşir. Pencereye relative vermek onu bu ölçü yapar.",
  ),
  h(
    "sutun-sayisi",
    "w05-grid",
    "Zor",
    "mantik",
    "Başlık, üç sütunun üçünü de kaplasın.",
    `
<div class="g"><h2>Başlık</h2><p>1</p><p>2</p><p>3</p></div>

.g {
  display: grid;
  grid-template-columns: 100px 100px 100px;
}
h2 {
  grid-column: 1 / 3;
}`,
    8,
    "Başlık 300 piksel genişlikte olur.",
    ["grid-column: 1 / 4;", "grid-column: 3;", "grid-column: 0 / 3;"],
    [
      "Üçüncü çizgi ikinci sütunun sonudur; başlık iki sütun kaplıyor.",
      "grid-column yalnız p öğesinde çalışır.",
      "Çizgiler sıfırdan başlayarak sayılır.",
    ],
    "Üç sütunun dört çizgisi vardır. Hepsini kaplamak için 1. çizgiden 4. çizgiye uzanılır.",
  ),
  ...HATALAR_2,
  ...HATALAR_3,
  ...HATALAR_4,
];

export const TAHMINLER: TahminSorusu[] = [
  t(
    "bosluk-birlesir",
    "w00-ilk-sayfa",
    "Kolay",
    `
<p>Bir      iki
üç</p>`,
    [
      "Tek satırda: Bir iki üç",
      "Bir ile iki arasında geniş boşluk",
      "İki satır: üç ayrı satırda",
      "Yalnız: Bir",
    ],
    "Kaynak koddaki art arda boşluklar ve satır sonları tek boşluğa iner.",
  ),
  t(
    "ol-numara",
    "w01-listeler-ve-tablolar",
    "Kolay",
    `
<ol start="3">
  <li>Süz</li>
  <li>Servis et</li>
</ol>`,
    [
      "3. Süz, 4. Servis et",
      "1. Süz, 2. Servis et",
      "• Süz, • Servis et",
      "3. Süz, 3. Servis et",
    ],
    "start ilk numarayı belirler; sonraki madde bir fazlasını alır.",
  ),
  t(
    "karakter-karsiligi",
    "w00-basliklar-ve-metin",
    "Orta",
    "<p>&lt;em&gt;Dikkat&lt;/em&gt;</p>",
    [
      "<em>Dikkat</em> yazısı, etiketler görünür biçimde",
      "Eğik yazılmış Dikkat",
      "Boş paragraf",
      "&lt;em&gt;Dikkat&lt;/em&gt; yazısı",
    ],
    "&lt; ve &gt; yalnız işaretin kendisini gösterir; öğe oluşturmaz.",
  ),
  t(
    "son-kural",
    "w03-oncelik-ve-kalitim",
    "Kolay",
    `
<p class="a b">Renk</p>

.b { color: blue; }
.a { color: green; }`,
    ["Yeşil", "Mavi", "Siyah", "Mavi ile yeşilin karışımı"],
    "İki seçici eşit güçte; CSS'de sonra yazılan .a uygulanır. class içindeki sıra önemli değildir.",
    "Yazı hangi renkte görünür?",
  ),
  t(
    "kimlik-gucu",
    "w03-oncelik-ve-kalitim",
    "Orta",
    `
<p id="x" class="a">Renk</p>

#x { color: red; }
p.a { color: green; }`,
    ["Kırmızı", "Yeşil", "Siyah", "Kural çakıştığı için renk yok"],
    "Kimlik seçicisi, sınıf ve öğe adının toplamından güçlüdür; yazılma sırasına bakılmaz.",
    "Yazı hangi renkte görünür?",
  ),
  t(
    "kalitim-kenarlik",
    "w03-oncelik-ve-kalitim",
    "Orta",
    `
<div><p>Metin</p></div>

div {
  color: green;
  border: 2px solid green;
}`,
    [
      "Yazı yeşil, çerçeve yalnız div'de",
      "Yazı yeşil, hem div hem p çerçeveli",
      "Yazı siyah, çerçeve yalnız div'de",
      "Yazı siyah, hem div hem p çerçeveli",
    ],
    "Yazı rengi gibi özellikler çocuğa geçer; kenarlık gibi kutu özellikleri geçmez.",
  ),
  t(
    "toplam-genislik",
    "w04-kutu-modeli",
    "Orta",
    `
<div class="k">Kutu</div>

.k {
  width: 100px;
  padding: 10px;
  border: 5px solid;
}`,
    ["130 piksel", "100 piksel", "115 piksel", "120 piksel"],
    "100 + 2 × 10 + 2 × 5 = 130. İç boşluk ve kenarlık iki yanda da vardır.",
    "Kutu kaç piksel genişlik kaplar?",
  ),
  t(
    "margin-birlesir",
    "w04-kutu-modeli",
    "Zor",
    `
<div class="a">A</div>
<div class="b">B</div>

.a { margin-bottom: 25px; }
.b { margin-top: 15px; }`,
    ["25 piksel", "40 piksel", "15 piksel", "20 piksel"],
    "Alt alta iki kutunun dikey dış boşlukları toplanmaz; büyük olan kalır.",
    "İki kutunun arasında kaç piksel boşluk olur?",
  ),
  t(
    "satirici-genislik",
    "w04-blok-ve-satirici",
    "Orta",
    `
<span class="s">Ad</span>

.s {
  width: 300px;
}`,
    [
      "Yalnız yazı kadar yer kaplar",
      "300 piksel yer kaplar",
      "Satırın tamamını kaplar",
      "Hiç görünmez",
    ],
    "span satır içi bir öğedir; width değerini dikkate almaz, yazısı kadar yer kaplar.",
    "span ne kadar yer kaplar?",
  ),
  t(
    "space-between",
    "w05-flexbox",
    "Orta",
    `
<div class="s"><b>A</b><b>B</b><b>C</b></div>

.s {
  display: flex;
  justify-content: space-between;
}`,
    [
      "A solda, B ortada, C sağda",
      "Üçü ortada bitişik",
      "Üçü solda bitişik",
      "Üçü alt alta",
    ],
    "space-between uçtaki öğeleri kenara yaslar, kalan boşluğu aralarına eşit böler.",
    "Harfler nasıl dizilir?",
  ),
  t(
    "fr-paylari",
    "w05-grid",
    "Orta",
    `
<div class="g"><p>1</p><p>2</p></div>

.g {
  width: 400px;
  display: grid;
  grid-template-columns: 100px 1fr;
}`,
    ["300 piksel", "100 piksel", "200 piksel", "400 piksel"],
    "Sabit sütun 100 piksel alır; 1fr kalan 300 pikselin tamamıdır.",
    "İkinci sütun kaç piksel genişliktedir?",
  ),
  t(
    "relative-komsu",
    "w05-konumlandirma",
    "Zor",
    `
<div class="k">1</div>
<div class="k" style="position: relative; top: 30px">2</div>
<div class="k">3</div>

.k { height: 40px; }`,
    [
      "3 yerinde kalır; 2 onun üstüne taşar",
      "3 de 30 piksel aşağı iner",
      "3, 2'nin yerine geçer",
      "2 görünmez olur",
    ],
    "relative yalnız öğenin görüntüsünü kaydırır; komşular eski yerini sayar.",
    "Üçüncü kutuya ne olur?",
  ),
  t(
    "sorgu-sinir",
    "w06-duyarli-tasarim",
    "Orta",
    `
<p>Metin</p>

p { color: black; }
@media (min-width: 600px) {
  p { color: green; }
}`,
    ["Yeşil", "Siyah", "Yalnız 601 pikselden sonra yeşil", "Renk uygulanmaz"],
    "min-width “en az” demektir; 600 pikselin kendisi de koşulu sağlar.",
    "Sayfa tam 600 piksel genişlikteyken yazı hangi renktedir?",
  ),
  t(
    "gecisli-yuzde",
    "w04-kutu-modeli",
    "Zor",
    `
<div class="dis"><div class="ic">İç</div></div>

.dis { width: 400px; padding: 20px; box-sizing: border-box; }
.ic { width: 50%; }`,
    ["180 piksel", "200 piksel", "220 piksel", "160 piksel"],
    "border-box olduğu için dıştaki kutunun içeriğine 400 - 40 = 360 piksel kalır; yarısı 180'dir.",
    "İçteki kutu kaç piksel genişliktedir?",
  ),
  t(
    "em-zinciri",
    "w03-renk-ve-yazi",
    "Zor",
    `
<div><p>Metin</p></div>

div { font-size: 20px; }
p { font-size: 1.5em; line-height: 2; }`,
    ["60 piksel", "48 piksel", "40 piksel", "30 piksel"],
    "1.5em üstteki 20 pikselin 1,5 katıdır: 30. Birimsiz line-height bununla çarpılır: 60.",
    "Tek satırlık paragraf kaç piksel yüksekliktedir?",
  ),
  t(
    "flex-buyume",
    "w05-flexbox",
    "Zor",
    `
<div class="f"><b>A</b><b class="b">B</b></div>

.f { display: flex; width: 400px; }
b { width: 100px; }
.b { flex-grow: 1; }`,
    ["300 piksel", "100 piksel", "200 piksel", "400 piksel"],
    "İki kutu 200 piksel kaplar. Kalan 200 pikselin tamamını flex-grow değeri olan B alır: 300.",
    "B kaç piksel genişliktedir?",
  ),
  ...TAHMINLER_2,
  ...TAHMINLER_3,
  ...TAHMINLER_4,
  ...TAHMINLER_5,
];
