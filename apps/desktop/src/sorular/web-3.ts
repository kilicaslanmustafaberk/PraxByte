/** HTML ve CSS sorularının üçüncü bölümü (0.9.5). Ölçüler web-dogrula.mjs içindedir. */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("web");
const t = tahminKur("web", "Tarayıcı ne gösterir?");

export const HATALAR_3: HataSorusu[] = [
  h(
    "kalin-kapanmamis",
    "w00-basliklar-ve-metin",
    "Kolay",
    "mantik",
    "Yalnız “Dikkat:” sözcüğü kalın olsun.",
    `
<p><strong>Dikkat: havuz kapalı.</p>
<p>Kafe açık.</p>`,
    1,
    "Yalnız “Dikkat:” kalın",
    [
      "<p><strong>Dikkat:</strong> havuz kapalı.</p>",
      "<p><strong>Dikkat:<strong> havuz kapalı.</p>",
      "<strong><p>Dikkat: havuz kapalı.</p>",
    ],
    [
      "strong kapatılmamış; tarayıcı kalın yazıyı sonraki paragrafta da sürdürüyor.",
      "strong, p öğesinin içinde kullanılamaz.",
      "İki paragraf arasında boş satır yok.",
    ],
    "Açık kalan bir biçim etiketi paragrafla birlikte bitmez. Kalın olacak bölümün sonuna </strong> yazılır.",
  ),
  h(
    "birlesik-hucre",
    "w01-listeler-ve-tablolar",
    "Orta",
    "mantik",
    "“Kapalı” yazan hücre iki sütunu da kaplasın.",
    `
<table>
  <tr><th>Gün</th><th>Saat</th></tr>
  <tr><td>Salı</td><td>10.00</td></tr>
  <tr><td>Kapalı</td></tr>
</table>

table { width: 300px; border-collapse: collapse; }`,
    4,
    "Son satırdaki hücre 300 piksel genişliktedir.",
    [
      '  <tr><td colspan="2">Kapalı</td></tr>',
      '  <tr><td rowspan="2">Kapalı</td></tr>',
      '  <tr><td cols="2">Kapalı</td></tr>',
    ],
    [
      "Satırda tek hücre var ve kaç sütun kaplayacağı yazılmamış.",
      "Tablonun her satırında başlık hücresi olmalı.",
      "Tabloya genişlik verilince hücreler birleşemez.",
    ],
    "colspan hücrenin kaç sütun, rowspan kaç satır kaplayacağını söyler.",
  ),
  h(
    "en-kucuk-yas",
    "w02-form-denetimi",
    "Orta",
    "mantik",
    "Kayıt için en az 18 yaş gerekiyor; alandaki 15 geçersiz sayılsın.",
    `
<form>
  <label for="yas">Yaş</label>
  <input id="yas" type="number" max="18" value="15">
</form>`,
    3,
    "Tarayıcı 15 değerini kabul etmez.",
    [
      '  <input id="yas" type="number" min="18" value="15">',
      '  <input id="yas" type="number" minlength="18" value="15">',
      '  <input id="yas" type="number" required value="15">',
    ],
    [
      "max en büyük değeri koyar; burada en küçük değer gerekiyor.",
      "Sayı alanında sınır kullanılamaz.",
      "Etiket ile alan birbirine bağlı değil.",
    ],
    "Sayı alanında alt sınır min, üst sınır max ile yazılır. minlength yazılan karakter sayısına bakar ve sayı alanında işlemez.",
  ),
  h(
    "noktali-virgul",
    "w03-css-kurali",
    "Kolay",
    "mantik",
    "Yazı hem yeşil hem kalın olsun.",
    `
<p>Kayıtlar açıldı</p>

p {
  color: green
  font-weight: bold;
}`,
    4,
    "Yeşil ve kalın yazı",
    ["  color: green;", "  color: green,", "  color = green;"],
    [
      "Satırın sonunda noktalı virgül yok; iki satır tek ve geçersiz bir bildirim sayılıyor.",
      "Bir kuralda yalnız bir özellik yazılabilir.",
      "green geçerli bir renk adı değil.",
    ],
    "Bildirimleri noktalı virgül ayırır. Eksik olduğunda tarayıcı yalnız o satırı değil, birleşen iki satırı da atar.",
  ),
  h(
    "baglanti-rengi",
    "w03-oncelik-ve-kalitim",
    "Orta",
    "mantik",
    "Menüdeki bağlantı yeşil olsun.",
    `
<nav><a href="#program">Program</a></nav>

nav {
  color: green;
}`,
    3,
    "Yeşil bağlantı",
    ["nav a {", "nav.a {", "a nav {"],
    [
      "Tarayıcının bağlantıya verdiği renk, nav'dan gelen renkten önce gelir.",
      "color özelliği hiçbir öğeye miras geçmez.",
      "nav öğesine renk verilemez.",
    ],
    "color miras geçer; ama öğenin kendisine uyan bir kural mirastan güçlüdür. Tarayıcının hazır bağlantı kuralı da böyledir; rengi doğrudan a öğesine ver.",
  ),
  h(
    "renk-kodu",
    "w03-renk-ve-yazi",
    "Kolay",
    "mantik",
    "Yazı koyu yeşil olsun.",
    `
<p>Yeni dönem</p>

p {
  color: 1a6b3c;
}`,
    4,
    "Koyu yeşil yazı",
    ["  color: #1a6b3c;", '  color: "#1a6b3c";', "  font-color: #1a6b3c;"],
    [
      "Renk kodunun başında # yok; değer geçersiz sayılıyor.",
      "Renk kodunda harf kullanılamaz.",
      "Renk kodu büyük harfle yazılmalı.",
    ],
    "Onaltılık renk kodu # ile başlar ve tırnaksız yazılır. Yazı renginin özelliği color'dır.",
  ),
  h(
    "satirici-olcu",
    "w04-blok-ve-satirici",
    "Orta",
    "mantik",
    "Etiket 120 piksel genişliğinde olsun ve yazıyla aynı satırda kalsın.",
    `
<p>Kurs <span class="etiket">Yeni</span></p>

.etiket {
  display: inline;
  width: 120px;
}`,
    4,
    "120 piksel genişliğinde etiket",
    ["  display: inline-block;", "  display: block;", "  position: relative;"],
    [
      "Satır içi öğe width değerini kullanmaz.",
      "span öğesine sınıf verilemez.",
      "width yalnız yüzdeyle yazılabilir.",
    ],
    "inline-block, öğeyi satırda tutar ama ölçü almasını sağlar. block da ölçü alır, fakat etiketi yeni satıra indirir.",
  ),
  h(
    "ic-bosluk-sirasi",
    "w04-kutu-modeli",
    "Orta",
    "mantik",
    "Üstte ve altta 30, yanlarda 10 piksel iç boşluk olsun.",
    `
<p>Duyuru</p>

p {
  padding: 10px 30px;
}`,
    4,
    "Üst ve alt 30, yanlar 10 piksel",
    [
      "  padding: 30px 10px;",
      "  padding: 10px 10px 30px;",
      "  padding: 10px 30px 10px 30px;",
    ],
    [
      "İki değerden ilki üst ve altı, ikincisi yanları belirler; sıra ters.",
      "padding iki değer alamaz.",
      "p öğesine iç boşluk verilemez.",
    ],
    "İki değerde sıra “üst-alt, yanlar”dır. Dört değerde üstten başlanıp saat yönünde gidilir.",
  ),
  h(
    "butun-sutunlar",
    "w05-grid",
    "Zor",
    "mantik",
    "Başlık üç sütunu da kaplasın.",
    `
<div class="g"><h2>Program</h2><p>A</p><p>B</p><p>C</p></div>

.g { display: grid; grid-template-columns: 100px 100px 100px; }
h2 {
  grid-column: 3;
}`,
    5,
    "Başlık 300 piksel genişliktedir.",
    ["  grid-column: span 3;", "  grid-column: 1 / 3;", "  column-span: 3;"],
    [
      "Tek sayı, kaç sütun kaplanacağını değil hangi çizgiden başlanacağını söyler.",
      "Başlık öğeleri grid içinde birden çok sütun kaplayamaz.",
      "Sütunlar piksel yerine fr ile yazılmalı.",
    ],
    "span 3 üç sütun kapla demektir. 1 / 3 ise birinci çizgiden üçüncü çizgiye gider ve iki sütun kaplar.",
  ),
  h(
    "ilk-oge",
    "w05-sozde-ogeler",
    "Orta",
    "mantik",
    "Listenin yalnız ilk maddesi kalın olsun.",
    `
<ul><li>Salı</li><li>Perşembe</li><li>Cuma</li></ul>

li:first {
  font-weight: bold;
}`,
    3,
    "Yalnız Salı kalın",
    ["li:first-child {", "li.first-child {", "li::first-child {"],
    [
      ":first diye bir seçici yok; tarayıcı kuralın tamamını atlıyor.",
      "li öğesine kalın yazı verilemez.",
      "Seçici ul ile başlamalı.",
    ],
    "Sıraya bakan seçiciler tek iki nokta ile yazılır: :first-child, :last-child, :nth-child(2). Nokta ise sınıf arar.",
  ),
  h(
    "sorgu-birimi",
    "w06-duyarli-tasarim",
    "Orta",
    "mantik",
    "600 pikselden dar ekranda yazı yeşil olsun.",
    `
<p>Program</p>

@media (max-width: 600) {
  p { color: green; }
}`,
    3,
    "375 piksellik ekranda yeşil yazı",
    [
      "@media (max-width: 600px) {",
      "@media max-width: 600px {",
      "@media (width-max: 600px) {",
    ],
    [
      "Ölçünün birimi yok; tarayıcı koşulu geçersiz sayıyor.",
      "max-width yalnız geniş ekranda işler.",
      "Sorgunun içinde p seçilemez.",
    ],
    "Koşul ayraç içinde ve birimiyle yazılır. Sıfır dışındaki uzunlukların birimi olmalıdır.",
  ),
  h(
    "kaydirma-birimi",
    "w06-gecis-ve-hareket",
    "Orta",
    "mantik",
    "Kutu 20 piksel sağa kaysın.",
    `
<div class="k">Kart</div>

.k {
  transform: translateX(20);
}`,
    4,
    "Kutu 20 piksel sağdadır.",
    [
      "  transform: translateX(20px);",
      "  transform: 20px;",
      "  translateX: 20px;",
    ],
    [
      "Uzunluğun birimi yazılmamış; bildirim geçersiz.",
      "transform yalnız :hover içinde çalışır.",
      "transform için önce position gerekir.",
    ],
    "translateX bir uzunluk ister ve birimi yazılır. Bu, transform özelliğine verilen bir değerdir; kendi başına özellik değildir.",
  ),
];

