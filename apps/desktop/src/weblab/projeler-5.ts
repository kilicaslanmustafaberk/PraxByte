/** Web projelerinin beşinci bölümü (0.9.6): veri, durum ve erişilebilir etkileşim. */
import { etiketliMi, k, okunur, type WebProjesi } from "./projeKurucu.ts";
import type { Denek } from "./sina.ts";

const duyurur = (d: Denek, secici: string) => {
  const e = d.belge.querySelector(secici);
  return (
    e?.tagName === "OUTPUT" ||
    /^(status|alert)$/.test(e?.getAttribute("role") ?? "") ||
    /^(polite|assertive)$/.test(e?.getAttribute("aria-live") ?? "")
  );
};
const gorunen = (d: Denek, secici: string) =>
  [...d.belge.querySelectorAll<HTMLElement>(secici)].filter(
    (e) => e.getBoundingClientRect().height > 0,
  );

export const PROJELER_5: WebProjesi[] = [
  {
    id: "tema",
    ad: "Açık ve koyu tema düğmesi",
    duzey: "Orta",
    senaryo:
      "Nöbetçi eczane sayfasını gece kullananlar beyaz zeminden şikâyetçi. Sayfaya tema düğmesi ekle. Renkleri tek tek değiştirme; bütün renkler tek yerden yönetilsin.",
    dersler: [
      "web.w25-css-degiskenleri",
      "web.w25-koyu-tema",
      "web.w07-uc-dil-birlikte",
    ],
    baslangic: k(
      `
<main>
  <h1>Nöbetçi eczaneler</h1>
  <p class="kart">Çınar Eczanesi, Lale Sokak 4</p>
  <button id="tema" type="button">Koyu tema</button>
</main>
`,
      `
body {
  background-color: #ffffff;
  color: #1c2a20;
}
.kart {
  background-color: #eef4ef;
}
`,
      `
const dugme = document.querySelector('#tema');

`,
    ),
    gorevler: [
      {
        metin:
          "Zemin ve yazı renklerini :root içinde --zemin ve --yazi adlı CSS değişkenlerine taşı.",
        ipucu:
          "Tanım --zemin: #ffffff; kullanım background-color: var(--zemin).",
        sart: (d) =>
          !!d.stil("html", "--zemin").trim() &&
          !!d.stil("html", "--yazi").trim(),
      },
      {
        metin: "Açık temada kart yazısı rahat okunsun.",
        koru: true,
        ipucu: "Karşıtlık en az 4,5:1 olmalı.",
        sart: (d) => okunur(d, ".kart") && okunur(d, "h1"),
      },
      {
        metin: "Düğmeye basınca sayfanın zemini koyulaşsın.",
        ipucu:
          "JavaScript yalnız durumu değiştirsin: document.body.classList.toggle('koyu'). Yeni değerleri body.koyu içinde ver.",
        olaylar: ["tikla #tema"],
        sart: (d) => {
          const [r = 255, g = 255, b = 255] = (
            d.stil("body", "background-color").match(/[\d.]+/g) ?? []
          ).map(Number);
          return r + g + b < 220;
        },
      },
      {
        metin: "Koyu temada başlık, kart ve düğme yazısı da okunur kalsın.",
        ipucu:
          "Koyu temada kartın zeminini de değiştir. Düğmenin rengini tarayıcıya bırakma: color ve background-color ver.",
        olaylar: ["tikla #tema"],
        sart: (d) =>
          ["h1", ".kart", "#tema"].every((s) => okunur(d, s)) &&
          d.stil("body", "background-color") !== "rgb(255, 255, 255)",
      },
      {
        metin: "İkinci basış açık temaya geri dönsün.",
        ipucu: "classList.toggle her çağrıda sınıfı ekler ya da kaldırır.",
        koru: true,
        olaylar: ["tikla #tema", "tikla #tema"],
        sart: (d) =>
          d.stil("body", "background-color") === "rgb(255, 255, 255)",
      },
      {
        metin:
          "Düğmenin basılı olup olmadığını ekran okuyucuya bildir: aria-pressed başta false, basınca true olsun.",
        ipucu:
          "toggle, sınıf eklendiyse true döndürür. Dönen değeri setAttribute('aria-pressed', ...) ile yaz.",
        olaylar: ["tikla #tema"],
        sart: (d) =>
          d.belge.querySelector("#tema")?.getAttribute("aria-pressed") ===
          "true",
      },
    ],
    cozum: k(
      `
<main>
  <h1>Nöbetçi eczaneler</h1>
  <p class="kart">Çınar Eczanesi, Lale Sokak 4</p>
  <button id="tema" type="button" aria-pressed="false">Koyu tema</button>
</main>
`,
      `
:root {
  --zemin: #ffffff;
  --yazi: #1c2a20;
  --yuzey: #eef4ef;
}
body {
  background-color: var(--zemin);
  color: var(--yazi);
  font-family: system-ui, sans-serif;
}
body.koyu {
  --zemin: #121814;
  --yazi: #e6efe8;
  --yuzey: #223027;
}
.kart {
  padding: 16px;
  background-color: var(--yuzey);
}
#tema {
  padding: 10px 16px;
  border: 1px solid var(--yazi);
  background-color: var(--zemin);
  color: var(--yazi);
}
`,
      `
const dugme = document.querySelector('#tema');

dugme.addEventListener('click', () => {
  const koyu = document.body.classList.toggle('koyu');
  dugme.setAttribute('aria-pressed', koyu);
});
`,
    ),
  },
  {
    id: "koltuk",
    ad: "Tiyatronun koltuk seçimi",
    duzey: "Orta",
    senaryo:
      "İlçe tiyatrosunun gişesi: “Koltuklar salondaki gibi dörtlü sıralar hâlinde görünsün. Satılmış koltuk seçilemesin. Seyirci seçtikçe tutarı görsün; bilet 150 TL.”",
    dersler: [
      "web.w12-secim-denetimleri",
      "web.w23-grid-sutunlari",
      "web.w07-uc-dil-birlikte",
    ],
    baslangic: k(
      `
<h1>Koltuk seç</h1>
<form id="salon">
  <label><input type="checkbox" value="A1"> A1</label>
  <label><input type="checkbox" value="A2"> A2</label>
  <label><input type="checkbox" value="A3"> A3</label>
  <label><input type="checkbox" value="A4"> A4</label>
  <label><input type="checkbox" value="B1"> B1</label>
  <label><input type="checkbox" value="B2"> B2</label>
  <label><input type="checkbox" value="B3"> B3</label>
  <label><input type="checkbox" value="B4"> B4</label>
</form>
<p id="ozet">Koltuk seçilmedi.</p>
`,
      `
#salon {

}
`,
      `
const FIYAT = 150;
const salon = document.querySelector('#salon');
const ozet = document.querySelector('#ozet');

`,
    ),
    gorevler: [
      {
        metin:
          "Her sırada dört koltuk olsun: A1 ile A4 üstte, B1 ile B4 altta.",
        ipucu:
          "#salon için display: grid ve grid-template-columns: repeat(4, 1fr).",
        genislik: 600,
        sart: (d) => {
          const l = d.kutular("#salon label");
          return (
            l.length === 8 &&
            l.slice(0, 4).every((x) => Math.abs(x.y - (l[0]?.y ?? 0)) < 2) &&
            l.slice(4).every((x) => Math.abs(x.y - (l[4]?.y ?? 0)) < 2) &&
            (l[4]?.y ?? 0) > (l[0]?.y ?? 0) + 5
          );
        },
      },
      {
        metin: "Satılmış olan A3 seçilemesin.",
        ipucu: "Kutuya disabled niteliği ekle.",
        sart: (d) =>
          d.belge.querySelector<HTMLInputElement>('input[value="A3"]')
            ?.disabled === true && d.say("input:disabled") === 1,
      },
      {
        metin: "Satılmış koltuk, ötekilerden farklı görünsün.",
        ipucu:
          "label:has(input:disabled) seçicisi kutuyu içeren etiketi seçer. Etikete sınıf da verebilirsin.",
        sart: (d) => {
          const l = [...d.belge.querySelectorAll("#salon label")];
          const w = d.belge.defaultView as Window;
          const [a, b] = [l[2], l[0]].map((e) =>
            e ? w.getComputedStyle(e) : undefined,
          );
          return (
            !!a &&
            !!b &&
            [
              "color",
              "background-color",
              "text-decoration-line",
              "border-top-style",
            ].some((o) => a.getPropertyValue(o) !== b.getPropertyValue(o))
          );
        },
      },
      {
        metin: "A1 ile B2 seçilince özette 2 koltuk ve 300 TL yazsın.",
        ipucu:
          "change olayını formda dinle. querySelectorAll('input:checked').length seçilen sayısını verir.",
        olaylar: [
          "tikla #salon label:nth-child(1) input",
          "tikla #salon label:nth-child(6) input",
        ],
        sart: (d) =>
          /\b2\b/.test(d.metin("#ozet")) && /\b300\b/.test(d.metin("#ozet")),
      },
      {
        metin: "Özet, seçilen koltukların adını da söylesin.",
        ipucu:
          "Seçilen kutuların value değerlerini map ile al, join(', ') ile birleştir.",
        olaylar: [
          "tikla #salon label:nth-child(1) input",
          "tikla #salon label:nth-child(6) input",
        ],
        sart: (d) => /A1/.test(d.metin("#ozet")) && /B2/.test(d.metin("#ozet")),
      },
      {
        metin: "Seçim kaldırılınca özet yeniden “Koltuk seçilmedi.” desin.",
        koru: true,
        ipucu: "Seçilen sayısı 0 ise bu metni yaz.",
        olaylar: [
          "tikla #salon label:nth-child(2) input",
          "tikla #salon label:nth-child(2) input",
        ],
        sart: (d) => d.metin("#ozet") === "Koltuk seçilmedi.",
      },
      {
        metin: "Özet değişince ekran okuyucu bunu kendiliğinden okusun.",
        ipucu: '#ozet öğesine role="status" ver.',
        sart: (d) => duyurur(d, "#ozet"),
      },
    ],
    cozum: k(
      `
<h1>Koltuk seç</h1>
<form id="salon">
  <label><input type="checkbox" value="A1"> A1</label>
  <label><input type="checkbox" value="A2"> A2</label>
  <label><input type="checkbox" value="A3" disabled> A3</label>
  <label><input type="checkbox" value="A4"> A4</label>
  <label><input type="checkbox" value="B1"> B1</label>
  <label><input type="checkbox" value="B2"> B2</label>
  <label><input type="checkbox" value="B3"> B3</label>
  <label><input type="checkbox" value="B4"> B4</label>
</form>
<p id="ozet" role="status">Koltuk seçilmedi.</p>
`,
      `
body {
  max-width: 480px;
  margin: 0 auto;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
#salon {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
#salon label {
  padding: 12px 4px;
  border: 1px solid #54705d;
  border-radius: 6px 6px 12px 12px;
  text-align: center;
}
#salon label:has(input:checked) {
  background-color: #cfe9d5;
}
#salon label:has(input:disabled) {
  border-style: dashed;
  color: #5d655f;
  text-decoration: line-through;
}
`,
      `
const FIYAT = 150;
const salon = document.querySelector('#salon');
const ozet = document.querySelector('#ozet');

salon.addEventListener('change', () => {
  const secilen = [...document.querySelectorAll('#salon input:checked')];
  const adlar = secilen.map((kutu) => kutu.value);
  ozet.textContent = adlar.length === 0
    ? 'Koltuk seçilmedi.'
    : adlar.length + ' koltuk (' + adlar.join(', ') + '): ' + adlar.length * FIYAT + ' TL';
});
`,
    ),
  },
  {
    id: "katalog",
    ad: "Kütüphane kataloğunda arama",
    duzey: "İleri",
    senaryo:
      "Kütüphane görevlisi: “Okur kitabın adını yazarken liste daralsın. ‘İ’ ile başlayanı küçük harfle arayınca da bulsun; en çok bundan şikâyet geliyor. Hiçbir şey yoksa boş ekran görmesin.”",
    dersler: [
      "web.w07-uc-dil-birlikte",
      "web.w12-metin-alanlari",
      "web.w14-erisilebilir-html",
    ],
    baslangic: k(
      `
<h1>Katalog</h1>
<input id="ara">
<p id="sayi"></p>
<ul id="liste"></ul>
`,
      `
#liste {

}
`,
      `
const KITAPLAR = [
  { ad: 'İnce Memed', yazar: 'Yaşar Kemal' },
  { ad: 'Kürk Mantolu Madonna', yazar: 'Sabahattin Ali' },
  { ad: 'Tutunamayanlar', yazar: 'Oğuz Atay' },
  { ad: 'Kuyucaklı Yusuf', yazar: 'Sabahattin Ali' },
];
const ara = document.querySelector('#ara');
const sayi = document.querySelector('#sayi');
const liste = document.querySelector('#liste');

`,
    ),
    gorevler: [
      {
        metin: "Arama alanının görünür bir etiketi olsun.",
        ipucu: '<label for="ara">Kitap ya da yazar</label>.',
        sart: (d) => etiketliMi(d, "#ara"),
      },
      {
        metin: "Sayfa açılınca dört kitap da listede görünsün.",
        ipucu:
          "Listeyi çizen bir fonksiyon yaz ve sayfa açılırken bir kez çağır.",
        olaylar: [],
        sart: (d) =>
          d.say("#liste > li") === 4 && /İnce Memed/.test(d.metin("#liste")),
      },
      {
        metin: "“sabahattin” yazınca yalnız o yazarın iki kitabı kalsın.",
        ipucu:
          "input olayında KITAPLAR.filter(...) ile süz; hem ad hem yazar içinde includes ile ara.",
        olaylar: ["yaz #ara=sabahattin"],
        sart: (d) =>
          gorunen(d, "#liste > li").length === 2 &&
          !/Tutunamayanlar/.test(
            gorunen(d, "#liste > li")
              .map((e) => e.textContent)
              .join(),
          ),
      },
      {
        metin: "“ince” yazınca “İnce Memed” bulunsun.",
        ipucu:
          "Her iki metni de toLocaleLowerCase('tr') ile küçült. toLowerCase, İ harfini Türkçedeki gibi küçültmez.",
        olaylar: ["yaz #ara=ince"],
        sart: (d) => {
          const l = gorunen(d, "#liste > li");
          return l.length === 1 && /İnce Memed/.test(l[0]?.textContent ?? "");
        },
      },
      {
        metin:
          "Kaç kitap bulunduğu #sayi içinde yazsın ve ekran okuyucuya duyurulsun.",
        ipucu:
          'Süzdükten sonra dizinin length değerini yaz; öğeye role="status" ver.',
        olaylar: ["yaz #ara=sabahattin"],
        sart: (d) => /\b2\b/.test(d.metin("#sayi")) && duyurur(d, "#sayi"),
      },
      {
        metin: "Hiç sonuç yoksa “bulunamadı” sözcüğü geçen bir metin çıksın.",
        ipucu: "Sonuç dizisinin uzunluğu 0 ise ayrı bir metin yaz.",
        olaylar: ["yaz #ara=zzz"],
        sart: (d) =>
          /bulunamadı/i.test(d.metin("body")) &&
          !/Memed|Yusuf|Madonna/.test(
            gorunen(d, "#liste > li")
              .map((e) => e.textContent)
              .join(),
          ),
      },
      {
        metin: "Aramada yazılan işaretler sayfaya etiket olarak eklenmesin.",
        koru: true,
        ipucu:
          "Kullanıcının yazdığını innerHTML ile değil, textContent ile yaz.",
        olaylar: ["yaz #ara=<b id=sizan>x</b>"],
        sart: (d) => d.say("#sizan") === 0,
      },
    ],
    cozum: k(
      `
<h1>Katalog</h1>
<label for="ara">Kitap ya da yazar</label>
<input id="ara" type="search">
<p id="sayi" role="status"></p>
<ul id="liste"></ul>
`,
      `
body {
  max-width: 640px;
  margin: 0 auto;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
#ara {
  display: block;
  box-sizing: border-box;
  width: 100%;
  padding: 10px;
  font: inherit;
}
#liste {
  padding: 0;
  list-style: none;
}
#liste li {
  padding: 12px 0;
  border-bottom: 1px solid #b9c7bd;
}
`,
      `
const KITAPLAR = [
  { ad: 'İnce Memed', yazar: 'Yaşar Kemal' },
  { ad: 'Kürk Mantolu Madonna', yazar: 'Sabahattin Ali' },
  { ad: 'Tutunamayanlar', yazar: 'Oğuz Atay' },
  { ad: 'Kuyucaklı Yusuf', yazar: 'Sabahattin Ali' },
];
const ara = document.querySelector('#ara');
const sayi = document.querySelector('#sayi');
const liste = document.querySelector('#liste');
const kucult = (metin) => metin.toLocaleLowerCase('tr');

function ciz() {
  const aranan = kucult(ara.value.trim());
  const bulunan = KITAPLAR.filter((k) => kucult(k.ad + ' ' + k.yazar).includes(aranan));
  liste.replaceChildren(...bulunan.map((k) => {
    const li = document.createElement('li');
    li.textContent = k.ad + ', ' + k.yazar;
    return li;
  }));
  sayi.textContent = bulunan.length === 0 ? 'Kitap bulunamadı.' : bulunan.length + ' kitap';
}

ara.addEventListener('input', ciz);
ciz();
`,
    ),
  },
  {
    id: "gosterge",
    ad: "Kooperatifin satış göstergesi",
    duzey: "İleri",
    senaryo:
      "Üretici kooperatifinin muhasebecisi: “Aylık satışı grafikle göreyim ama sayılar da kaybolmasın; genel kurulda ekran okuyucu kullanan bir üyemiz var. Veri değişince grafiği elle düzeltmek istemiyorum.”",
    dersler: [
      "web.w25-css-degiskenleri",
      "web.w06-hesaplanan-olculer",
      "web.w01-listeler-ve-tablolar",
    ],
    baslangic: k(
      `
<h1>Aylık satış (bin TL)</h1>
<div id="grafik" class="grafik"></div>
<table>
  <caption>Aylık satış, bin TL</caption>
  <thead>
    <tr><th scope="col">Ay</th><th scope="col">Satış</th></tr>
  </thead>
  <tbody id="satirlar"></tbody>
</table>
`,
      `
.grafik {
  height: 200px;
}
.cubuk {
  background-color: #2f6f45;
}
`,
      `
const SATIS = [
  { ay: 'Ocak', tutar: 40 },
  { ay: 'Şubat', tutar: 60 },
  { ay: 'Mart', tutar: 80 },
  { ay: 'Nisan', tutar: 20 },
];

`,
    ),
    gorevler: [
      {
        metin: "Tablonun gövdesini SATIS dizisinden doldur: dört satır.",
        ipucu:
          'Her kayıt için bir tr oluştur; ay adı scope="row" taşıyan th, tutar td olsun.',
        olaylar: [],
        sart: (d) =>
          d.say("#satirlar > tr") === 4 &&
          d.say('#satirlar th[scope="row"]') === 4 &&
          /Mart\s*80/.test(d.metin("#satirlar tr:nth-child(3)")),
      },
      {
        metin: "Grafikte her ay için .cubuk sınıflı bir öğe olsun.",
        ipucu: "document.createElement('div') ve className = 'cubuk'.",
        olaylar: [],
        sart: (d) => d.say("#grafik .cubuk") === 4,
      },
      {
        metin:
          "Çubukların yüksekliği satışla orantılı olsun; en yüksek satış 200 piksellik alanı doldursun.",
        ipucu:
          "En büyüğü Math.max(...SATIS.map((s) => s.tutar)) ile bul. Yüzdeyi --oran değişkenine yaz, CSS'de height: var(--oran) kullan.",
        olaylar: [],
        sart: (d) => {
          const h = d.kutular("#grafik .cubuk").map((x) => x.h);
          return (
            h.length === 4 &&
            [100, 150, 200, 50].every((x, i) => Math.abs((h[i] ?? 0) - x) < 3)
          );
        },
      },
      {
        metin: "Çubuklar yan yana ve aynı taban çizgisinde dursun.",
        ipucu:
          ".grafik için display: flex; align-items: flex-end; çubuklara flex: 1.",
        olaylar: [],
        sart: (d) => {
          const l = d.kutular("#grafik .cubuk");
          return (
            l.length === 4 &&
            l.every(
              (x, i) =>
                Math.abs(x.y + x.h - ((l[0]?.y ?? 0) + (l[0]?.h ?? 0))) < 2 &&
                x.g > 10 &&
                (i === 0 ||
                  x.x >= (l[i - 1]?.x ?? 0) + (l[i - 1]?.g ?? 0) - 0.5),
            )
          );
        },
      },
      {
        metin:
          "Grafik, sayıları zaten veren tablonun tekrarıdır; ekran okuyucu yalnız tabloyu okusun.",
        ipucu: 'Grafiğe aria-hidden="true" ver.',
        sart: (d) =>
          d.belge.querySelector("#grafik")?.getAttribute("aria-hidden") ===
          "true",
      },
      {
        metin:
          "Toplam satış, id değeri toplam olan bir öğede 200 olarak görünsün.",
        ipucu: "reduce ile topla; sayıyı elle yazma.",
        olaylar: [],
        sart: (d) => /\b200\b/.test(d.metin("#toplam")),
      },
      {
        metin: "320 piksel genişlikte sayfa yana kaymasın.",
        koru: true,
        ipucu: "Çubuklara piksel genişliği verme; flex alanı paylaştırsın.",
        genislik: 320,
        olaylar: [],
        sart: (d) => d.belge.documentElement.scrollWidth <= 320,
      },
    ],
    cozum: k(
      `
<h1>Aylık satış (bin TL)</h1>
<div id="grafik" class="grafik" aria-hidden="true"></div>
<table>
  <caption>Aylık satış, bin TL</caption>
  <thead>
    <tr><th scope="col">Ay</th><th scope="col">Satış</th></tr>
  </thead>
  <tbody id="satirlar"></tbody>
</table>
<p>Toplam: <strong id="toplam"></strong> bin TL</p>
`,
      `
body {
  max-width: 640px;
  margin: 0 auto;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
.grafik {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  height: 200px;
  border-bottom: 1px solid #54705d;
}
.cubuk {
  flex: 1;
  height: var(--oran);
  background-color: #2f6f45;
}
th,
td {
  padding: 6px 12px;
  text-align: left;
}
`,
      `
const SATIS = [
  { ay: 'Ocak', tutar: 40 },
  { ay: 'Şubat', tutar: 60 },
  { ay: 'Mart', tutar: 80 },
  { ay: 'Nisan', tutar: 20 },
];
const enCok = Math.max(...SATIS.map((s) => s.tutar));

for (const s of SATIS) {
  const cubuk = document.createElement('div');
  cubuk.className = 'cubuk';
  cubuk.style.setProperty('--oran', (s.tutar / enCok) * 100 + '%');
  document.querySelector('#grafik').append(cubuk);

  const satir = document.createElement('tr');
  const ay = document.createElement('th');
  ay.setAttribute('scope', 'row');
  ay.textContent = s.ay;
  const tutar = document.createElement('td');
  tutar.textContent = s.tutar;
  satir.append(ay, tutar);
  document.querySelector('#satirlar').append(satir);
}

const toplam = SATIS.reduce((t, s) => t + s.tutar, 0);
document.querySelector('#toplam').textContent = toplam;
`,
    ),
  },
  {
    id: "basvuru",
    ad: "İki adımlı başvuru formu",
    duzey: "İleri",
    senaryo:
      "Burs veren vakfın çalışanı: “Uzun formu görünce vazgeçiyorlar. Önce kişisel bilgiler, sonra okul bilgisi sorulsun. Eksik varsa ikinci adıma geçilmesin ama yazdıkları da silinmesin.”",
    dersler: [
      "web.w02-form-denetimi",
      "web.w12-dugme-ve-gonderme",
      "web.w07-uc-dil-birlikte",
    ],
    baslangic: k(
      `
<h1>Burs başvurusu</h1>
<form id="basvuru">
  <fieldset id="adim1">
    <legend>1. adım: kişisel bilgiler</legend>
    <label for="ad">Ad soyad</label>
    <input id="ad" name="ad">
    <button type="button" id="ileri">İleri</button>
  </fieldset>
  <fieldset id="adim2">
    <legend>2. adım: okul</legend>
    <label for="okul">Okulun adı</label>
    <input id="okul" name="okul">
    <button type="button" id="geri">Geri</button>
    <button>Başvur</button>
  </fieldset>
</form>
<p id="durum"></p>
`,
      `
input {

}
`,
      `
const adim1 = document.querySelector('#adim1');
const adim2 = document.querySelector('#adim2');
const durum = document.querySelector('#durum');

`,
    ),
    gorevler: [
      {
        metin: "Sayfa açılınca yalnız birinci adım görünsün.",
        ipucu: "İkinci fieldset öğesine hidden niteliği ver.",
        sart: (d) =>
          gorunen(d, "#adim1").length === 1 &&
          gorunen(d, "#adim2").length === 0,
      },
      {
        metin:
          "Ad yazılıp İleri'ye basılınca ikinci adım açılsın, birincisi gizlensin.",
        ipucu: "adim1.hidden = true; adim2.hidden = false;",
        olaylar: ["yaz #ad=Derya Aksu", "tikla #ileri"],
        sart: (d) =>
          gorunen(d, "#adim1").length === 0 &&
          gorunen(d, "#adim2").length === 1,
      },
      {
        metin:
          "Ad boşken İleri'ye basılırsa birinci adımda kalınsın ve #durum içinde “ad” sözcüğü geçen bir uyarı çıksın.",
        ipucu:
          "value.trim() boşsa uyarıyı yaz ve return et. Yalnız boşluk yazılmış ad da boş sayılır.",
        olaylar: ["yaz #ad=  ", "tikla #ileri"],
        sart: (d) =>
          gorunen(d, "#adim1").length === 1 &&
          gorunen(d, "#adim2").length === 0 &&
          /\bad/i.test(d.metin("#durum")),
      },
      {
        metin: "Geri'ye basınca birinci adım, yazılan ad silinmeden açılsın.",
        ipucu: "Yalnız hidden değerlerini değiştir; formu sıfırlama.",
        olaylar: ["yaz #ad=Derya Aksu", "tikla #ileri", "tikla #geri"],
        sart: (d) =>
          gorunen(d, "#adim1").length === 1 &&
          gorunen(d, "#adim2").length === 0 &&
          d.belge.querySelector<HTMLInputElement>("#ad")?.value ===
            "Derya Aksu",
      },
      {
        metin:
          "Başvur'a basınca sayfa yenilenmeden adı ve okulu içeren bir teşekkür yazısı çıksın.",
        ipucu:
          "Formun submit olayında event.preventDefault() çağır, sonra metni yaz.",
        olaylar: [
          "yaz #ad=Derya Aksu",
          "tikla #ileri",
          "yaz #okul=Çınar Lisesi",
          "tikla #adim2 button:last-of-type",
        ],
        sart: (d) =>
          /Derya Aksu/.test(d.metin("#durum")) &&
          /Çınar Lisesi/.test(d.metin("#durum")) &&
          !d.konsol.some((x) => /yenilenecekti/.test(x)),
      },
      {
        metin: "Uyarı ve teşekkür, ekran okuyucuya kendiliğinden bildirilsin.",
        ipucu: '#durum öğesine role="status" ver.',
        sart: (d) => duyurur(d, "#durum"),
      },
      {
        metin: "Alanlar ve düğmeler en az 44 piksel yüksek olsun.",
        ipucu: "min-height: 44px; alanlara box-sizing: border-box da ver.",
        genislik: 375,
        sart: (d) =>
          ["input", "button"].every((s) => {
            const l = d.kutular(s).filter((x) => x.h > 0);
            return l.length > 0 && l.every((x) => x.h >= 43.9);
          }),
      },
    ],
    cozum: k(
      `
<h1>Burs başvurusu</h1>
<form id="basvuru">
  <fieldset id="adim1">
    <legend>1. adım: kişisel bilgiler</legend>
    <label for="ad">Ad soyad</label>
    <input id="ad" name="ad" autocomplete="name">
    <button type="button" id="ileri">İleri</button>
  </fieldset>
  <fieldset id="adim2" hidden>
    <legend>2. adım: okul</legend>
    <label for="okul">Okulun adı</label>
    <input id="okul" name="okul">
    <button type="button" id="geri">Geri</button>
    <button type="submit">Başvur</button>
  </fieldset>
</form>
<p id="durum" role="status"></p>
`,
      `
body {
  max-width: 480px;
  margin: 0 auto;
  padding: 16px;
  font-family: system-ui, sans-serif;
}
input,
button {
  box-sizing: border-box;
  min-height: 44px;
  padding: 8px 12px;
  font: inherit;
}
input {
  display: block;
  width: 100%;
  margin: 4px 0 12px;
}
`,
      `
const adim1 = document.querySelector('#adim1');
const adim2 = document.querySelector('#adim2');
const durum = document.querySelector('#durum');
const ad = document.querySelector('#ad');
const okul = document.querySelector('#okul');

function adimAc(no) {
  adim1.hidden = no !== 1;
  adim2.hidden = no !== 2;
}

document.querySelector('#ileri').addEventListener('click', () => {
  if (ad.value.trim() === '') {
    durum.textContent = 'Ad soyad alanını doldurun.';
    ad.focus();
    return;
  }
  durum.textContent = '';
  adimAc(2);
  okul.focus();
});

document.querySelector('#geri').addEventListener('click', () => {
  adimAc(1);
  ad.focus();
});

document.querySelector('#basvuru').addEventListener('submit', (event) => {
  event.preventDefault();
  durum.textContent = 'Teşekkürler ' + ad.value.trim() + ', ' + okul.value.trim() + ' için başvurun alındı.';
});
`,
    ),
  },
];
