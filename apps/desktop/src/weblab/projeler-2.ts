/** Web projeleri, ikinci bölüm (0.9.5): tablo, bozuk sayfa onarma, açılır sorular ve hesap bölme. */
import {
  etiketliMi,
  k,
  okunur,
  sutunSayisi,
  type WebProjesi,
} from "./projeKurucu.ts";

export const PROJELER_2: WebProjesi[] = [
  {
    id: "menu",
    ad: "Kafenin fiyat tablosu",
    duzey: "Başlangıç",
    senaryo:
      "Bir kafe, içeceklerin küçük ve büyük boy fiyatlarını sayfasına koymuş. Hepsi satır satır yazıldığı için hangi fiyatın hangi boya ait olduğu karışıyor. Bilgiyi gerçek bir tabloya çevir ve sayıları okunur biçimde hizala.",
    dersler: ["web.w01-listeler-ve-tablolar", "web.w03-css-kurali"],
    baslangic: k(
      `
<h1>İçecekler</h1>
<p>İçecek, küçük, büyük</p>
<p>Çay, 25 TL, 40 TL</p>
<p>Filtre kahve, 70 TL, 90 TL</p>
<p>Limonata, 65 TL, 85 TL</p>
`,
      `
table {

}
`,
    ),
    gorevler: [
      {
        metin:
          "Üç içeceği bir tabloya koy: her içecek tbody içinde bir satır olsun.",
        ipucu:
          "table içinde thead ve tbody kullan. Satır tr, hücre td öğesidir.",
        sart: (d) =>
          d.say("table") === 1 &&
          d.say("table tbody tr") === 3 &&
          d.say("table tbody td") >= 6,
      },
      {
        metin: "Sütun başlıklarını thead içinde th öğeleriyle yaz.",
        ipucu: 'Başlık hücresi: <th scope="col">Küçük</th>.',
        sart: (d) => d.say("table thead th[scope=col]") === 3,
      },
      {
        metin: "Tablonun adını caption ile ver.",
        ipucu: "caption, table öğesinin ilk çocuğudur.",
        sart: (d) => d.metin("table > caption").length >= 3,
      },
      {
        metin: "Her satırda içeceğin adı da satır başlığı olsun.",
        ipucu: 'Satırın ilk hücresini td yerine <th scope="row"> yap.',
        sart: (d) => d.say("table tbody th[scope=row]") === 3,
      },
      {
        metin: "Fiyatları sağa hizala; içecek adları solda kalsın.",
        ipucu:
          "text-align: right kuralını yalnız td için yaz. th kendiliğinden ortalanır; onu left yap.",
        sart: (d) =>
          ["right", "end"].includes(d.stil("tbody td", "text-align")) &&
          ["left", "start"].includes(d.stil("tbody th", "text-align")),
      },
      {
        metin: "Hücrelerin her yanında en az 6 piksel iç boşluk olsun.",
        ipucu: "th, td { padding: … } iki öğeye birden uygulanır.",
        sart: (d) =>
          ["tbody td", "thead th"].every((s) =>
            ["top", "right", "bottom", "left"].every(
              (y) => Number.parseFloat(d.stil(s, `padding-${y}`)) >= 6,
            ),
          ),
      },
    ],
    cozum: k(
      `
<h1>İçecekler</h1>
<table>
  <caption>Boylara göre fiyatlar</caption>
  <thead>
    <tr><th scope="col">İçecek</th><th scope="col">Küçük</th><th scope="col">Büyük</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Çay</th><td>25 TL</td><td>40 TL</td></tr>
    <tr><th scope="row">Filtre kahve</th><td>70 TL</td><td>90 TL</td></tr>
    <tr><th scope="row">Limonata</th><td>65 TL</td><td>85 TL</td></tr>
  </tbody>
</table>
`,
      `
body {
  font-family: system-ui, sans-serif;
}
table {
  border-collapse: collapse;
}
caption {
  margin-bottom: 8px;
  text-align: left;
}
th,
td {
  padding: 8px 14px;
  border-bottom: 1px solid #b9c4bb;
}
th {
  text-align: left;
}
td {
  text-align: right;
}
`,
    ),
  },
  {
    id: "onarim",
    ad: "Telefonda bozulan duyuru sayfası",
    duzey: "Orta",
    senaryo:
      "Belediyenin duyuru sayfası bilgisayarda düzgün görünüyor. Telefonda ise sağa sola kayıyor, yazılar güç okunuyor ve ekran okuyucu kullananlar bağlantının nereye gittiğini anlamıyor. İçeriği değiştirmeden hataları onar.",
    dersler: ["web.w04-kutu-modeli", "web.w06-duyarli-tasarim"],
    baslangic: k(
      `
<main>
  <h1>Çevre şenliği</h1>
  <img src="dag.svg" width="900">
  <p class="bilgi">Cumartesi 14.00’te Göl Parkı’nda buluşuyoruz.</p>
  <p>Atölyelerin listesi için <a href="#atolyeler">tıklayın</a>.</p>
  <h2 id="atolyeler">Atölyeler</h2>
  <ul><li>Geri dönüşüm</li><li>Fidan dikimi</li></ul>
</main>
`,
      `
body {
  margin: 0;
}
main {
  width: 960px;
  padding: 16px;
}
.bilgi {
  color: #b8c0b8;
  font-size: 11px;
}
`,
    ),
    gorevler: [
      {
        metin: "375 piksel genişlikte sayfa yana kaymasın.",
        ipucu:
          "main için sabit width yerine max-width kullan. box-sizing: border-box iç boşluğu genişliğin içinde sayar.",
        genislik: 375,
        sart: (d) => d.belge.documentElement.scrollWidth <= 376,
      },
      {
        metin: "Resim, bulunduğu alandan geniş olmasın; oranı da bozulmasın.",
        ipucu: "img { max-width: 100%; height: auto; }",
        genislik: 375,
        sart: (d) => {
          const r = d.kutu("img");
          return r.g > 100 && r.x + r.g <= 376 && r.h < r.g;
        },
      },
      {
        metin: "Resme, onu görmeyen birine yetecek bir alt metni yaz.",
        ipucu: "alt niteliği resimde ne olduğunu kısaca söyler.",
        sart: (d) =>
          (d.belge.querySelector("img")?.getAttribute("alt") ?? "").trim()
            .length > 3,
      },
      {
        metin: "Bilgi satırı en az 16 piksel olsun ve zeminden rahat ayrılsın.",
        ipucu:
          "Yazı ile zeminin karşıtlığı en az 4,5:1 olmalı. Açık gri yerine koyu bir renk seç.",
        sart: (d) =>
          Number.parseFloat(d.stil(".bilgi", "font-size")) >= 16 &&
          okunur(d, ".bilgi"),
      },
      {
        metin:
          "Bağlantının yazısı, cümleden ayrı okunduğunda da nereye gittiğini söylesin.",
        ipucu:
          "“tıklayın” yerine “Atölye listesi” gibi hedefi anlatan sözcükleri bağlantının içine al.",
        sart: (d) => /atölye/i.test(d.metin('a[href="#atolyeler"]')),
      },
      {
        metin: "Bilgisayarda içerik 960 pikselden geniş olmasın.",
        koru: true,
        ipucu: "max-width: 960px bu koşulu korur.",
        genislik: 1400,
        sart: (d) => d.kutu("main").g <= 993,
      },
    ],
    cozum: k(
      `
<main>
  <h1>Çevre şenliği</h1>
  <img src="dag.svg" width="900" alt="Karlı tepesi olan bir dağ">
  <p class="bilgi">Cumartesi 14.00’te Göl Parkı’nda buluşuyoruz.</p>
  <p>Hangi etkinlikler var? <a href="#atolyeler">Atölye listesine git</a>.</p>
  <h2 id="atolyeler">Atölyeler</h2>
  <ul><li>Geri dönüşüm</li><li>Fidan dikimi</li></ul>
</main>
`,
      `
body {
  margin: 0;
}
main {
  box-sizing: border-box;
  max-width: 960px;
  padding: 16px;
}
img {
  max-width: 100%;
  height: auto;
}
.bilgi {
  color: #22301f;
  font-size: 18px;
}
`,
    ),
  },
  {
    id: "sorular",
    ad: "Açılıp kapanan sık sorulan sorular",
    duzey: "Orta",
    senaryo:
      "Bir yüzme kursunun sayfasında on soru ve uzun yanıtları var; aranan yanıt bulunamıyor. Yanıtlar başta gizli olsun, soruya basınca açılsın. Klavye ve ekran okuyucu kullananlar da aynı kolaylıkla kullanabilsin.",
    dersler: ["web.w07-uc-dil-birlikte"],
    baslangic: k(
      `
<h1>Sık sorulanlar</h1>
<div class="soru">
  <h2>Bone zorunlu mu?</h2>
  <p>Evet, havuza bonesiz girilmez.</p>
</div>
<div class="soru">
  <h2>Kaç yaşından başlanır?</h2>
  <p>Altı yaşını dolduran herkes katılabilir.</p>
</div>
`,
      `
.soru {
  border-bottom: 1px solid #b9c4bb;
}
`,
      `
document.querySelectorAll('.soru').forEach((soru) => {

});
`,
    ),
    gorevler: [
      {
        metin: "Her sorunun başlığında bir düğme olsun.",
        ipucu:
          'Düğmeyi h2\'nin içine koy: <h2><button type="button">…</button></h2>. Böylece Tab ile ulaşılır.',
        sart: (d) => d.say(".soru h2 button") === 2,
      },
      {
        metin: "Sayfa açıldığında bütün yanıtlar gizli olsun.",
        ipucu: "p öğelerine hidden niteliğini ver.",
        sart: (d) => d.kutular(".soru p").every((x) => x.h === 0),
      },
      {
        metin: "İlk soruya basınca yalnız onun yanıtı görünsün.",
        ipucu:
          "Her .soru içinde kendi düğmesini ve p öğesini bul. yanit.hidden = !yanit.hidden durumu tersine çevirir.",
        olaylar: ["tikla .soru:first-of-type button"],
        sart: (d) => {
          const [a, b] = d.kutular(".soru p");
          return !!a && !!b && a.h > 0 && b.h === 0;
        },
      },
      {
        metin: "Aynı soruya ikinci kez basınca yanıt kapansın.",
        ipucu:
          "Yalnız açan bir kod yetmez; önceki duruma bakıp tersini yapmalısın.",
        olaylar: [
          "tikla .soru:first-of-type button",
          "tikla .soru:first-of-type button",
        ],
        sart: (d) =>
          d.say(".soru button") === 2 &&
          d.kutular(".soru p").every((x) => x.h === 0),
      },
      {
        metin:
          "Düğme, yanıtın açık olup olmadığını aria-expanded ile de söylesin.",
        ipucu:
          'HTML\'de aria-expanded="false" yaz; tıklanınca setAttribute ile yeni durumu ver.',
        olaylar: ["tikla .soru:first-of-type button"],
        sart: (d) => {
          const b = [...d.belge.querySelectorAll(".soru button")];
          return (
            b[0]?.getAttribute("aria-expanded") === "true" &&
            b[1]?.getAttribute("aria-expanded") === "false"
          );
        },
      },
    ],
    cozum: k(
      `
<h1>Sık sorulanlar</h1>
<div class="soru">
  <h2><button type="button" aria-expanded="false">Bone zorunlu mu?</button></h2>
  <p hidden>Evet, havuza bonesiz girilmez.</p>
</div>
<div class="soru">
  <h2><button type="button" aria-expanded="false">Kaç yaşından başlanır?</button></h2>
  <p hidden>Altı yaşını dolduran herkes katılabilir.</p>
</div>
`,
      `
body {
  font-family: system-ui, sans-serif;
}
.soru {
  border-bottom: 1px solid #b9c4bb;
}
.soru h2 {
  margin: 0;
}
.soru button {
  width: 100%;
  padding: 12px 0;
  border: 0;
  background: none;
  font: inherit;
  text-align: left;
}
`,
      `
document.querySelectorAll('.soru').forEach((soru) => {
  const dugme = soru.querySelector('button');
  const yanit = soru.querySelector('p');
  dugme.addEventListener('click', () => {
    yanit.hidden = !yanit.hidden;
    dugme.setAttribute('aria-expanded', String(!yanit.hidden));
  });
});
`,
    ),
  },
  {
    id: "hesap",
    ad: "Hesabı bölüşme aracı",
    duzey: "İleri",
    senaryo:
      "Arkadaşlar yemekten sonra hesabı bölüşüyor. Tutar ve kişi sayısı yazılınca kişi başı ücret hemen görünmeli. Bölme tam çıkmazsa kuruşlar yukarı yuvarlanmalı; yoksa kasaya eksik para kalır. Geçersiz girişte anlaşılır bir uyarı istiyorlar.",
    dersler: [
      "web.w02-formlar",
      "web.w06-duyarli-tasarim",
      "web.w07-uc-dil-birlikte",
    ],
    baslangic: k(
      `
<h1>Hesabı bölüş</h1>
<form id="hesap">
  <div>Tutar (TL) <input id="tutar"></div>
  <div>Kişi sayısı <input id="kisi"></div>
</form>
<p id="sonuc"></p>
`,
      `
#hesap {

}
`,
      `
const tutar = document.querySelector('#tutar');
const kisi = document.querySelector('#kisi');
const sonuc = document.querySelector('#sonuc');

`,
    ),
    gorevler: [
      {
        metin: "İki giriş alanının da kendisine bağlı bir etiketi olsun.",
        ipucu: "label öğesinin for değeri, girişin id değeriyle aynı olur.",
        sart: (d) =>
          d.say("#hesap input") === 2 && etiketliMi(d, "#hesap input"),
      },
      {
        metin: "Alanlar sayı girişi olsun; kişi sayısı en az 1 olabilsin.",
        ipucu: 'type="number" ve min="1".',
        sart: (d) =>
          d.say("#hesap input[type=number]") === 2 &&
          d.belge.querySelector("#kisi")?.getAttribute("min") === "1",
      },
      {
        metin: "800 piksel genişlikte iki alan yan yana dursun.",
        ipucu:
          "#hesap için grid kur; iki sütunu @media (min-width: 600px) içinde ver.",
        genislik: 800,
        sart: (d) => sutunSayisi(d, "#hesap input") === 2,
      },
      {
        metin: "375 piksel genişlikte alanlar alt alta kalsın.",
        koru: true,
        ipucu: "İki sütunu yalnız geniş ekranda uygula.",
        genislik: 375,
        sart: (d) => sutunSayisi(d, "#hesap input") === 1,
      },
      {
        metin: "Tutar 120, kişi 4 yazılınca sonuçta 30.00 görünsün.",
        ipucu:
          "input olayını dinle. Number(tutar.value) sayıya çevirir, toFixed(2) iki basamakla yazar.",
        olaylar: ["yaz #tutar=120", "yaz #kisi=4"],
        sart: (d) => /30[.,]00/.test(d.metin("#sonuc")),
      },
      {
        metin: "100 TL üç kişiye bölününce 33.34 yazsın.",
        ipucu:
          "Kuruşa çevirip yukarı yuvarla: Math.ceil(tutar * 100 / kisi) / 100.",
        olaylar: ["yaz #tutar=100", "yaz #kisi=3"],
        sart: (d) => /33[.,]34/.test(d.metin("#sonuc")),
      },
      {
        metin:
          "Kişi sayısı 0 olunca sayı yerine “kişi” sözcüğü geçen bir uyarı çıksın.",
        ipucu:
          "Bölmeden önce kişi sayısının 1 ya da daha büyük olduğunu denetle; değilse uyarıyı yazıp return et.",
        olaylar: ["yaz #tutar=100", "yaz #kisi=0"],
        sart: (d) =>
          /kişi/i.test(d.metin("#sonuc")) &&
          !/Infinity|NaN|\d[.,]\d\d/.test(d.metin("#sonuc")),
      },
      {
        metin: "Sonuç değişince ekran okuyucu bunu kendiliğinden okusun.",
        ipucu: '#sonuc öğesine role="status" ver ya da output öğesi kullan.',
        sart: (d) => {
          const e = d.belge.querySelector("#sonuc");
          return (
            e?.tagName === "OUTPUT" ||
            e?.getAttribute("role") === "status" ||
            e?.getAttribute("aria-live") === "polite"
          );
        },
      },
    ],
    cozum: k(
      `
<h1>Hesabı bölüş</h1>
<form id="hesap">
  <div>
    <label for="tutar">Tutar (TL)</label>
    <input id="tutar" type="number" min="0" step="0.01">
  </div>
  <div>
    <label for="kisi">Kişi sayısı</label>
    <input id="kisi" type="number" min="1">
  </div>
</form>
<p id="sonuc" role="status"></p>
`,
      `
body {
  font-family: system-ui, sans-serif;
}
#hesap {
  display: grid;
  gap: 12px;
}
label {
  display: block;
}
@media (min-width: 600px) {
  #hesap {
    grid-template-columns: 1fr 1fr;
  }
}
`,
      `
const tutar = document.querySelector('#tutar');
const kisi = document.querySelector('#kisi');
const sonuc = document.querySelector('#sonuc');

function hesapla() {
  const toplam = Number(tutar.value);
  const sayi = Number(kisi.value);
  if (tutar.value === '' || kisi.value === '') {
    sonuc.textContent = '';
    return;
  }
  if (!Number.isInteger(sayi) || sayi < 1) {
    sonuc.textContent = 'En az bir kişi yazın.';
    return;
  }
  const kisiBasi = Math.ceil((toplam * 100) / sayi) / 100;
  sonuc.textContent = 'Her biri ' + kisiBasi.toFixed(2) + ' TL öder.';
}

tutar.addEventListener('input', hesapla);
kisi.addEventListener('input', hesapla);
`,
    ),
  },
];
