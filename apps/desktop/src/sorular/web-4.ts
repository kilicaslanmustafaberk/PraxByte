/** HTML ve CSS sorularının dördüncü bölümü (0.9.6): W10-W14 ve W20-W25 dersleri. Ölçüler web-dogrula.mjs içindedir. */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("web");
const t = tahminKur("web", "Tarayıcı ne gösterir?");

export const HATALAR_4: HataSorusu[] = [
  h(
    "ust-klasor",
    "w10-adres-yollari",
    "Orta",
    "mantik",
    "Bu sayfa etkinlikler/mart.html dosyasıdır. Bağlantı, en üst klasördeki index.html dosyasını açsın.",
    `
<h1>Mart etkinlikleri</h1>
<a href="index.html">Ana sayfa</a>`,
    2,
    "Bağlantı bir üst klasördeki index.html dosyasını gösterir.",
    [
      '<a href="../index.html">Ana sayfa</a>',
      '<a href="./index.html">Ana sayfa</a>',
      '<a href="etkinlikler/index.html">Ana sayfa</a>',
    ],
    [
      "Göreli yol, sayfanın bulunduğu etkinlikler klasöründen başlıyor.",
      "Bağlantı h1 öğesinden sonra kullanılamaz.",
      "index.html dosyasına bağlantı verilemez.",
    ],
    "../ bir üst klasöre çıkar. ./ ise bulunulan klasördür; index.html ile aynı yeri gösterir.",
  ),
  h(
    "tarih-ogesi",
    "w11-metin-ogeleri",
    "Orta",
    "mantik",
    "Tarih, yazılımların da okuyabileceği biçimde işaretlensin.",
    `
<h2>Söyleşi</h2>
<p><time>7 Mart Cumartesi</time></p>`,
    2,
    "time öğesi 2026-03-07 değerini taşır.",
    [
      '<p><time datetime="2026-03-07">7 Mart Cumartesi</time></p>',
      '<p><time title="2026-03-07">7 Mart Cumartesi</time></p>',
      '<p><time date="2026-03-07">7 Mart Cumartesi</time></p>',
    ],
    [
      "Yazılan metin yazılımın okuyacağı biçimde değil ve datetime niteliği yok.",
      "time öğesi p içinde kullanılamaz.",
      "Ay adı küçük harfle başlamalıydı.",
    ],
    "Metin serbest yazılır; yazılımın okuyacağı değer datetime niteliğindedir ve yıl-ay-gün sırasındadır.",
  ),
  h(
    "ic-liste-yeri",
    "w11-liste-turleri",
    "Orta",
    "mantik",
    "Elma, “Meyve” maddesinin alt maddesi olsun.",
    `
<ul class="alis">
  <li>Meyve</li>
  <ul><li>Elma</li></ul>
  </li>
</ul>`,
    2,
    "Alt liste, Meyve maddesinin içindedir.",
    ["  <li>Meyve", "  <li>Meyve</ul>", "  <ul>Meyve</ul>"],
    [
      "Madde erken kapatılmış; alt liste li öğesinin dışında kalıyor.",
      "Bir listenin içinde ikinci liste kullanılamaz.",
      "İçteki liste ol olmalıydı.",
    ],
    "Alt liste, ait olduğu li öğesinin içinde durur. li, alt listeden sonra kapatılır.",
  ),
  h(
    "fazla-hucre",
    "w11-birlesik-hucreler",
    "Zor",
    "mantik",
    "İlk satırdaki başlık iki sütunu birden kapsasın.",
    `
<table>
  <tr><th>Hafta sonu</th></tr>
  <tr><td>Cumartesi</td><td>Pazar</td></tr>
</table>`,
    2,
    "Başlık iki sütun genişliğindedir.",
    [
      '  <tr><th colspan="2">Hafta sonu</th></tr>',
      '  <tr><th rowspan="2">Hafta sonu</th></tr>',
      '  <tr><th span="2">Hafta sonu</th></tr>',
    ],
    [
      "Başlık hücresi yalnız bir sütun kaplıyor; kaç sütun kaplayacağı yazılmamış.",
      "th yalnız ilk sütunda kullanılabilir.",
      "Tabloda thead olmadığı için başlık daralıyor.",
    ],
    "colspan yana doğru, rowspan aşağı doğru birleştirir. span ise th niteliği değildir.",
  ),
  h(
    "cift-sinif",
    "w11-div-span-sinif",
    "Kolay",
    "mantik",
    "Paragraf hem “kart” hem “uyari” sınıfını taşısın.",
    `
<p class="kart" class="uyari">Salon kapalı.</p>

.kart { font-style: italic; }
.uyari { color: red; }`,
    1,
    "Yazı hem kırmızı hem eğik görünür.",
    [
      '<p class="kart uyari">Salon kapalı.</p>',
      '<p class="kart, uyari">Salon kapalı.</p>',
      '<p class="kart-uyari">Salon kapalı.</p>',
    ],
    [
      "Aynı nitelik iki kez yazılınca tarayıcı yalnız ilkini alır.",
      "Bir öğe tek sınıf taşıyabilir.",
      "Sınıf yalnız div öğesine verilebilir.",
    ],
    "Sınıf adları tek nitelik içinde boşlukla ayrılır. Virgül, adın bir parçası sayılır.",
  ),
  h(
    "yazi-alani-degeri",
    "w12-metin-alanlari",
    "Orta",
    "mantik",
    "Alan açıldığında içinde “Merhaba” yazsın.",
    `
<label for="m">Mesaj</label>
<textarea id="m" value="Merhaba"></textarea>`,
    2,
    "Alanın içeriği Merhaba olur.",
    [
      '<textarea id="m">Merhaba</textarea>',
      '<textarea id="m" placeholder="Merhaba"></textarea>',
      '<textarea id="m" text="Merhaba"></textarea>',
    ],
    [
      "textarea öğesinin value niteliği yoktur; ilk metin iki etiketin arasına yazılır.",
      "textarea için label kullanılamaz.",
      "id değeri tek harf olamaz.",
    ],
    "placeholder yalnız soluk bir örnek gösterir; alanın değeri boş kalır ve gönderilmez.",
  ),
  h(
    "adim-uyumsuz",
    "w12-sayi-tarih-dosya",
    "Zor",
    "mantik",
    "Alan 0,5 değerini kabul etsin.",
    `
<label for="kg">Ağırlık (kg)</label>
<input id="kg" type="number" min="0" value="0.5">`,
    2,
    "Alan geçerlidir.",
    [
      '<input id="kg" type="number" min="0" step="0.5" value="0.5">',
      '<input id="kg" type="number" min="0.1" value="0.5">',
      '<input id="kg" type="number" min="0" max="1" value="0.5">',
    ],
    [
      "step yazılmayınca adım 1 sayılır; 0 ile 1 arasındaki değer geçersizdir.",
      "number türü 1'den küçük sayı alamaz.",
      "Değer virgülle yazılmalıydı.",
    ],
    "Geçerli değerler min değerinden başlayıp step kadar artar. min 0,1 olursa 0,5 yine dizide yoktur: 0,1, 1,1, 2,1.",
  ),
  h(
    "istenmeyen-gonderme",
    "w12-dugme-ve-gonderme",
    "Orta",
    "mantik",
    "“Göster” düğmesi formu göndermesin.",
    `
<form>
  <input type="password" aria-label="Parola">
  <button class="goster">Göster</button>
</form>`,
    3,
    "Düğmenin türü button olur.",
    [
      '  <button type="button" class="goster">Göster</button>',
      '  <button type="submit" class="goster">Göster</button>',
      '  <button name="goster" class="goster">Göster</button>',
    ],
    [
      "Formdaki düğmenin türü yazılmazsa submit sayılır ve formu gönderir.",
      "Parola alanının name niteliği yok.",
      "Form içinde ikinci düğme gerekir.",
    ],
    'Formun içindeki, göndermeyecek her düğmeye type="button" yazılır; böylece yalnız kendi işini yapar.',
  ),
  h(
    "video-denetimsiz",
    "w13-ses-ve-video",
    "Kolay",
    "mantik",
    "İzleyen kişi videoyu başlatıp durdurabilsin.",
    `
<h2>Tanıtım</h2>
<video src="tanitim.mp4" width="320" height="180"></video>`,
    2,
    "Oynatıcının düğmeleri görünür.",
    [
      '<video src="tanitim.mp4" width="320" height="180" controls></video>',
      '<video src="tanitim.mp4" width="320" height="180" play></video>',
      '<video src="tanitim.mp4" width="320" height="180" muted></video>',
    ],
    [
      "controls niteliği yok; tarayıcı oynatma düğmelerini çizmez.",
      "Video öğesi başlıktan sonra gelemez.",
      "width ve height birlikte kullanılamaz.",
    ],
    "controls, tarayıcının klavyeyle de çalışan oynatma, ses ve tam ekran düğmelerini ekler.",
  ),
  h(
    "svg-olcek",
    "w13-svg",
    "Zor",
    "mantik",
    "24 birimlik çizim 96 piksellik kutuyu doldursun.",
    `
<svg width="96" height="96" role="img" aria-label="Kare">
  <rect width="24" height="24" fill="green"/>
</svg>`,
    1,
    "Kare 96 piksel genişlikte çizilir.",
    [
      '<svg viewBox="0 0 24 24" width="96" height="96" role="img" aria-label="Kare">',
      '<svg viewBox="0 0 96 96" width="96" height="96" role="img" aria-label="Kare">',
      '<svg scale="4" width="96" height="96" role="img" aria-label="Kare">',
    ],
    [
      "viewBox yok; çizimin 1 birimi 1 piksel sayılıyor.",
      "rect öğesinde fill kullanılamaz.",
      "SVG en çok 24 piksel olabilir.",
    ],
    "viewBox çizimin kendi alanını söyler. 24 birim 96 piksele yayılınca her şey dört kat büyür.",
  ),
  h(
    "uyarlanan-birim",
    "w13-duyarli-resimler",
    "Orta",
    "mantik",
    "Tarayıcı, iki dosyadan uygun genişlikte olanı seçebilsin.",
    `
<img src="deniz.svg" alt="Yelkenli"
  srcset="deniz.svg 640px, deniz-buyuk.svg 1280px"
  sizes="100vw">`,
    2,
    "srcset geçerli genişlik tanımları taşır.",
    [
      '  srcset="deniz.svg 640w, deniz-buyuk.svg 1280w"',
      '  srcset="deniz.svg 640, deniz-buyuk.svg 1280"',
      '  srcset="640w deniz.svg, 1280w deniz-buyuk.svg"',
    ],
    [
      "Genişlik tanımının birimi px değil w harfidir.",
      "srcset yalnız bir dosya alabilir.",
      "sizes, srcset'ten önce yazılmalıydı.",
    ],
    "Önce dosya, sonra boşluk ve 640w gibi gerçek genişlik yazılır. Yanlış birimli aday yok sayılır.",
  ),
  h(
    "adsiz-dugme",
    "w14-erisilebilir-html",
    "Orta",
    "mantik",
    "Ekran okuyucu düğmeyi “Kapat” diye okusun.",
    `
<h2>Bildirim</h2>
<button class="kapat">×</button>`,
    2,
    "Düğmenin erişilebilir adı Kapat olur.",
    [
      '<button class="kapat" aria-label="Kapat">×</button>',
      '<button class="kapat" alt="Kapat">×</button>',
      '<button class="kapat" name="Kapat">×</button>',
    ],
    [
      "Düğmenin adı yalnız × işareti; anlamı söylenmiyor.",
      "button öğesine sınıf verilemez.",
      "Düğme h2 içinde olmalıydı.",
    ],
    "aria-label düğmeye ad verir. alt yalnız resimler, name ise form verisi içindir.",
  ),
  h(
    "bulunulan-sayfa",
    "w14-site-dosyalari",
    "Orta",
    "mantik",
    "Ortak menüde, açık olan Saatler sayfasının bağlantısı ekran okuyucuya da bildirilsin.",
    `
<nav aria-label="Ana menü">
  <a href="index.html">Ana sayfa</a>
  <a href="saatler.html" class="secili">Saatler</a>
</nav>`,
    3,
    "Saatler bağlantısı “geçerli sayfa” olarak okunur.",
    [
      '  <a href="saatler.html" class="secili" aria-current="page">Saatler</a>',
      '  <a href="saatler.html" class="secili" aria-label="page">Saatler</a>',
      '  <a href="saatler.html" class="secili" title="page">Saatler</a>',
    ],
    [
      "Sınıf yalnız görünüşü değiştirir; bulunulan sayfa olduğu söylenmiyor.",
      "Aynı sayfaya bağlantı verilemez.",
      "nav içinde en çok bir bağlantı olabilir.",
    ],
    'aria-current="page" bulunulan sayfayı bildirir. CSS de bu niteliği seçerek ayrı bir sınıfa gerek bırakmaz.',
  ),
  h(
    "kardes-secici",
    "w20-birlesik-seciciler",
    "Orta",
    "mantik",
    "Yalnız başlıktan hemen sonra gelen paragraf kalın olsun.",
    `
<h2>Duyuru</h2>
<p class="bir">Salon kapalı.</p>
<p class="iki">Yarın açık.</p>

h2 ~ p { font-weight: bold; }`,
    5,
    "İlk paragraf kalın, ikincisi olağan",
    [
      "h2 + p { font-weight: bold; }",
      "h2 > p { font-weight: bold; }",
      "h2 p { font-weight: bold; }",
    ],
    [
      "~ işareti, başlıktan sonra gelen bütün kardeş paragrafları seçiyor.",
      "h2 öğesinin kardeşi olamaz.",
      "Kalın yazı için strong öğesi zorunludur.",
    ],
    "+ yalnız hemen sonraki kardeşi seçer. > ve boşluk içerideki öğelere bakar; paragraf başlığın içinde değildir.",
  ),
  h(
    "sonu-pdf",
    "w20-nitelik-secicileri",
    "Zor",
    "mantik",
    "Yalnız adresi .pdf ile biten bağlantılar kalın olsun.",
    `
<a class="d" href="kural.pdf">Kurallar</a>
<a class="s" href="pdf-nedir.html">PDF nedir?</a>

a[href*="pdf"] { font-weight: bold; }`,
    4,
    "Kurallar kalın, “PDF nedir?” olağan",
    [
      'a[href$=".pdf"] { font-weight: bold; }',
      'a[href^="pdf"] { font-weight: bold; }',
      'a[href=".pdf"] { font-weight: bold; }',
    ],
    [
      "*= işareti pdf harflerini adresin herhangi bir yerinde arıyor.",
      "href niteliğiyle seçim yapılamaz.",
      "Nitelik değerinde tırnak kullanılamaz.",
    ],
    "$= sona, ^= başa, *= her yere bakar; = ise değerin tamamının aynı olmasını ister.",
  ),
  h(
    "not-secici",
    "w20-durum-siniflari",
    "Orta",
    "mantik",
    "Son madde dışındaki her maddenin altında çizgi olsun.",
    `
<ul>
  <li>Elma</li>
  <li>Armut</li>
</ul>

li:not(:first-child) { border-bottom: 2px solid; }`,
    6,
    "Elma'nın altında çizgi var, Armut'un altında yok",
    [
      "li:not(:last-child) { border-bottom: 2px solid; }",
      "li:last-child { border-bottom: 2px solid; }",
      "li:not(li) { border-bottom: 2px solid; }",
    ],
    [
      ":not içinde ilk madde yazılmış; çizgi ilk maddeden kaldırılmış.",
      ":not yalnız sınıf adı alabilir.",
      "li öğesine kenarlık verilemez.",
    ],
    ":not(:last-child) sonuncu dışındaki bütün maddeleri seçer; liste uzasa da kural değişmez.",
  ),
  h(
    "kimlik-gucu",
    "w20-ozgulluk-hesabi",
    "Zor",
    "mantik",
    "Uyarı kırmızı olsun; #not kuralına dokunma.",
    `
<p id="not" class="uyari">Dikkat</p>

#not { color: green; }
p.uyari { color: red; }`,
    4,
    "Yazı kırmızıdır.",
    [
      "#not.uyari { color: red; }",
      "p.uyari.uyari { color: red; }",
      "body p.uyari { color: red; }",
    ],
    [
      "Kimlik seçicisi 1-0-0; öğe ve sınıf 0-1-1. Sonra yazılmış olması yetmez.",
      "Bir öğede id ve class birlikte olamaz.",
      "p.uyari yazımında boşluk eksik.",
    ],
    "Kaç sınıf eklenirse eklensin bir kimliği geçemez. #not.uyari 1-1-0 olduğu için kazanır.",
  ),
  h(
    "devralinmayan",
    "w20-ozel-degerler",
    "Zor",
    "mantik",
    "İçteki kutu, dıştaki kutunun kenarlığını aynen alsın.",
    `
<div class="dis"><p class="ic">Metin</p></div>

.dis { border: 3px solid green; }
.ic { border: initial; }`,
    4,
    "İç kutunun kenarlığı 3 piksel olur.",
    [
      ".ic { border: inherit; }",
      ".ic { border: unset; }",
      ".ic { border: revert; }",
    ],
    [
      "initial kenarlığın ilk değeridir: kenarlık yok.",
      "p öğesine kenarlık verilemez.",
      "Kenarlık zaten kendiliğinden devralınır.",
    ],
    "Kenarlık devralınmayan bir özelliktir; unset burada initial gibi davranır. Üst öğenin değeri inherit ile istenir.",
  ),
  h(
    "saydam-zemin",
    "w21-renk-bicimleri",
    "Orta",
    "mantik",
    "Yalnız zemin yarı saydam olsun, yazı tam görünsün.",
    `
<p>Kapak yazısı</p>

p {
  background-color: black;
  opacity: 0.5;
}`,
    5,
    "Zemin yarı saydam, öğenin saydamlığı 1",
    [
      "  background-color: rgb(0 0 0 / 50%);",
      "  background-color: rgb(0 0 0 50%);",
      "  opacity: 50%;",
    ],
    [
      "opacity bütün öğeyi, yazıyla birlikte soldurur.",
      "opacity 0 ile 100 arasında yazılır.",
      "Siyah renk saydam yapılamaz.",
    ],
    "Saydamlık rengin kendisine eğik çizgiden sonra yazılır; böylece yazı etkilenmez.",
  ),
  h(
    "gecis-ozelligi",
    "w21-renk-gecisleri",
    "Orta",
    "mantik",
    "Kutunun zemini soldan sağa renk geçişi olsun.",
    `
<div class="k">Kapak</div>

.k {
  background-color: linear-gradient(90deg, navy, teal);
}`,
    4,
    "Zemin görüntüsü bir renk geçişidir.",
    [
      "  background-image: linear-gradient(90deg, navy, teal);",
      "  color: linear-gradient(90deg, navy, teal);",
      "  background-size: linear-gradient(90deg, navy, teal);",
    ],
    [
      "Geçiş bir renk değil resimdir; background-color onu kabul etmez.",
      "Açı derece olarak yazılamaz.",
      "Geçiş en az üç renk ister.",
    ],
    "linear-gradient bir resim üretir. background-image ya da kısa yazım olan background ile kullanılır.",
  ),
  h(
    "genel-aile-tirnak",
    "w21-yazi-tipleri",
    "Orta",
    "mantik",
    "Kod, her bilgisayarda eş aralıklı yazılsın.",
    `
<p>int a;</p>

p { font-family: "monospace"; }`,
    3,
    "Genel aile adı tırnaksız uygulanır.",
    [
      "p { font-family: monospace; }",
      "p { font-family: 'monospace'; }",
      "p { font-type: monospace; }",
    ],
    [
      "Tırnak içindeki ad, genel aile değil o adda bir yazı tipi sayılır.",
      "p öğesine yazı tipi verilemez.",
      "Yazı tipi adı büyük harfle başlamalıydı.",
    ],
    "serif, sans-serif ve monospace anahtar sözcüktür, tırnaksız yazılır. Boşluklu özel adlar tırnak alır.",
  ),
  h(
    "uc-nokta",
    "w21-metin-bicimi",
    "Zor",
    "mantik",
    "Sığmayan metin üç noktayla bitsin.",
    `
<p>Çınar Kütüphanesi okuma salonu etkinlikleri</p>

p {
  width: 150px;
  overflow: visible;
  white-space: nowrap;
  text-overflow: ellipsis;
}`,
    5,
    "Taşan bölüm gizlenir ve … görünür.",
    ["  overflow: hidden;", "  overflow: none;", "  overflow: ellipsis;"],
    [
      "Taşan bölüm gizlenmediği için text-overflow işlemiyor.",
      "white-space: nowrap satırı kısaltıyor.",
      "p öğesine genişlik verilemez.",
    ],
    "Tek satırlık kısaltma üç bildirimi birlikte ister: white-space: nowrap, overflow: hidden ve text-overflow: ellipsis.",
  ),
  h(
    "ortalama-sinir",
    "w22-olcu-sinirlari",
    "Orta",
    "mantik",
    "Ana bölüm en çok 400 piksel olsun, dar ekranda daralsın.",
    `
<main>Metin</main>

body { margin: 0; }
main { width: 400px; }`,
    4,
    "Genişlik 600'de 400, 300'de 300 pikseldir.",
    [
      "main { max-width: 400px; }",
      "main { min-width: 400px; }",
      "main { width: 100%; }",
    ],
    [
      "width sabit bir ölçüdür; dar ekranda da 400 kalır.",
      "main öğesine genişlik verilemez.",
      "body boşluğu 0 olduğu için ölçü geçersiz.",
    ],
    "max-width üst sınırdır: yer varsa 400'de durur, yoksa kutu ekran kadar olur.",
  ),
  h(
    "yer-kaplayan-gizleme",
    "w22-gorunurluk",
    "Orta",
    "mantik",
    "Kapalı bölüm yer kaplamasın.",
    `
<p class="kapali">Ayrıntı</p>
<p class="son">Devamı</p>

p { height: 40px; margin: 0; }
.kapali { visibility: hidden; }`,
    5,
    "“Devamı” en üstten başlar.",
    [
      ".kapali { display: none; }",
      ".kapali { opacity: 0; }",
      ".kapali { visibility: none; }",
    ],
    [
      "visibility: hidden öğeyi gizler ama yerini korur.",
      "Yüksekliği verilen öğe gizlenemez.",
      "Gizlemek için margin de 0 olmalıydı.",
    ],
    "display: none öğeyi yerleşimden çıkarır. opacity: 0 da visibility gibi yer kaplar.",
  ),
  h(
    "ezilen-simge",
    "w23-flex-paylasim",
    "Zor",
    "mantik",
    "Simge dar satırda da 50 piksel kalsın.",
    `
<div class="s"><b class="i"></b><div class="m"></div></div>

.s { display: flex; width: 200px; }
.m { width: 350px; }
.i { width: 50px; }`,
    5,
    "Simge 50 piksel genişliktedir.",
    [
      ".i { width: 50px; flex-shrink: 0; }",
      ".i { width: 50px; flex-grow: 1; }",
      ".i { width: 50px; flex-shrink: 5; }",
    ],
    [
      "Toplam 400 piksel satıra sığmıyor; iki öğe de küçülüyor.",
      "b öğesine genişlik verilemez.",
      "Flex satırında width hiç işlemez.",
    ],
    "flex-shrink ilk değeri 1'dir. 0 yazılınca eksik yeri yalnız öbür öğe karşılar.",
  ),
  h(
    "tasan-izgara",
    "w23-grid-sutunlari",
    "Zor",
    "mantik",
    "İki sütun, aralarındaki 20 piksel boşlukla birlikte 400 piksele sığsın.",
    `
<div class="g"><b>1</b><b>2</b></div>

.g {
  display: grid; width: 400px; column-gap: 20px;
  grid-template-columns: 50% 50%;
}`,
    5,
    "Her sütun 190 pikseldir.",
    [
      "  grid-template-columns: 1fr 1fr;",
      "  grid-template-columns: 100% 100%;",
      "  grid-template-columns: 200px 200px;",
    ],
    [
      "Yüzde, boşluğu hesaba katmaz; toplam 420 piksel olur.",
      "Yüzde grid içinde kullanılamaz.",
      "column-gap yalnız flex'te çalışır.",
    ],
    "fr, boşluklar düşüldükten sonra kalan yeri paylaşır: (400 − 20) ÷ 2 = 190.",
  ),
  h(
    "katman-etkisiz",
    "w23-katmanlar",
    "Orta",
    "mantik",
    "Birinci kutu, üzerine binen ikinci kutunun önünde görünsün.",
    `
<div class="bir">Bir</div>
<div class="iki">İki</div>

.iki { position: relative; top: -10px; }
.bir { z-index: 5; }`,
    5,
    "z-index etkili olur ve birinci kutu öndedir.",
    [
      ".bir { position: relative; z-index: 5; }",
      ".bir { z-index: 999; }",
      ".bir { float: left; z-index: 5; }",
    ],
    [
      "z-index, konumlandırılmamış olağan öğede işlemez.",
      "z-index en az 10 olmalıdır.",
      "HTML'de önce yazılan öğe hiçbir zaman öne geçemez.",
    ],
    "Sorun sayının küçüklüğü değildir. position: relative öğeyi yerinden oynatmadan z-index'i etkinleştirir.",
  ),
  h(
    "mobil-ters",
    "w24-mobil-oncelikli",
    "Orta",
    "mantik",
    "Kartlar dar ekranda alt alta, 600 pikselden başlayarak yan yana olsun.",
    `
<div class="k"><b>1</b><b>2</b></div>

.k { display: grid; }
@media (max-width: 600px) {
  .k { grid-template-columns: 1fr 1fr; }
}`,
    4,
    "300 pikselde tek, 800 pikselde iki sütun",
    [
      "@media (min-width: 600px) {",
      "@media (max-width: 300px) {",
      "@media (width: 600px) {",
    ],
    [
      "max-width dar ekranları seçer; iki sütun ters tarafta açılıyor.",
      "Medya sorgusunun içinde grid kullanılamaz.",
      "Temel kural sorgudan sonra yazılmalıydı.",
    ],
    "Temel kural dar ekran içindir; min-width yer oldukça eklenen kuralları açar.",
  ),
  h(
    "kapsayici-yok",
    "w24-kapsayici-sorgulari",
    "Zor",
    "mantik",
    "Kapsayıcı 400 pikselden genişse yazı 24 piksel olsun.",
    `
<div class="alan"><p>Metin</p></div>

.alan { width: 500px; }
@container (min-width: 400px) { p { font-size: 24px; } }`,
    3,
    "Yazı 24 pikseldir.",
    [
      ".alan { width: 500px; container-type: inline-size; }",
      ".alan { width: 500px; display: container; }",
      ".alan { min-width: 500px; }",
    ],
    [
      "Ölçülecek kapsayıcı tanımlanmamış; sorgu hiç eşleşmiyor.",
      "Sorgudaki ölçü ekranın genişliğidir.",
      "p öğesi kapsayıcının doğrudan içinde olamaz.",
    ],
    "container-type: inline-size, öğeyi genişliği sorgulanabilen bir kapsayıcı yapar; sorgu en yakın kapsayıcıya bakar.",
  ),
  h(
    "degisken-okuma",
    "w25-css-degiskenleri",
    "Kolay",
    "mantik",
    "Başlık, --ana değişkenindeki renkle yazılsın.",
    `
<h1>Çınar</h1>

:root { --ana: green; }
h1 { color: --ana; }`,
    4,
    "Başlık yeşildir.",
    [
      "h1 { color: var(--ana); }",
      "h1 { color: var(ana); }",
      "h1 { color: $ana; }",
    ],
    [
      "Değişkenin değeri var() olmadan okunamaz.",
      ":root içinde renk tanımlanamaz.",
      "Değişken adı tek tireyle başlamalıydı.",
    ],
    "var(--ana) değişkenin değerini yerine koyar. Ad, iki tireyle birlikte yazılır.",
  ),
  h(
    "iki-donusum",
    "w25-donusumler",
    "Zor",
    "mantik",
    "Kutu hem 50 piksel sağa kaysın hem iki kat görünsün.",
    `
<div class="k"></div>

.k { width: 40px; height: 40px; transform-origin: 0 0; }
.k { transform: translate(50px); }
.k { transform: scale(2); }`,
    5,
    "Kutu 58. pikselden başlar ve 80 piksel görünür.",
    [
      ".k { transform: translate(50px) scale(2); }",
      ".k { transform: scale(2) translate(50px); }",
      ".k { transform: scale(2), translate(50px); }",
    ],
    [
      "Aynı özellik iki kez yazılınca sonuncusu kalıyor; kayma siliniyor.",
      "translate yalnız yüzde alır.",
      "transform-origin iki dönüşümü engelliyor.",
    ],
    "Dönüşümler tek bildirimde boşlukla yan yana yazılır. Önce scale yazılırsa kayma da iki katına çıkar.",
  ),
  h(
    "kare-adi",
    "w25-animasyonlar",
    "Orta",
    "mantik",
    "Gösterge, tanımlanan hareketi kullanarak bir saniyede bir dönsün.",
    `
<div class="y">Yükleniyor</div>

@keyframes don { to { rotate: 1turn; } }
.y { animation: 1s linear infinite; }`,
    4,
    "Öğeye don adlı animasyon bağlanır.",
    [
      ".y { animation: don 1s linear infinite; }",
      ".y { animation: @don 1s linear infinite; }",
      ".y { animation-name: 1s; }",
    ],
    [
      "Animasyonun hangi kareleri kullanacağı yazılmamış.",
      "@keyframes kuralı .y kuralından sonra gelmelidir.",
      "infinite yalnız transition ile kullanılır.",
    ],
    "animation içindeki ad, @keyframes adıyla harfi harfine aynı olmalıdır.",
  ),
];

