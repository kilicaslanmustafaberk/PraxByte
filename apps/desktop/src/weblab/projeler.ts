/**
 * Web projeleri (0.9.5). Görevler önizlemedeki gerçek sayfada denetlenir (sina.ts): ölçü, renk ve metinler
 * tarayıcının hesapladığı değerlerdir. Başlangıç dosyalarının görevleri sağlamadığı, örnek çözümün hepsini
 * sağladığı tools/egitim/web-dogrula.mjs ile sınanır.
 */
import {
  etiketliMi,
  k,
  okunur,
  sutunSayisi,
  type WebProjesi,
} from "./projeKurucu.ts";
import { PROJELER_2 } from "./projeler-2.ts";
import { PROJELER_3 } from "./projeler-3.ts";
import { PROJELER_4 } from "./projeler-4.ts";
import { PROJELER_5 } from "./projeler-5.ts";

const HEPSI: WebProjesi[] = [
  {
    id: "tanitim",
    ad: "Mahalle kitaplığının sayfası",
    duzey: "Başlangıç",
    senaryo:
      "Mahalle kitaplığının gönüllüleri tek sayfalık bir tanıtım istiyor. Metin hazır ama hepsi düz yazı. Sayfayı anlamlı öğelerle kur, okunur bir görünüm ver.",
    dersler: [
      "web.w00-basliklar-ve-metin",
      "web.w01-anlamli-yapi",
      "web.w04-kutu-modeli",
    ],
    baslangic: k(
      `
<!doctype html>
<html lang="tr">
  <head>
    <title>Çınar Kitaplığı</title>
  </head>
  <body>
    <div>Çınar Kitaplığı</div>
    <div>Her yaştan okura açık, gönüllülerle yürüyen bir mahalle kitaplığı.</div>
    <div>Çalışma saatleri</div>
    <div>Salı 10.00-18.00</div>
    <div>Perşembe 10.00-18.00</div>
    <div>Cumartesi 11.00-16.00</div>
  </body>
</html>
`,
      "body {\n\n}\n",
    ),
    gorevler: [
      {
        metin: "Kitaplığın adını sayfanın tek ana başlığı yap.",
        ipucu: "Ana başlık h1 öğesidir. div etiketlerinin ikisini de değiştir.",
        sart: (d) => d.say("h1") === 1 && /Çınar Kitaplığı/.test(d.metin("h1")),
      },
      {
        metin: "“Çalışma saatleri” yazısını ikinci düzey başlık yap.",
        ipucu: "h1'in altındaki bölüm başlığı h2'dir.",
        sart: (d) => /Çalışma saatleri/.test(d.metin("h2")),
      },
      {
        metin: "Üç günü bir liste hâline getir.",
        ipucu: "Liste ul ile başlar, her madde bir li öğesidir.",
        sart: (d) => d.say("ul > li, ol > li") === 3,
      },
      {
        metin: "Başlık dışındaki bütün içeriği main öğesinin içine al.",
        ipucu:
          "main, sayfanın asıl içeriğini sarar. Açıklama, başlık ve liste onun içinde olsun.",
        sart: (d) =>
          d.say("main") === 1 &&
          d.say("main h2") === 1 &&
          d.say("main li") === 3,
      },
      {
        metin: "Kitaplığı anlatan bir resim ekle ve alt metnini yaz.",
        ipucu:
          'kitap.svg hazır resimlerden biridir: src="kitap.svg". alt niteliğini unutma.',
        sart: (d) => {
          const r = d.belge.querySelector("img");
          return (
            !!r?.getAttribute("src") &&
            (r.getAttribute("alt") ?? "").trim().length > 3
          );
        },
      },
      {
        metin:
          "Geniş ekranda metin satırları 700 pikselden uzun olmasın ve içerik ortada dursun.",
        ipucu:
          "main için max-width ver; yatay ortalamak için margin: 0 auto kullan.",
        genislik: 1200,
        sart: (d) => {
          const m = d.kutu("main");
          return m.g <= 700 && Math.abs(m.x - (1200 - m.g) / 2) < 12;
        },
      },
    ],
    cozum: k(
      `
<!doctype html>
<html lang="tr">
  <head>
    <title>Çınar Kitaplığı</title>
  </head>
  <body>
    <header>
      <h1>Çınar Kitaplığı</h1>
    </header>
    <main>
      <p>Her yaştan okura açık, gönüllülerle yürüyen bir mahalle kitaplığı.</p>
      <img src="kitap.svg" alt="Kırmızı kapaklı bir kitap" width="150">
      <h2>Çalışma saatleri</h2>
      <ul>
        <li>Salı 10.00-18.00</li>
        <li>Perşembe 10.00-18.00</li>
        <li>Cumartesi 11.00-16.00</li>
      </ul>
    </main>
  </body>
</html>
`,
      `
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: #22301f;
}
header,
main {
  max-width: 640px;
  margin: 0 auto;
  padding: 16px;
}
`,
    ),
  },
  {
    id: "urunler",
    ad: "Telefonda da çalışan ürün listesi",
    duzey: "Orta",
    senaryo:
      "Küçük bir kırtasiye, ürünlerini telefonda alt alta, bilgisayarda üçer üçer görmek istiyor. HTML hazır; düzeni CSS ile sen kuracaksın.",
    dersler: ["web.w05-grid", "web.w06-duyarli-tasarim"],
    baslangic: k(
      `
<main>
  <h1>Ürünler</h1>
  <ul class="urunler">
    <li class="kart"><h2>Defter</h2><p>Çizgili, 80 yaprak</p><p class="fiyat">45 TL</p></li>
    <li class="kart"><h2>Kalem</h2><p>Mavi, 0,7 mm</p><p class="fiyat">15 TL</p></li>
    <li class="kart"><h2>Çanta</h2><p>Su geçirmez kumaş</p><p class="fiyat">420 TL</p></li>
    <li class="kart"><h2>Boya</h2><p>12 renk</p><p class="fiyat">130 TL</p></li>
    <li class="kart"><h2>Cetvel</h2><p>30 cm</p><p class="fiyat">20 TL</p></li>
    <li class="kart"><h2>Silgi</h2><p>Toz bırakmaz</p><p class="fiyat">10 TL</p></li>
  </ul>
</main>
`,
      `
.urunler {
  padding: 0;
  list-style: none;
}
.kart {

}
`,
    ),
    gorevler: [
      {
        metin:
          "Kartların içeriği kenara yapışmasın: her yanda en az 12 piksel iç boşluk olsun.",
        ipucu: "İç boşluk padding özelliğidir.",
        sart: (d) =>
          ["top", "right", "bottom", "left"].every(
            (y) => Number.parseFloat(d.stil(".kart", `padding-${y}`)) >= 12,
          ),
      },
      {
        metin: "Her kartın çevresinde görünen bir kenarlık olsun.",
        ipucu: "border: kalınlık çizgi-türü renk; biçiminde yazılır.",
        // Ekran ölçeği %125 ya da üstündeyken 1 piksellik çizgi kesirli hesaplanır.
        sart: (d) =>
          Number.parseFloat(d.stil(".kart", "border-top-width")) > 0 &&
          Number.parseFloat(d.stil(".kart", "border-left-width")) > 0,
      },
      {
        metin: "1000 piksel genişlikte kartlar üçer üçer yan yana dursun.",
        ipucu:
          "display: grid ile grid-template-columns: repeat(3, 1fr) üç eşit sütun kurar.",
        genislik: 1000,
        sart: (d) => sutunSayisi(d, ".kart") === 3,
      },
      {
        metin: "Kartlar arasında en az 12 piksel boşluk olsun.",
        ipucu: "Grid öğelerinin arası gap ile açılır.",
        genislik: 1000,
        sart: (d) => {
          const [a, b] = d.kutular(".kart");
          return !!a && !!b && b.x - (a.x + a.g) >= 12;
        },
      },
      {
        metin:
          "375 piksel genişlikte kartlar alt alta kalsın; yatay kaydırma çıkmasın.",
        koru: true,
        ipucu:
          "Üç sütunu yalnız geniş ekranda uygula: @media (min-width: 700px) { … }.",
        genislik: 375,
        sart: (d) =>
          sutunSayisi(d, ".kart") === 1 &&
          d.belge.documentElement.scrollWidth <= 375,
      },
      {
        metin:
          "Fiyat kalın yazılsın ve zeminiyle rahat okunacak bir renkte olsun.",
        ipucu:
          "font-weight: 700. Rengi koyu seç; açık gri beyaz üstünde okunmaz.",
        sart: (d) =>
          Number(d.stil(".fiyat", "font-weight")) >= 600 && okunur(d, ".fiyat"),
      },
    ],
    cozum: k(
      `
<main>
  <h1>Ürünler</h1>
  <ul class="urunler">
    <li class="kart"><h2>Defter</h2><p>Çizgili, 80 yaprak</p><p class="fiyat">45 TL</p></li>
    <li class="kart"><h2>Kalem</h2><p>Mavi, 0,7 mm</p><p class="fiyat">15 TL</p></li>
    <li class="kart"><h2>Çanta</h2><p>Su geçirmez kumaş</p><p class="fiyat">420 TL</p></li>
    <li class="kart"><h2>Boya</h2><p>12 renk</p><p class="fiyat">130 TL</p></li>
    <li class="kart"><h2>Cetvel</h2><p>30 cm</p><p class="fiyat">20 TL</p></li>
    <li class="kart"><h2>Silgi</h2><p>Toz bırakmaz</p><p class="fiyat">10 TL</p></li>
  </ul>
</main>
`,
      `
body {
  font-family: system-ui, sans-serif;
}
.urunler {
  display: grid;
  gap: 16px;
  padding: 0;
  list-style: none;
}
.kart {
  padding: 16px;
  border: 1px solid #b9c0b9;
  border-radius: 8px;
}
.kart h2 {
  margin: 0;
  font-size: 1.2rem;
}
.fiyat {
  font-weight: 700;
  color: #17531b;
}
@media (min-width: 700px) {
  .urunler {
    grid-template-columns: repeat(3, 1fr);
  }
}
`,
    ),
  },
  {
    id: "form",
    ad: "Etkinlik kayıt formu",
    duzey: "Orta",
    senaryo:
      "Bir yazılım atölyesi kayıt formu istiyor. Form klavyeyle ve ekran okuyucuyla kullanılabilmeli, eksik bilgide anlaşılır bir ileti vermeli.",
    dersler: [
      "web.w02-formlar",
      "web.w02-form-denetimi",
      "web.w07-uc-dil-birlikte",
    ],
    baslangic: k(
      `
<main>
  <h1>Atölye kaydı</h1>
  <form id="kayit" novalidate>
    Ad
    <input id="ad" name="ad">
    E-posta
    <input id="eposta" name="eposta">
    <button>Kaydol</button>
  </form>
  <p id="durum" role="status"></p>
</main>
`,
      `
input {

}
`,
      `
const form = document.querySelector('#kayit');
const durum = document.querySelector('#durum');

form.addEventListener('submit', (olay) => {
  olay.preventDefault();

});
`,
    ),
    gorevler: [
      {
        metin:
          "Ad ve e-posta alanlarının her birine bağlı bir etiket (label) yaz.",
        ipucu:
          '<label for="ad">Ad</label>: for değeri alanın id değeriyle aynıdır.',
        sart: (d) => d.say("input") >= 2 && etiketliMi(d, "input"),
      },
      {
        metin: "E-posta alanının türünü e-posta yap.",
        ipucu: 'type="email" telefonda @ işareti olan klavyeyi de açar.',
        sart: (d) =>
          (d.belge.querySelector("#eposta") as HTMLInputElement | null)
            ?.type === "email",
      },
      {
        metin:
          "Alanlar 375 piksel genişlikte alt alta dursun ve en az 40 piksel yüksek olsun.",
        ipucu: "input için display: block ve min-height: 40px dene.",
        genislik: 375,
        sart: (d) => {
          const [a, b] = d.kutular("input");
          return !!a && !!b && a.h >= 40 && b.h >= 40 && b.y >= a.y + a.h;
        },
      },
      {
        metin:
          "Ad boşken gönderilirse durum satırında “Adını yaz.” iletisi görünsün.",
        ipucu:
          "form.ad.value.trim() boşsa durum.textContent değerini ver ve return ile çık.",
        olaylar: ["yaz #eposta=ada@ornek.com", "tikla button"],
        sart: (d) => d.metin("#durum") === "Adını yaz.",
      },
      {
        metin:
          "E-postada @ yoksa “E-posta adresini denetle.” iletisi görünsün.",
        ipucu: "form.eposta.value.includes('@') koşulunu kullan.",
        olaylar: ["yaz #ad=Ada", "yaz #eposta=ada", "tikla button"],
        sart: (d) => d.metin("#durum") === "E-posta adresini denetle.",
      },
      {
        metin:
          "Bilgiler tamamsa “Teşekkürler, Ada.” gibi, yazılan adla bir ileti görünsün.",
        ipucu: "Şablon metni kullan: `Teşekkürler, ${ad}.`",
        olaylar: [
          "yaz #ad=Deniz",
          "yaz #eposta=deniz@ornek.com",
          "tikla button",
        ],
        sart: (d) => d.metin("#durum") === "Teşekkürler, Deniz.",
      },
    ],
    cozum: k(
      `
<main>
  <h1>Atölye kaydı</h1>
  <form id="kayit" novalidate>
    <label for="ad">Ad</label>
    <input id="ad" name="ad" autocomplete="name">
    <label for="eposta">E-posta</label>
    <input id="eposta" name="eposta" type="email" autocomplete="email">
    <button>Kaydol</button>
  </form>
  <p id="durum" role="status"></p>
</main>
`,
      `
main {
  max-width: 420px;
  margin: 0 auto;
  font-family: system-ui, sans-serif;
}
label {
  display: block;
  margin-top: 12px;
}
input {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 44px;
  padding: 8px;
  font: inherit;
}
button {
  min-height: 44px;
  margin-top: 16px;
  padding: 8px 20px;
  font: inherit;
}
`,
      `
const form = document.querySelector('#kayit');
const durum = document.querySelector('#durum');

form.addEventListener('submit', (olay) => {
  olay.preventDefault();
  const ad = form.querySelector('#ad').value.trim();
  const eposta = form.querySelector('#eposta').value.trim();
  if (!ad) {
    durum.textContent = 'Adını yaz.';
    return;
  }
  if (!eposta.includes('@')) {
    durum.textContent = 'E-posta adresini denetle.';
    return;
  }
  durum.textContent = \`Teşekkürler, \${ad}.\`;
});
`,
    ),
  },
  {
    id: "pano",
    ad: "Görev panosu",
    duzey: "İleri",
    senaryo:
      "Dört kişilik bir ekip işlerini üç sütunda izlemek istiyor: yapılacak, sürüyor, bitti. Panoda yeni iş eklenebilmeli, iş bir sonraki sütuna geçebilmeli ve telefonda sütunlar alt alta gelmeli.",
    dersler: [
      "web.w05-grid",
      "web.w06-duyarli-tasarim",
      "web.w07-uc-dil-birlikte",
    ],
    baslangic: k(
      `
<h1>Görev panosu</h1>
<form id="ekle">
  <label for="is">Yeni iş</label>
  <input id="is">
  <button>Ekle</button>
</form>
<div id="pano">
  <section><h2>Yapılacak</h2><ul id="yapilacak"></ul></section>
  <section><h2>Sürüyor</h2><ul id="suruyor"></ul></section>
  <section><h2>Bitti</h2><ul id="bitti"></ul></section>
</div>
`,
      `
#pano {

}
`,
      `
const sutunlar = ['yapilacak', 'suruyor', 'bitti'];

document.querySelector('#ekle').addEventListener('submit', (olay) => {
  olay.preventDefault();

});
`,
    ),
    gorevler: [
      {
        metin:
          "1000 piksel genişlikte üç sütun yan yana ve eşit genişlikte olsun.",
        ipucu: "#pano için grid ve üç tane 1fr sütun.",
        genislik: 1000,
        sart: (d) => {
          const l = d.kutular("#pano > section");
          return (
            sutunSayisi(d, "#pano > section") === 3 &&
            l.every((x) => Math.abs(x.g - (l[0]?.g ?? 0)) < 2)
          );
        },
      },
      {
        metin: "375 piksel genişlikte sütunlar alt alta kalsın.",
        koru: true,
        ipucu: "Üç sütunu @media (min-width: …) içinde ver.",
        genislik: 375,
        sart: (d) => sutunSayisi(d, "#pano > section") === 1,
      },
      {
        metin: "Yeni iş yazılıp eklenince “Yapılacak” listesinde görünsün.",
        ipucu:
          "li oluştur, textContent ile metni ver, #yapilacak listesine append ile ekle.",
        olaylar: ["yaz #is=Afiş hazırla", "tikla #ekle button"],
        sart: (d) =>
          d.say("#yapilacak li") === 1 &&
          /Afiş hazırla/.test(d.metin("#yapilacak li")),
      },
      {
        metin: "Ekledikten sonra giriş alanı boşalsın; boş iş eklenmesin.",
        ipucu:
          "Değeri trim ile kırp; boşsa return. Eklemeden sonra value = ''.",
        olaylar: [
          "yaz #is=Afiş hazırla",
          "tikla #ekle button",
          "tikla #ekle button",
        ],
        sart: (d) =>
          d.say("#yapilacak li") === 1 &&
          (d.belge.querySelector("#is") as HTMLInputElement).value === "",
      },
      {
        metin:
          "Her işte bir “İlerlet” düğmesi olsun; basınca iş bir sonraki sütuna geçsin.",
        ipucu:
          "Düğmenin bulunduğu ul öğesinin id değerini sutunlar dizisinde ara, bir sonrakine append et. append, var olan öğeyi taşır.",
        olaylar: [
          "yaz #is=Afiş hazırla",
          "tikla #ekle button",
          "tikla #yapilacak li button",
        ],
        sart: (d) => d.say("#yapilacak li") === 0 && d.say("#suruyor li") === 1,
      },
      {
        metin: "Biten işte “İlerlet” düğmesi kalmasın.",
        ipucu: "İş son sütuna geçince düğmeyi remove ile kaldır.",
        olaylar: [
          "yaz #is=Afiş hazırla",
          "tikla #ekle button",
          "tikla #yapilacak li button",
          "tikla #suruyor li button",
        ],
        sart: (d) => d.say("#bitti li") === 1 && d.say("#bitti button") === 0,
      },
    ],
    cozum: k(
      `
<h1>Görev panosu</h1>
<form id="ekle">
  <label for="is">Yeni iş</label>
  <input id="is">
  <button>Ekle</button>
</form>
<div id="pano">
  <section><h2>Yapılacak</h2><ul id="yapilacak"></ul></section>
  <section><h2>Sürüyor</h2><ul id="suruyor"></ul></section>
  <section><h2>Bitti</h2><ul id="bitti"></ul></section>
</div>
`,
      `
body {
  font-family: system-ui, sans-serif;
}
#pano {
  display: grid;
  gap: 16px;
  margin-top: 16px;
}
#pano section {
  padding: 12px;
  border-radius: 8px;
  background: #eef1ee;
}
#pano ul {
  padding: 0;
  list-style: none;
}
#pano li {
  margin-bottom: 8px;
  padding: 8px;
  border-radius: 6px;
  background: #fff;
}
@media (min-width: 700px) {
  #pano {
    grid-template-columns: repeat(3, 1fr);
  }
}
`,
      `
const sutunlar = ['yapilacak', 'suruyor', 'bitti'];
const alan = document.querySelector('#is');

function isOlustur(metin) {
  const li = document.createElement('li');
  li.textContent = metin + ' ';
  const dugme = document.createElement('button');
  dugme.textContent = 'İlerlet';
  dugme.addEventListener('click', () => {
    const sira = sutunlar.indexOf(li.parentElement.id);
    document.querySelector('#' + sutunlar[sira + 1]).append(li);
    if (sira + 1 === sutunlar.length - 1) dugme.remove();
  });
  li.append(dugme);
  return li;
}

document.querySelector('#ekle').addEventListener('submit', (olay) => {
  olay.preventDefault();
  const metin = alan.value.trim();
  if (!metin) return;
  document.querySelector('#yapilacak').append(isOlustur(metin));
  alan.value = '';
});
`,
    ),
  },
  ...PROJELER_2,
  ...PROJELER_3,
  ...PROJELER_4,
  ...PROJELER_5,
];

const DUZEY = ["Başlangıç", "Orta", "İleri"];
/** Kolaydan zora; aynı düzeydekiler yazıldıkları sırada kalır. */
export const PROJELER = [...HEPSI].sort(
  (a, b) => DUZEY.indexOf(a.duzey) - DUZEY.indexOf(b.duzey),
);