export const TAHMINLER_3: TahminSorusu[] = [
  t(
    "taninmayan-etiket",
    "w00-html-nedir",
    "Orta",
    `
<p>Bugün <kutu>açığız</kutu>.</p>`,
    [
      "“Bugün açığız.” düz yazı olarak",
      "Yalnız “Bugün .”",
      "Etiketleriyle birlikte bütün satır",
      "Boş sayfa",
    ],
    "Tarayıcı tanımadığı etiketi hata saymaz; içindeki yazıyı biçimsiz gösterir. Bu yüzden yanlış yazılmış bir etiket sessizce işe yaramaz.",
  ),
  t(
    "ic-ice-liste",
    "w01-listeler-ve-tablolar",
    "Orta",
    `
<ul class="alis">
  <li>Meyve
    <ul><li>Elma</li><li>Kiraz</li></ul>
  </li>
  <li>Ekmek</li>
</ul>`,
    ["2", "4", "3", "1"],
    "Elma ile Kiraz, Meyve maddesinin içindeki ikinci listenin öğeleridir. Dıştaki listenin kendi maddeleri Meyve ve Ekmek'tir.",
    "Dıştaki listenin doğrudan kaç maddesi vardır?",
  ),
  t(
    "cift-secili",
    "w02-formlar",
    "Orta",
    `
<form>
  <label><input type="radio" name="boy" value="k" checked> Küçük</label>
  <label><input type="radio" name="boy" value="b" checked> Büyük</label>
</form>`,
    ["Yalnız Büyük", "Yalnız Küçük", "İkisi de", "Hiçbiri"],
    "Aynı name değerini taşıyan radyo düğmelerinden yalnız biri seçili kalabilir. İkisi de seçili yazılınca sonraki geçerli olur.",
    "Sayfa açılınca hangisi seçilidir?",
  ),
  t(
    "bos-eposta",
    "w02-form-denetimi",
    "Zor",
    `
<form>
  <input id="is" type="email">
  <input id="ev" type="email" value="ada@">
</form>`,
    ["Yalnız ev", "Yalnız is", "İkisi de", "Hiçbiri"],
    "E-posta türü yalnız yazılmış değerin biçimine bakar. Boş alanın uyarı vermesi için required gerekir.",
    "Form gönderilince hangi alan geçersiz sayılır?",
  ),
  t(
    "dogrudan-cocuk",
    "w03-css-kurali",
    "Orta",
    `
<div class="m"><b>Bir</b><p><b>İki</b></p></div>

.m > b { color: green; }`,
    ["Yalnız Bir", "Yalnız İki", "İkisi de", "Hiçbiri"],
    "> işareti yalnız doğrudan içteki öğeyi seçer. İki, p öğesinin içinde bir kat daha derindedir.",
    "Hangi yazı yeşil olur?",
  ),
  t(
    "rem-kok",
    "w03-renk-ve-yazi",
    "Orta",
    `
<div><p>Program</p></div>

html { font-size: 16px; }
div { font-size: 30px; }
p { font-size: 2rem; }`,
    ["32 piksel", "60 piksel", "30 piksel", "2 piksel"],
    "rem, sayfanın kökündeki yazı boyuna bakar: 2 × 16 = 32. Dıştaki div'in 30 pikseli yalnız em kullanılsaydı hesaba girerdi.",
    "Paragrafın yazı boyu kaç pikseldir?",
  ),
  t(
    "kalan-genislik",
    "w04-blok-ve-satirici",
    "Orta",
    `
<div class="dis"><div class="ic">Duyuru</div></div>

.dis { width: 300px; }
.ic { margin-left: 40px; }`,
    ["260 piksel", "300 piksel", "340 piksel", "Yazı kadar"],
    "Genişliği yazılmayan blok öğe, kendisine kalan yeri doldurur: 300 - 40 = 260.",
    "İçteki kutu kaç piksel genişliktedir?",
  ),
  t(
    "icerik-alani",
    "w04-kutu-modeli",
    "Orta",
    `
<div class="k"><div class="ic">Kart</div></div>

.k {
  box-sizing: border-box;
  width: 200px;
  padding: 20px;
  border: 5px solid;
}`,
    ["150 piksel", "200 piksel", "160 piksel", "250 piksel"],
    "border-box ile 200 piksel kenarlığı ve iç boşluğu da kapsar. İçeriğe 200 - 2×20 - 2×5 = 150 piksel kalır.",
    "İçteki kutuya kaç piksel genişlik kalır?",
  ),
  t(
    "flex-kuculme",
    "w05-flexbox",
    "Zor",
    `
<div class="f"><b>A</b><b>B</b><b>C</b></div>

.f { display: flex; width: 300px; }
b { width: 200px; }`,
    ["100 piksel", "200 piksel", "300 piksel", "150 piksel"],
    "Üç kutu 600 piksel ister, yer 300 pikseldir. Flex öğeleri sığmayınca eşit oranda küçülür: her biri 100.",
    "Her kutu kaç piksel genişliktedir?",
  ),
  t(
    "kendiliginden-sutun",
    "w05-grid",
    "Zor",
    `
<div class="g"><b>1</b><b>2</b><b>3</b><b>4</b><b>5</b><b>6</b></div>

.g {
  display: grid;
  width: 400px;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
}`,
    ["3", "4", "6", "2"],
    "Her sütun en az 120 piksel ister. 400 piksele üç sütun sığar (360), dördüncüsü sığmaz (480). Artan yer üç sütuna paylaşılır.",
    "Bir satırda kaç kutu durur?",
  ),
  t(
    "bos-alan",
    "w05-grid-alanlari",
    "Zor",
    `
<div class="g"><b class="a">A</b><b class="b">B</b></div>

.g {
  display: grid;
  grid-template-columns: 100px 200px;
  grid-template-areas: "a ." "b b";
}
.a { grid-area: a; }
.b { grid-area: b; }`,
    ["100 piksel", "300 piksel", "200 piksel", "0 piksel"],
    "Nokta boş bırakılan hücredir. A yalnız ilk sütunu, alttaki B iki sütunu birden kaplar.",
    "A kaç piksel genişliktedir?",
  ),
  t(
    "sag-kenar",
    "w05-konumlandirma",
    "Orta",
    `
<div class="k"><b>Yeni</b></div>

.k { position: relative; width: 200px; height: 100px; }
b { position: absolute; right: 10px; width: 50px; }`,
    ["140 piksel", "10 piksel", "150 piksel", "190 piksel"],
    "right, kutunun sağ kenarından ölçer. Sola kalan: 200 - 10 - 50 = 140.",
    "“Yeni” yazan kutu, dıştaki kutunun solundan kaç piksel uzaktadır?",
  ),
  t(
    "son-cizgi",
    "w05-sozde-ogeler",
    "Orta",
    `
<ul><li>Salı</li><li>Perşembe</li><li>Cuma</li></ul>

li:not(:last-child) { border-bottom: 2px solid; }`,
    ["2", "3", "1", "0"],
    ":not içindeki koşula uymayanları seçer. Son madde dışındaki iki maddenin altına çizgi gelir.",
    "Kaç maddenin altında çizgi vardır?",
  ),
  t(
    "clamp-ust",
    "w06-hesaplanan-olculer",
    "Orta",
    `
<div class="d"><main>İçerik</main></div>

.d { width: 1000px; }
main { width: clamp(200px, 50%, 400px); }`,
    ["400 piksel", "500 piksel", "200 piksel", "1000 piksel"],
    "Ortadaki değer 500 piksel çıkar. En büyük değer 400 olduğu için sonuç orada durur.",
    "main kaç piksel genişliktedir?",
  ),
  t(
    "kucuk-resim",
    "w06-resim-orani",
    "Orta",
    `
<div class="k">
  <img src="kitap.svg" alt="Kitap" width="100" height="100">
</div>

.k { width: 400px; }
img { max-width: 100%; }`,
    ["100 piksel", "400 piksel", "200 piksel", "50 piksel"],
    "max-width yalnız üst sınırdır: büyük resmi küçültür, küçük resmi büyütmez.",
    "Resim kaç piksel genişliktedir?",
  ),
  t(
    "gecersiz-son",
    "w07-sayfayi-denetlemek",
    "Orta",
    `
<p>Kayıtlar açıldı</p>

p {
  color: green;
  color: yesil;
}`,
    ["Yeşil", "Siyah", "Kırmızı", "Yazı görünmez"],
    "yesil geçerli bir renk olmadığı için yalnız o satır atlanır. Önceki geçerli satır etkisini korur.",
    "Yazı hangi renktedir?",
  ),
];