export const TAHMINLER_4: TahminSorusu[] = [
  t(
    "adres-parcasi",
    "w10-web-nasil-calisir",
    "Kolay",
    '<a href="https://ornek.com/kitaplar?tur=roman">Romanlar</a>',
    ["ornek.com", "/kitaplar", "tur=roman", "https"],
    "https iletişim kuralı, ornek.com alan adı, /kitaplar yol, tur=roman ise sorgudur.",
    "Bu adreste alan adı hangisidir?",
  ),
  t(
    "iki-baslik-title",
    "w10-belge-bilgileri",
    "Kolay",
    `
<title>Saatler | Çınar</title>
<h1>Çalışma saatleri</h1>`,
    ["Saatler | Çınar", "Çalışma saatleri", "Çınar", "Dosyanın adı"],
    "Sekmede ve arama sonucunda title görünür. h1 ise sayfanın içindeki başlıktır.",
    "Tarayıcı sekmesinde ne yazar?",
  ),
  t(
    "numara-baslangici",
    "w11-liste-turleri",
    "Orta",
    `
<ol start="5" reversed>
  <li>Bir</li>
  <li>İki</li>
  <li>Üç</li>
</ol>`,
    ["3", "7", "1", "5"],
    "Numara 5'ten başlar, reversed olduğu için azalır: 5, 4, 3.",
    "Son maddenin numarası kaçtır?",
  ),
  t(
    "satir-birlestirme",
    "w11-birlesik-hucreler",
    "Zor",
    `
<table>
  <tr><th rowspan="3">Sabah</th><td>9.00</td></tr>
  <tr><td>10.00</td></tr>
  <tr><td>11.00</td></tr>
</table>`,
    ["1", "2", "3", "0"],
    "Sabah hücresi üç satırda da ilk sütunu kaplar. İkinci satıra yalnız kalan bir hücre yazılır.",
    "İkinci satırın HTML'sinde kaç hücre yazılıdır?",
  ),
  t(
    "isaretli-kutular",
    "w12-secim-denetimleri",
    "Orta",
    `
<form>
  <label><input type="checkbox" name="ilgi" value="roman" checked> Roman</label>
  <label><input type="checkbox" name="ilgi" value="siir"> Şiir</label>
  <label><input type="checkbox" name="ilgi" value="tarih" checked> Tarih</label>
</form>`,
    ["2", "3", "1", "0"],
    "Onay kutularında aynı name kullanılsa bile birden çok seçim yapılabilir. Yalnız işaretli olanlar gönderilir.",
    "Form gönderilince ilgi adıyla kaç değer gider?",
  ),
  t(
    "secenek-degeri",
    "w12-secim-denetimleri",
    "Orta",
    `
<select name="sube" aria-label="Şube">
  <option value="m">Merkez</option>
  <option value="s" selected>Sahil</option>
</select>`,
    ["sube=s", "sube=Sahil", "sube=m", "s=Sahil"],
    "selected olan seçeneğin value değeri gönderilir. Görünen metin yalnız value yazılmamışsa gider.",
    "Değiştirmeden gönderilirse hangi veri gider?",
  ),
  t(
    "sirali-araliklar",
    "w12-sayi-tarih-dosya",
    "Zor",
    '<input type="number" min="3" max="20" step="5" value="10" aria-label="Adet">',
    [
      "Hayır; 8 ya da 13 olmalı",
      "Evet",
      "Hayır; 20'den küçük",
      "Hayır; 15 olmalı",
    ],
    "Geçerli değerler 3'ten başlar: 3, 8, 13, 18. Adım sıfırdan değil min değerinden sayılır.",
    "Alandaki 10 değeri geçerli mi?",
  ),
  t(
    "kapali-ayrinti",
    "w13-ayrinti-ve-pencere",
    "Kolay",
    `
<details>
  <summary>Üyelik ücretli mi?</summary>
  <p>Hayır, ücretsiz.</p>
</details>`,
    ["Üyelik ücretli mi?", "Hayır, ücretsiz.", "İkisi de", "Hiçbir şey"],
    "details, open niteliği yoksa kapalı başlar. Yalnız summary görünür, tıklanınca içerik açılır.",
    "Sayfa açılınca hangi metin görünür?",
  ),
  t(
    "acik-pencere",
    "w13-ayrinti-ve-pencere",
    "Orta",
    `
<dialog class="a">Kayıt silindi.</dialog>
<dialog class="b" open>Kayıt eklendi.</dialog>`,
    ["Kayıt eklendi.", "Kayıt silindi.", "İkisi de", "Hiçbiri"],
    "dialog kendiliğinden gizlidir. open niteliği taşıyan görünür; betikle açmak için showModal() kullanılır.",
    "Hangi metin görünür?",
  ),
  t(
    "svg-konum",
    "w13-svg",
    "Orta",
    `
<svg viewBox="0 0 100 50" width="200" height="100" role="img" aria-label="Kare">
  <rect x="10" y="10" width="20" height="20"/>
</svg>`,
    ["40 piksel", "20 piksel", "10 piksel", "200 piksel"],
    "100 birim 200 piksele yayılır; her birim 2 pikseldir. 20 birimlik kare 40 piksel görünür.",
    "Kare ekranda kaç piksel genişliktedir?",
  ),
  t(
    "tuval-esneme",
    "w13-canvas",
    "Zor",
    `
<canvas width="100" height="50"></canvas>

canvas { width: 300px; }`,
    ["150 piksel", "50 piksel", "300 piksel", "100 piksel"],
    "CSS yüzeyi esnetir, oran korunur: genişlik üç katına çıkınca yükseklik de 150 olur. Çizim ise hâlâ 100 × 50 noktadır, bulanık görünür.",
    "Tuval ekranda kaç piksel yüksektir?",
  ),
  t(
    "kaynak-secimi",
    "w13-duyarli-resimler",
    "Zor",
    `
<img src="k.jpg" alt="Salon" sizes="50vw"
  srcset="k.jpg 400w, o.jpg 800w, b.jpg 1600w">`,
    ["800 piksel", "1600 piksel", "400 piksel", "320 piksel"],
    "50vw, 1600 piksellik pencerede 800 pikseldir. Ekran yoğunluğu 1 ise 800w yeterlidir; yoğunluk 2 olsaydı 1600w seçilirdi.",
    "Pencere 1600 piksel. Resme sayfada ne kadar yer ayrıldığı bildirilmiş?",
  ),
  t(
    "gizli-simge",
    "w14-erisilebilir-html",
    "Orta",
    `
<button>
  <span aria-hidden="true">★</span> Kaydet
</button>`,
    ["Kaydet, düğme", "Yıldız Kaydet, düğme", "Yıldız, düğme", "Yalnız düğme"],
    "aria-hidden süs olan yıldızı ekran okuyucudan gizler. Ad, kalan metinden oluşur.",
    "Ekran okuyucu bu düğmeyi nasıl söyler?",
  ),
  t(
    "aramada-gorunen",
    "w14-arama-motorlari",
    "Orta",
    `
<title>Masal saati | Çınar</title>
<meta name="robots" content="noindex">
<h1>Masal saati</h1>`,
    [
      "Sayfa dizine alınmaz",
      "Başlık “Masal saati | Çınar” olur",
      "Başlık “Masal saati” olur",
      "Yalnız açıklama görünür",
    ],
    "noindex, arama motorundan sayfayı dizine almamasını ister. Yayına alırken unutulursa sayfa aramada çıkmaz.",
    "Bu sayfa arama sonucunda nasıl görünür?",
  ),
  t(
    "bolge-sayisi",
    "w14-gercek-sayfa",
    "Kolay",
    `
<header>Çınar</header>
<nav aria-label="Ana menü">Menü</nav>
<main><h1>Saatler</h1></main>
<footer>Lale Sokak 4</footer>`,
    ["main", "header", "footer", "nav"],
    "main, sayfanın asıl içeriğidir ve görünen bir sayfada bir kez bulunur. Atlama bağlantısı da ona gider.",
    "“İçeriğe geç” bağlantısı hangi öğeye gitmelidir?",
  ),
  t(
    "uc-yol",
    "w20-css-ekleme-yollari",
    "Orta",
    `
<p class="k" style="color: green">Metin</p>

.k { color: red; }
p { color: blue; }`,
    ["Yeşil", "Kırmızı", "Mavi", "Siyah"],
    "style niteliğindeki bildirim, dosyadaki olağan kuralları seçicileri ne kadar güçlü olursa olsun geçer.",
    "Yazı hangi renktedir?",
  ),
  t(
    "yalniz-cocuklar",
    "w20-birlesik-seciciler",
    "Orta",
    `
<div class="k">
  <p>Bir</p>
  <section><p>İki</p></section>
  <p>Üç</p>
</div>

.k > p { font-weight: bold; }`,
    ["2", "3", "1", "0"],
    "> yalnız doğrudan içteki öğeleri seçer. “İki” paragrafı section içindedir.",
    "Kaç paragraf kalın görünür?",
  ),
  t(
    "katman-sonucu",
    "w20-ozgulluk-hesabi",
    "Zor",
    `
<p id="n" class="u">Metin</p>

@layer taban, sayfa;
@layer sayfa { p { color: green; } }
@layer taban { #n.u { color: red; } }`,
    ["Yeşil", "Kırmızı", "Siyah", "Mavi"],
    "Katman sırası özgüllükten önce bakılır. sayfa katmanı sonra sayıldığı için zayıf seçicisi bile kazanır.",
    "Yazı hangi renktedir?",
  ),
  t(
    "currentcolor",
    "w20-ozel-degerler",
    "Orta",
    `
<div class="d"><p class="i">Metin</p></div>

.d { color: green; }
.i { border: 2px solid; }`,
    ["Yeşil", "Siyah", "Saydam", "Mavi"],
    "Rengi yazılmayan kenarlık currentColor değerini kullanır. Yazı rengi .d öğesinden devralınan yeşildir.",
    "Kenarlık hangi renktedir?",
  ),
  t(
    "kisa-hex",
    "w21-renk-bicimleri",
    "Orta",
    `
<p>Metin</p>

p { color: #0f0; }`,
    ["rgb(0, 255, 0)", "rgb(0, 15, 0)", "rgb(0, 240, 0)", "rgb(15, 0, 15)"],
    "Üç haneli yazımda her hane ikiye katlanır: #0f0 ile #00ff00 aynıdır.",
    "Bu rengin RGB karşılığı nedir?",
  ),
  t(
    "kapsayan-zemin",
    "w21-arka-planlar",
    "Zor",
    `
<div class="k">Kapak</div>

.k { width: 400px; height: 100px; background: url("d.svg") center / cover; }`,
    ["400 × 400", "100 × 100", "400 × 100", "200 × 100"],
    "cover, boşluk kalmayana kadar oranı koruyarak büyütür. Genişliği doldurmak için kare resim 400 × 400 olur; üstü ve altı kesilir.",
    "Resim kare biçiminde. Hangi boyutta çizilir?",
  ),
  t(
    "em-carpimi",
    "w21-birimler",
    "Zor",
    `
<div class="d"><p class="i">Metin</p></div>

.d { font-size: 20px; }
.i { font-size: 2em; padding-left: 1em; }`,
    ["40 piksel", "20 piksel", "32 piksel", "16 piksel"],
    "font-size içindeki em üst öğeye bakar: 2 × 20 = 40. Öbür özelliklerde em, öğenin kendi yazı boyutudur: 1 × 40.",
    "Sol iç boşluk kaç pikseldir?",
  ),
  t(
    "satir-boyu",
    "w21-yazi-tipleri",
    "Orta",
    `
<p>Bir<br>İki<br>Üç</p>

p { font-size: 20px; line-height: 1.5; }`,
    ["90 piksel", "60 piksel", "30 piksel", "45 piksel"],
    "Bir satır 20 × 1,5 = 30 pikseldir. Üç satır 90 eder.",
    "Paragraf kaç piksel yüksektir?",
  ),
  t(
    "min-kazanir",
    "w22-olcu-sinirlari",
    "Zor",
    `
<div class="k">Kart</div>

.k { width: 200px; max-width: 150px; min-width: 180px; }`,
    ["180 piksel", "150 piksel", "200 piksel", "330 piksel"],
    "Önce max-width uygulanır (150), sonra min-width denetlenir. İkisi çelişince min-width kazanır.",
    "Kart kaç piksel genişliktedir?",
  ),
  t(
    "cizgi-yer",
    "w22-kenar-ve-golge",
    "Orta",
    `
<div class="a">Bir</div>
<div class="b">İki</div>

div { height: 30px; }
.a { outline: 10px solid green; }`,
    ["38 piksel", "48 piksel", "58 piksel", "30 piksel"],
    "outline yerleşimde yer kaplamaz. Body boşluğu 8, birinci kutu 30: ikinci kutu 38'de başlar. Çizgi onun üstüne biner.",
    "İkinci kutu üstten kaç pikselde başlar?",
  ),
  t(
    "tasma-yukseklik",
    "w22-tasma",
    "Orta",
    `
<div class="k"><p>Uzun içerik</p></div>
<p class="son">Devam</p>

p { margin: 0; height: 100px; }
.k { height: 40px; }`,
    ["48 piksel", "108 piksel", "148 piksel", "40 piksel"],
    "Taşan içerik görünür kalır ama yer açmaz. Sonraki öğe, 40 piksellik kutunun hemen altında başlar ve metinler üst üste gelir.",
    "“Devam” paragrafı üstten kaç pikselde başlar?",
  ),
  t(
    "aradaki-bosluk",
    "w23-flex-hizalama",
    "Orta",
    `
<div class="s"><b>1</b><b>2</b><b>3</b></div>

.s { display: flex; width: 400px; justify-content: space-between; }
b { width: 100px; }`,
    ["50 piksel", "100 piksel", "25 piksel", "33 piksel"],
    "Boş yer 400 − 300 = 100. İki aralık olduğu için her biri 50 piksel olur; uçlarda boşluk kalmaz.",
    "Kutuların arası kaç pikseldir?",
  ),
  t(
    "iki-sutunluk",
    "w23-grid-yerlestirme",
    "Orta",
    `
<div class="g"><b class="a">1</b><b>2</b></div>

.g { display: grid; width: 340px; gap: 20px; }
.g { grid-template-columns: repeat(3, 100px); }
.a { grid-column: span 2; }`,
    ["220 piksel", "200 piksel", "240 piksel", "100 piksel"],
    "span 2, iki sütunu ve aralarındaki boşluğu kaplar: 100 + 20 + 100.",
    "Birinci kutu kaç piksel genişliktedir?",
  ),
  t(
    "baglam-ici",
    "w23-katmanlar",
    "Zor",
    `
<div class="a"><span class="ic">İç</span></div>
<div class="b">B</div>

.a { position: relative; z-index: 1; }
.ic { position: relative; z-index: 999; }
.b { position: relative; z-index: 2; margin-top: -10px; }`,
    ["B", "İç", "a kutusu", "HTML'de önce yazılan"],
    "a kutusu bir yığın bağlamı açar; içindeki 999 yalnız onun içinde geçerlidir. Dışarıda 1 ile 2 karşılaştırılır.",
    "Üst üste gelen yerde hangisi önde görünür?",
  ),
  t(
    "iki-sorgu",
    "w24-mobil-oncelikli",
    "Orta",
    `
<p>Metin</p>

p { font-size: 16px; }
@media (min-width: 500px) { p { font-size: 20px; } }
@media (min-width: 900px) { p { font-size: 24px; } }`,
    ["20 piksel", "16 piksel", "24 piksel", "36 piksel"],
    "700 piksel ilk sorguyu sağlar, ikincisini sağlamaz; bu yüzden son geçerli değer 20 pikseldir.",
    "Pencere 700 piksel. Yazı kaç pikseldir?",
  ),
  t(
    "kapsayici-olcusu",
    "w24-kapsayici-sorgulari",
    "Orta",
    `
<div class="alan"><p>Metin</p></div>

.alan { width: 300px; container-type: inline-size; }
p { font-size: 16px; }
@container (min-width: 400px) { p { font-size: 24px; } }`,
    ["16 piksel", "24 piksel", "20 piksel", "40 piksel"],
    "Sorgu pencereye değil kapsayıcıya bakar. Kapsayıcı 300 piksel olduğu için koşul sağlanmaz.",
    "Pencere 1200 piksel. Yazı kaç pikseldir?",
  ),
  t(
    "degisken-bolgesi",
    "w25-css-degiskenleri",
    "Orta",
    `
<p class="a">Bir</p>
<div class="koyu"><p class="b">İki</p></div>

:root { --b: 10px; }
.koyu { --b: 30px; }
p { padding-left: var(--b); }`,
    ["10 ve 30 piksel", "10 ve 10 piksel", "30 ve 30 piksel", "0 ve 30 piksel"],
    "Her p, değişkeni en yakın üst öğeden devralır. Kural bir kez yazılmıştır, değer yere göre değişir.",
    "“Bir” ve “İki” paragraflarının sol iç boşluğu nedir?",
  ),
  t(
    "donusum-yerlesim",
    "w25-donusumler",
    "Orta",
    `
<div class="a">Bir</div>
<div class="b">İki</div>

div { height: 40px; }
.a { transform: translateY(100px); }`,
    ["48 piksel", "148 piksel", "108 piksel", "8 piksel"],
    "Dönüşüm yalnız çizimi kaydırır. Yerleşimde birinci kutu eski yerindedir: 8 + 40.",
    "İkinci kutu üstten kaç pikselde başlar?",
  ),
  t(
    "tema-niteligi",
    "w25-koyu-tema",
    "Orta",
    `
<div class="s" data-tema="koyu">Metin</div>

.s { --z: rgb(255, 255, 255); background-color: var(--z); }
.s[data-tema="koyu"] { --z: rgb(20, 26, 20); }`,
    ["rgb(20, 26, 20)", "rgb(255, 255, 255)", "Saydam", "İki rengin karışımı"],
    "Nitelik seçicisi değişkeni yeniden tanımlar. Zemin kuralı yinelenmeden yeni değeri kullanır.",
    "Zemin hangi renktedir?",
  ),
  t(
    "buyuyen-kutu",
    "w25-erisilebilir-css",
    "Orta",
    `
<div class="k">Bir<br>İki<br>Üç</div>

.k { min-height: 40px; line-height: 30px; }`,
    ["90 piksel", "40 piksel", "30 piksel", "130 piksel"],
    "min-height yalnız alt sınırdır; üç satır için 90 piksel gerekir. height: 40px yazılsaydı metin taşardı.",
    "Kutu kaç piksel yüksektir?",
  ),
  t(
    "govde-olcusu",
    "w25-gercek-yerlesim",
    "Zor",
    `
<main><p>Metin</p></main>

* { box-sizing: border-box; }
body { margin: 0; }
main { max-width: 500px; margin-inline: auto; padding: 20px; }`,
    ["70 piksel", "50 piksel", "20 piksel", "120 piksel"],
    "Ana bölüm 500 piksel ve ortada: (600 − 500) ÷ 2 = 50. İç boşlukla paragraf 70. pikselde başlar.",
    "Pencere 600 piksel. Paragraf soldan kaç pikselde başlar?",
  ),
];
