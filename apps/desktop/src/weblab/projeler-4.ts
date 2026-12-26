/** Web projelerinin dördüncü bölümü (0.9.6): anlamlı yapı, tablo, okuma düzeni ve gezinme. */
import { k, okunur, type WebProjesi } from "./projeKurucu.ts";
import type { Denek } from "./sina.ts";

const px = (x: string) => Number.parseFloat(x) || 0;
const metinleri = (d: Denek, secici: string) =>
  [...d.belge.querySelectorAll(secici)].map((e) => e.textContent?.trim() ?? "");
const tasmaz = (d: Denek, g: number) =>
  d.belge.documentElement.scrollWidth <= g;

export const PROJELER_4: WebProjesi[] = [
  {
    id: "tarif",
    ad: "Aşevinin mercimek çorbası tarifi",
    duzey: "Başlangıç",
    senaryo:
      "Mahalle aşevi, gönüllülerin telefondan okuyacağı bir tarif sayfası istiyor: “Metin hazır ama düz yazı. Malzemeleri ve yapılışı karıştırmadan görelim; adımların sırası belli olsun.”",
    dersler: [
      "web.w01-anlamli-yapi",
      "web.w11-liste-turleri",
      "web.w11-metin-ogeleri",
    ],
    baslangic: k(
      `
Mercimek çorbası
Hazırlama süresi: 40 dakika
Malzemeler
2 su bardağı kırmızı mercimek, 1 soğan, 8 su bardağı su
Yapılışı
Mercimeği yıka. Soğanı kavur. Suyu ekleyip 25 dakika pişir.
Not: Sıcak tencereyi çocukların ulaşacağı yere koyma.
`,
      `
body {

}
`,
    ),
    gorevler: [
      {
        metin:
          "Tarifin adını tek bir h1, “Malzemeler” ve “Yapılışı” yazılarını h2 yap.",
        ipucu: "Başlık düzeyi yazının boyunu değil, sayfadaki yerini anlatır.",
        sart: (d) =>
          d.say("h1") === 1 &&
          /mercimek/i.test(d.metin("h1")) &&
          ["Malzemeler", "Yapılışı"].every((x) =>
            metinleri(d, "h2").includes(x),
          ),
      },
      {
        metin: "Üç malzemeyi sırasız bir listede, ayrı maddeler olarak yaz.",
        ipucu: "Sırası önemsiz olan liste ul, her madde li öğesidir.",
        sart: (d) =>
          d.say("ul > li") === 3 && /mercimek/i.test(d.metin("ul > li")),
      },
      {
        metin: "Yapılışın üç adımını numaralı listeyle yaz.",
        ipucu: "Sırası değişirse anlamı bozulan liste ol öğesiyle yazılır.",
        sart: (d) => d.say("ol > li") === 3 && /yıka/i.test(d.metin("ol > li")),
      },
      {
        metin:
          "Hazırlama süresini, bilgisayarın da okuyabileceği biçimde yaz: 40 dakika.",
        ipucu:
          '<time datetime="PT40M">40 dakika</time>. PT süre, M dakika demektir.',
        sart: (d) =>
          d.belge.querySelector("time")?.getAttribute("datetime") === "PT40M" &&
          /40/.test(d.metin("time")),
      },
      {
        metin: "Güvenlik uyarısını önemli metin olarak işaretle.",
        ipucu:
          "Önem bildiren öğe strong öğesidir. b yalnız görünüşü koyulaştırır.",
        sart: (d) => /tencere/i.test(d.metin("strong")),
      },
      {
        metin:
          "Bütün tarif main öğesinin içinde olsun; satırlar 1200 piksel genişlikte 700 pikselden uzun olmasın.",
        ipucu: "main için max-width kullan; ortalamak için margin: 0 auto.",
        genislik: 1200,
        sart: (d) =>
          d.say("main h1") === 1 &&
          d.say("main ol") === 1 &&
          d.kutu("main").g <= 700,
      },
    ],
    cozum: k(
      `
<main>
  <h1>Mercimek çorbası</h1>
  <p>Hazırlama süresi: <time datetime="PT40M">40 dakika</time></p>
  <h2>Malzemeler</h2>
  <ul>
    <li>2 su bardağı kırmızı mercimek</li>
    <li>1 soğan</li>
    <li>8 su bardağı su</li>
  </ul>
  <h2>Yapılışı</h2>
  <ol>
    <li>Mercimeği yıka.</li>
    <li>Soğanı kavur.</li>
    <li>Suyu ekleyip 25 dakika pişir.</li>
  </ol>
  <p><strong>Sıcak tencereyi çocukların ulaşacağı yere koyma.</strong></p>
</main>
`,
      `
body {
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}
main {
  max-width: 640px;
  margin: 0 auto;
  padding: 16px;
  box-sizing: border-box;
}
`,
    ),
  },
  {
    id: "ozgecmis",
    ad: "İlk özgeçmiş sayfası",
    duzey: "Başlangıç",
    senaryo:
      "Staj arayan bir öğrenci, tek sayfalık özgeçmişini yayımlayacak. “Bilgilerim tamam ama hepsi birbirine yapışık duruyor. Bölümler ayrılsın, iletişim bilgilerime dokununca doğrudan arayabilsinler.”",
    dersler: [
      "web.w04-kutu-modeli",
      "web.w03-renk-ve-yazi",
      "web.w00-baglantilar-ve-resimler",
    ],
    baslangic: k(
      `
<header>
  <h1>Derya Aksu</h1>
  <p>Yazılım öğrencisi</p>
</header>
<section>
  <h2>İletişim</h2>
  <p>0212 000 00 00</p>
  <p>derya@ornek.test</p>
</section>
<section>
  <h2>Eğitim</h2>
  <p>Bilgisayar programcılığı, 2. sınıf</p>
</section>
<section>
  <h2>Projeler</h2>
  <p>Okul kitaplığı için ödünç takip programı</p>
</section>
`,
      `
header {
  background-color: #dfe8e0;
  color: #9db0a0;
}
section {

}
`,
    ),
    gorevler: [
      {
        metin:
          "Telefon numarasını, dokununca arama başlatan bir bağlantıya çevir.",
        ipucu: 'href="tel:+902120000000" yaz; numarada boşluk bırakma.',
        sart: (d) =>
          /^tel:\+?\d{10,13}$/.test(
            d.belge
              .querySelector('a[data-pb-href^="tel:"]')
              ?.getAttribute("data-pb-href") ?? "",
          ),
      },
      {
        metin: "E-posta adresini, yeni ileti açan bir bağlantıya çevir.",
        ipucu: 'href="mailto:derya@ornek.test".',
        sart: (d) => d.say('a[data-pb-href="mailto:derya@ornek.test"]') === 1,
      },
      {
        metin: "Başlık bölümünde yazı ile zemin rahat ayırt edilsin.",
        ipucu:
          "Karşıtlık en az 4,5:1 olmalı. Açık zeminde çok koyu bir yazı rengi seç.",
        sart: (d) => okunur(d, "header h1") && okunur(d, "header p"),
      },
      {
        metin: "Her bölümün içinde her yandan en az 16 piksel boşluk olsun.",
        ipucu: "Kenarlık ile içerik arasındaki boşluk padding ile verilir.",
        sart: (d) =>
          d.say("section") >= 3 &&
          ["top", "right", "bottom", "left"].every(
            (y) => px(d.stil("section", `padding-${y}`)) >= 16,
          ),
      },
      {
        metin: "Bölümler görünür bir kenarlıkla ayrılsın.",
        ipucu:
          "border: 1px solid ... yaz. Yalnız renk verirsen kenarlık görünmez; çizgi türü de gerekir.",
        sart: (d) =>
          ["top", "bottom"].some(
            (y) =>
              px(d.stil("section", `border-${y}-width`)) > 0 &&
              !/none|hidden/.test(d.stil("section", `border-${y}-style`)),
          ),
      },
      {
        metin:
          "Arka arkaya gelen iki bölümün arasında en az 12 piksel boşluk olsun.",
        koru: true,
        ipucu:
          "Kenarlık ya da iç boşluk eklenince paragrafın dış boşluğu bölümün içinde kalır ve bölümler birbirine yapışır. Bölüme margin ver.",
        sart: (d) => {
          const [a, b] = d.kutular("section");
          return !!a && !!b && b.y - (a.y + a.h) >= 12;
        },
      },
      {
        metin: "320 piksel genişlikte sayfa yana kaymasın.",
        koru: true,
        ipucu: "Bölümlere sabit genişlik verme.",
        genislik: 320,
        sart: (d) => tasmaz(d, 320),
      },
    ],
    cozum: k(
      `
<header>
  <h1>Derya Aksu</h1>
  <p>Yazılım öğrencisi</p>
</header>
<section>
  <h2>İletişim</h2>
  <p><a href="tel:+902120000000">0212 000 00 00</a></p>
  <p><a href="mailto:derya@ornek.test">derya@ornek.test</a></p>
</section>
<section>
  <h2>Eğitim</h2>
  <p>Bilgisayar programcılığı, 2. sınıf</p>
</section>
<section>
  <h2>Projeler</h2>
  <p>Okul kitaplığı için ödünç takip programı</p>
</section>
`,
      `
body {
  max-width: 720px;
  margin: 0 auto;
  padding: 16px;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}
header {
  padding: 16px;
  background-color: #dfe8e0;
  color: #1b3322;
}
section {
  margin-top: 16px;
  padding: 16px;
  border: 1px solid #8aa192;
}
h1,
h2 {
  margin-top: 0;
}
`,
    ),
  },
  {
    id: "program",
    ad: "Halk merkezinin kurs programı",
    duzey: "Başlangıç",
    senaryo:
      "Halk merkezinin görevlisi: “Programı duvara asıyoruz, sayfada da aynı tablo olsun. Dikiş kursu iki saat sürüyor, bunu iki kez yazmayalım. Telefondan bakanlar da bütün günleri görebilsin.”",
    dersler: [
      "web.w01-listeler-ve-tablolar",
      "web.w11-birlesik-hucreler",
      "web.w22-tasma",
    ],
    baslangic: k(
      `
<h1>Haftalık program</h1>
<table>
  <tr>
    <td>Saat</td>
    <td>Pazartesi</td>
    <td>Çarşamba</td>
    <td>Cumartesi</td>
  </tr>
  <tr>
    <td>10.00</td>
    <td>Dikiş</td>
    <td>Bilgisayar</td>
    <td>Satranç</td>
  </tr>
  <tr>
    <td>11.00</td>
    <td>Dikiş</td>
    <td>Resim</td>
    <td>Halk oyunları</td>
  </tr>
</table>
`,
      `
table {
  min-width: 560px;
}
`,
    ),
    gorevler: [
      {
        metin: "Tabloya ne anlattığını söyleyen bir başlık ekle.",
        ipucu: "caption, table öğesinin ilk çocuğu olur.",
        sart: (d) =>
          !!d.belge.querySelector("table > caption")?.textContent?.trim(),
      },
      {
        metin:
          "Saat ve gün adları sütun başlığı olsun; başlık satırı thead içinde dursun.",
        ipucu: '<th scope="col">Pazartesi</th>.',
        sart: (d) => d.say('thead th[scope="col"]') === 4,
      },
      {
        metin: "10.00 ve 11.00 satır başlığı olsun.",
        ipucu: '<th scope="row">10.00</th>.',
        sart: (d) => metinleri(d, 'th[scope="row"]').join() === "10.00,11.00",
      },
      {
        metin:
          "Dikiş kursu bir kez yazılsın ve iki saatin satırını birden kaplasın.",
        ipucu:
          'İlk hücreye rowspan="2" ver; alttaki satırdan Dikiş hücresini sil.',
        sart: (d) =>
          metinleri(d, "td").filter((x) => x === "Dikiş").length === 1 &&
          d.say('td[rowspan="2"]') === 1 &&
          d.say("td") === 5,
      },
      {
        metin: "Hücreler çizgiyle ayrılsın; çizgiler çift görünmesin.",
        ipucu: "Hücrelere border, tabloya border-collapse: collapse ver.",
        sart: (d) =>
          d.stil("table", "border-collapse") === "collapse" &&
          px(d.stil("td", "border-bottom-width")) > 0,
      },
      {
        metin:
          "320 piksel genişlikte sayfanın kendisi yana kaymasın; tablo kendi alanında kaydırılsın.",
        ipucu:
          "Tabloyu bir div içine al ve ona overflow-x: auto ver. Tablonun en az genişliğini silme.",
        genislik: 320,
        sart: (d) => {
          const t = d.belge.querySelector("table") as HTMLElement;
          const w = d.belge.defaultView as Window;
          for (let e: HTMLElement | null = t; e; e = e.parentElement)
            if (
              /auto|scroll/.test(w.getComputedStyle(e).overflowX) &&
              e.scrollWidth > e.clientWidth
            )
              return tasmaz(d, 320) && t.getBoundingClientRect().width >= 500;
          return false;
        },
      },
    ],
    cozum: k(
      `
<h1>Haftalık program</h1>
<div class="kaydir" role="region" aria-label="Haftalık program tablosu" tabindex="0">
  <table>
    <caption>Kurslar ve başlama saatleri</caption>
    <thead>
      <tr>
        <th scope="col">Saat</th>
        <th scope="col">Pazartesi</th>
        <th scope="col">Çarşamba</th>
        <th scope="col">Cumartesi</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">10.00</th>
        <td rowspan="2">Dikiş</td>
        <td>Bilgisayar</td>
        <td>Satranç</td>
      </tr>
      <tr>
        <th scope="row">11.00</th>
        <td>Resim</td>
        <td>Halk oyunları</td>
      </tr>
    </tbody>
  </table>
</div>
`,
      `
body {
  font-family: system-ui, sans-serif;
}
.kaydir {
  overflow-x: auto;
}
table {
  min-width: 560px;
  border-collapse: collapse;
}
caption {
  padding: 8px;
  text-align: left;
}
th,
td {
  padding: 8px 12px;
  border: 1px solid #6f8577;
  text-align: left;
}
thead th {
  background-color: #dfeee2;
}
`,
    ),
  },
  {
    id: "yazi",
    ad: "Yerel gazetenin yazı sayfası",
    duzey: "Orta",
    senaryo:
      "Yerel gazetenin editörü: “Uzun yazılarımız geniş ekranda uçtan uca yayılıyor, okur satırı kaybediyor. İçindekiler yanda dursun ve okurken gözden kaybolmasın. Telefonda ise yazının üstünde olsun.”",
    dersler: [
      "web.w24-mobil-oncelikli",
      "web.w05-konumlandirma",
      "web.w21-metin-bicimi",
    ],
    baslangic: k(
      `
<div class="sayfa">
  <nav aria-label="İçindekiler">
    <h2>İçindekiler</h2>
    <ul>
      <li><a href="#tarih">Tarihi</a></li>
      <li><a href="#bugun">Bugünü</a></li>
    </ul>
  </nav>
  <article>
    <h1>Eski değirmen yeniden açılıyor</h1>
    <h2>Tarihi</h2>
    <p>Değirmen 1890'da kuruldu ve yetmiş yıl boyunca çevredeki on iki köyün ununu öğüttü. Su yatağı değişince çarklar durdu; yapı bir süre depo olarak kullanıldı, sonra boş kaldı.</p>
    <blockquote>Çocukken sesini uykumuzda duyardık.</blockquote>
    <h2>Bugünü</h2>
    <p>Taş duvarları onarıldı, çarkları yeniden dönüyor. Girişteki odada köylerden toplanan eski ölçekler sergileniyor. Hafta sonları öğrenciler için kısa bir öğütme gösterisi yapılıyor.</p>
  </article>
</div>
`,
      `
.sayfa {

}
nav {

}
article {
  font-size: 14px;
  line-height: 1.1;
}
`,
    ),
    gorevler: [
      {
        metin: "İçindekiler bağlantıları, yazıdaki ilgili başlığa götürsün.",
        ipucu: 'Bağlantı href="#tarih" ise başlıkta id="tarih" olmalı.',
        sart: (d) =>
          /Tarihi/.test(d.metin("h2#tarih")) &&
          /Bugünü/.test(d.metin("h2#bugun")),
      },
      {
        metin:
          "Yazı en az 16 piksel, satır yüksekliği yazı boyunun en az 1,5 katı olsun.",
        ipucu: "font-size: 1rem ve birimsiz line-height: 1.6.",
        sart: (d) =>
          px(d.stil("article p", "font-size")) >= 16 &&
          px(d.stil("article p", "line-height")) >=
            1.5 * px(d.stil("article p", "font-size")) - 0.01,
      },
      {
        metin: "1200 piksel genişlikte paragraf 700 pikseli geçmesin.",
        ipucu: "max-width: 65ch, satırı yaklaşık 65 rakam genişliğinde tutar.",
        genislik: 1200,
        sart: (d) =>
          d.kutu("article p").g <= 700 && d.kutu("article p").g > 300,
      },
      {
        metin: "1200 piksel genişlikte içindekiler yazının yanında dursun.",
        ipucu:
          ".sayfa için grid kur; sütunları @media (min-width: 800px) içinde ver.",
        genislik: 1200,
        sart: (d) => {
          const [n, a] = [d.kutu("nav"), d.kutu("article")];
          return (
            Math.abs(n.y - a.y) < 40 && (n.x + n.g <= a.x || a.x + a.g <= n.x)
          );
        },
      },
      {
        metin:
          "Geniş ekranda sayfa kaydırılınca içindekiler ekranın üstünde yapışık kalsın.",
        ipucu:
          "position: sticky ve top gerekir. Grid öğesi satır boyunca uzar; align-self: start ile kendi boyunda kalsın.",
        genislik: 1200,
        sart: (d) =>
          d.stil("nav", "position") === "sticky" &&
          d.stil("nav", "top") !== "auto" &&
          d.kutu("nav").h < d.kutu("article").h - 20,
      },
      {
        metin: "375 piksel genişlikte içindekiler yazının üstünde kalsın.",
        koru: true,
        ipucu: "Yan yana düzeni yalnız geniş ekranda uygula.",
        genislik: 375,
        sart: (d) =>
          d.kutu("nav").y + d.kutu("nav").h <= d.kutu("article").y + 1 &&
          tasmaz(d, 375),
      },
      {
        metin: "Alıntı, sol kenarındaki bir çizgiyle yazıdan ayrılsın.",
        ipucu: "blockquote için border-left ve padding-left kullan.",
        sart: (d) =>
          px(d.stil("blockquote", "border-left-width")) >= 2 &&
          px(d.stil("blockquote", "padding-left")) >= 8,
      },
    ],
    cozum: k(
      `
<div class="sayfa">
  <nav aria-label="İçindekiler">
    <h2>İçindekiler</h2>
    <ul>
      <li><a href="#tarih">Tarihi</a></li>
      <li><a href="#bugun">Bugünü</a></li>
    </ul>
  </nav>
  <article>
    <h1>Eski değirmen yeniden açılıyor</h1>
    <h2 id="tarih">Tarihi</h2>
    <p>Değirmen 1890'da kuruldu ve yetmiş yıl boyunca çevredeki on iki köyün ununu öğüttü. Su yatağı değişince çarklar durdu; yapı bir süre depo olarak kullanıldı, sonra boş kaldı.</p>
    <blockquote>Çocukken sesini uykumuzda duyardık.</blockquote>
    <h2 id="bugun">Bugünü</h2>
    <p>Taş duvarları onarıldı, çarkları yeniden dönüyor. Girişteki odada köylerden toplanan eski ölçekler sergileniyor. Hafta sonları öğrenciler için kısa bir öğütme gösterisi yapılıyor.</p>
  </article>
</div>
`,
      `
body {
  margin: 0;
  padding: 16px;
  font-family: Georgia, serif;
}
article {
  max-width: 65ch;
  font-size: 1.0625rem;
  line-height: 1.6;
}
blockquote {
  margin: 24px 0;
  padding-left: 16px;
  border-left: 4px solid #2f6f45;
}
@media (min-width: 800px) {
  .sayfa {
    display: grid;
    grid-template-columns: 220px minmax(0, 1fr);
    gap: 32px;
  }
  nav {
    position: sticky;
    top: 16px;
    align-self: start;
  }
}
`,
    ),
  },
  {
    id: "gezinme",
    ad: "Belediyenin üst menüsü",
    duzey: "Orta",
    senaryo:
      "Belediyeye gelen şikâyet: “Telefonda menü bağlantıları birbirine çok yakın, yanlışına basıyorum. Klavyeyle gezerken nerede olduğumu göremiyorum. Hangi sayfada olduğum da belli değil.” Menüyü bu üç soruna göre düzelt.",
    dersler: [
      "web.w23-flex-hizalama",
      "web.w20-durum-siniflari",
      "web.w14-erisilebilir-html",
    ],
    baslangic: k(
      `
<header>
  <strong>Çamlı Belediyesi</strong>
  <a href="#ana">Ana sayfa</a>
  <a href="#hizmet">Hizmetler</a>
  <a href="#duyuru">Duyurular</a>
  <a href="#iletisim">İletişim</a>
</header>
<main id="ana">
  <h1>Hoş geldiniz</h1>
</main>
`,
      `
a {
  color: #2b6b3f;
  outline: none;
}
`,
    ),
    gorevler: [
      {
        metin: "Dört bağlantı, adı olan bir nav içinde liste olarak dursun.",
        ipucu: '<nav aria-label="Ana menü"><ul><li><a ...>.',
        sart: (d) =>
          d.say("nav ul > li > a") === 4 &&
          !!d.belge.querySelector("nav")?.getAttribute("aria-label")?.trim(),
      },
      {
        metin: "Açık olan “Ana sayfa” bağlantısını ekran okuyucuya da bildir.",
        ipucu:
          'aria-current="page" yalnız bulunulan sayfanın bağlantısına yazılır.',
        sart: (d) =>
          metinleri(d, 'a[aria-current="page"]').join() === "Ana sayfa",
      },
      {
        metin:
          "Açık sayfanın bağlantısı yalnız renkle değil, kalınlık ya da çizgiyle de ayrılsın.",
        ipucu:
          'nav a[aria-current="page"] için font-weight: 700 ya da border-bottom ver.',
        sart: (d) => {
          const a = 'a[aria-current="page"]';
          const b = "nav a:not([aria-current])";
          return [
            "font-weight",
            "border-bottom-width",
            "text-decoration-line",
          ].some((o) => d.stil(a, o) !== d.stil(b, o));
        },
      },
      {
        metin:
          "375 piksel genişlikte her bağlantı en az 44 piksel yüksek olsun.",
        ipucu:
          "a satır içidir; yükseklik için display: block ya da flex ver, sonra padding ekle.",
        genislik: 375,
        sart: (d) =>
          d.say("nav a") === 4 && d.kutular("nav a").every((x) => x.h >= 44),
      },
      {
        metin:
          "900 piksel genişlikte dört bağlantı tek satırda yan yana dursun.",
        ipucu: "ul için display: flex; list-style: none ve padding: 0.",
        genislik: 900,
        sart: (d) => {
          const l = d.kutular("nav a");
          return (
            l.length === 4 &&
            l.every((x) => Math.abs(x.y - (l[0]?.y ?? 0)) < 2) &&
            d.stil("nav ul", "list-style-type") === "none"
          );
        },
      },
      {
        metin:
          "Klavye odağı görünür olsun: odak çizgisini kapatan bildirimi kaldır.",
        ipucu:
          "outline: none satırını sil. Kendi çizgini a:focus-visible ile verebilirsin.",
        sart: (d) => {
          const a = d.belge.querySelector("a") as HTMLElement;
          const w = d.belge.defaultView as Window;
          const kapali = (s: CSSStyleRule) =>
            /^(none|0(px)?)$/.test(
              s.style.outlineStyle || s.style.outlineWidth,
            );
          const kurallar = (l: CSSRuleList): CSSStyleRule[] =>
            [...l].flatMap((r) =>
              "selectorText" in r
                ? [r as CSSStyleRule]
                : "cssRules" in r
                  ? kurallar((r as CSSGroupingRule).cssRules)
                  : [],
            );
          const hepsi = [
            ...d.belge.styleSheets,
            ...d.belge.adoptedStyleSheets,
          ].flatMap((s) => kurallar(s.cssRules));
          const odak = hepsi.some(
            (r) =>
              /:focus/.test(r.selectorText) && r.style.outline && !kapali(r),
          );
          const kapatan = hepsi.some(
            (r) =>
              kapali(r) &&
              a.matches(r.selectorText.replace(/:focus[\w-]*/g, "") || "*"),
          );
          return !!w && (odak || !kapatan);
        },
      },
      {
        metin: "320 piksel genişlikte sayfa yana kaymasın.",
        koru: true,
        ipucu: "Dar ekranda flex-wrap: wrap kullan ya da menüyü alt alta diz.",
        genislik: 320,
        sart: (d) => tasmaz(d, 320),
      },
    ],
    cozum: k(
      `
<header>
  <strong>Çamlı Belediyesi</strong>
  <nav aria-label="Ana menü">
    <ul>
      <li><a href="#ana" aria-current="page">Ana sayfa</a></li>
      <li><a href="#hizmet">Hizmetler</a></li>
      <li><a href="#duyuru">Duyurular</a></li>
      <li><a href="#iletisim">İletişim</a></li>
    </ul>
  </nav>
</header>
<main id="ana">
  <h1>Hoş geldiniz</h1>
</main>
`,
      `
body {
  margin: 0;
  font-family: system-ui, sans-serif;
}
header,
main {
  padding: 12px 16px;
}
nav ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
nav a {
  display: block;
  padding: 12px;
  border-bottom: 3px solid transparent;
  color: #1f5a33;
  line-height: 20px;
}
nav a[aria-current="page"] {
  border-color: currentColor;
  font-weight: 700;
}
nav a:focus-visible {
  outline: 3px solid #1f5a33;
  outline-offset: -3px;
}
@media (min-width: 700px) {
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  nav ul {
    display: flex;
    gap: 8px;
  }
}
`,
    ),
  },
];
