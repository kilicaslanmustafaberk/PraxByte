/** Web projelerinin üçüncü bölümü (0.9.5): resim oranı, grid alanları, sözde öğeler ve akışkan ölçüler. */
import { k, okunur, sutunSayisi, type WebProjesi } from "./projeKurucu.ts";
import type { Denek } from "./sina.ts";

const sozde = (d: Denek, secici: string, parca: "::before" | "::after") => {
  const e = d.belge.querySelector(secici);
  return e
    ? (d.belge.defaultView as Window)
        .getComputedStyle(e, parca)
        .getPropertyValue("content")
    : "none";
};

export const PROJELER_3: WebProjesi[] = [
  {
    id: "galeri",
    ad: "Gezi kulübünün fotoğrafları",
    duzey: "Orta",
    senaryo:
      "Gezi kulübünün fotoğrafları ayrı makinelerle çekildi; kimi yatay, kimi dik. Hepsini aynı boyda kutulara, hiçbirini ezmeden yerleştir.",
    dersler: [
      "web.w00-baglantilar-ve-resimler",
      "web.w05-grid",
      "web.w06-resim-orani",
    ],
    baslangic: k(
      `
<h1>Gezi fotoğrafları</h1>
<div class="galeri">
  <img src="deniz.svg">
  <img src="dag.svg">
  <img src="kitap.svg">
  <img src="kahve.svg">
</div>
`,
      `
.galeri {

}
.galeri img {

}
`,
    ),
    gorevler: [
      {
        metin:
          "Her resme, onu görmeyen birine ne olduğunu anlatan alt metni yaz.",
        ipucu: 'alt="Yelkenli bir tekne" gibi. “Resim” ya da dosya adı yazma.',
        sart: (d) => {
          const l = [...d.belge.querySelectorAll(".galeri img")].map(
            (e) => e.getAttribute("alt")?.trim() ?? "",
          );
          return (
            l.length === 4 &&
            new Set(l).size === 4 &&
            l.every((x) => x.length > 4 && !/\.svg|^(resim|foto\S*)$/i.test(x))
          );
        },
      },
      {
        metin:
          "Her resmi figure içine al ve altına figcaption ile kısa bir yazı koy.",
        ipucu: "Dört figure olmalı; her birinde bir img ve bir figcaption.",
        sart: (d) =>
          d.say(".galeri figure") === 4 &&
          [...d.belge.querySelectorAll(".galeri figure")].every(
            (f) =>
              f.querySelectorAll("img").length === 1 &&
              !!f.querySelector("figcaption")?.textContent?.trim(),
          ),
      },
      {
        metin: "900 piksel genişlikte en az iki fotoğraf yan yana dursun.",
        ipucu:
          ".galeri için display: grid ve grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)).",
        genislik: 900,
        sart: (d) => sutunSayisi(d, ".galeri img") >= 2,
      },
      {
        metin: "Bütün resimlerin kutusu 4:3 oranında ve eşit genişlikte olsun.",
        ipucu: "Resme display: block, width: 100% ve aspect-ratio: 4 / 3 ver.",
        genislik: 900,
        sart: (d) => {
          const l = d.kutular(".galeri img");
          return (
            l.length === 4 &&
            l.every(
              (x) =>
                x.h > 0 &&
                Math.abs(x.g / x.h - 4 / 3) < 0.02 &&
                Math.abs(x.g - (l[0]?.g ?? 0)) < 2,
            )
          );
        },
      },
      {
        metin: "Resimler ezilmesin; kutuya sığmayan bölüm kırpılsın.",
        ipucu: "Oranı koruyup kutuyu dolduran değer object-fit: cover.",
        sart: (d) =>
          [...d.belge.querySelectorAll(".galeri img")].every(
            (e) =>
              (d.belge.defaultView as Window).getComputedStyle(e).objectFit ===
              "cover",
          ),
      },
      {
        metin: "320 piksel genişlikte sayfa yana kaymasın.",
        ipucu:
          "Resmin genişliği yüzde ile verilirse kutusundan taşmaz. figure öğesinin hazır dış boşluğunu da sıfırla.",
        genislik: 320,
        sart: (d) => d.belge.documentElement.scrollWidth <= 320,
      },
    ],
    cozum: k(
      `
<h1>Gezi fotoğrafları</h1>
<div class="galeri">
  <figure>
    <img src="deniz.svg" alt="Denizde beyaz yelkenli bir tekne">
    <figcaption>Tekne turu</figcaption>
  </figure>
  <figure>
    <img src="dag.svg" alt="Tepesi karlı iki dağ">
    <figcaption>Dağ yürüyüşü</figcaption>
  </figure>
  <figure>
    <img src="kitap.svg" alt="Kırmızı kapaklı kitap">
    <figcaption>Yol kitabımız</figcaption>
  </figure>
  <figure>
    <img src="kahve.svg" alt="Dumanı tüten bir fincan kahve">
    <figcaption>Mola</figcaption>
  </figure>
</div>
`,
      `
body {
  font-family: system-ui, sans-serif;
}
.galeri {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
.galeri figure {
  margin: 0;
}
.galeri img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 8px;
}
figcaption {
  margin-top: 6px;
}
`,
    ),
  },
  {
    id: "iskelet",
    ad: "Etkinlik sitesinin yerleşimi",
    duzey: "Orta",
    senaryo:
      "Kültür merkezinin sitesinde üst başlık, menü, içerik ve alt bilgi var; hepsi alt alta duruyor. Geniş ekranda menü solda, içerik sağda olsun. Telefonda okuma sırası bozulmasın.",
    dersler: [
      "web.w01-anlamli-yapi",
      "web.w05-grid-alanlari",
      "web.w06-duyarli-tasarim",
    ],
    baslangic: k(
      `
<div class="sayfa">
  <header>Kültür Merkezi</header>
  <nav aria-label="Ana menü">
    <a href="#bugun">Bugün</a>
    <a href="#hafta">Bu hafta</a>
  </nav>
  <main>
    <h1 id="bugun">Bugün</h1>
    <p>19.30 Oda müziği dinletisi</p>
    <h2 id="hafta">Bu hafta</h2>
    <p>Cumartesi 14.00 Çocuk tiyatrosu</p>
  </main>
  <footer>Giriş ücretsizdir.</footer>
</div>
`,
      `
body {
  margin: 0;
}
.sayfa {

}
`,
    ),
    gorevler: [
      {
        metin:
          "Grid alanlarını kullan: 900 piksel genişlikte menü solda, içerik onun sağında dursun.",
        ipucu:
          "Önce her bölüme grid-area ile ad ver, sonra .sayfa içinde grid-template-areas ile yerleştir.",
        genislik: 900,
        sart: (d) => {
          const n = d.kutu("nav");
          const m = d.kutu("main");
          return (
            d.stil(".sayfa", "grid-template-areas") !== "none" &&
            n.x + n.g <= m.x + 1 &&
            Math.abs(n.y - m.y) < 2
          );
        },
      },
      {
        metin: "Menü 200 piksel genişliğinde olsun, kalan yeri içerik alsın.",
        ipucu: "grid-template-columns: 200px 1fr.",
        genislik: 900,
        sart: (d) =>
          Math.abs(d.kutu("nav").g - 200) < 2 && d.kutu("main").g > 600,
      },
      {
        metin: "Üst başlık ile alt bilgi iki sütunu da kaplasın.",
        ipucu:
          'Alan adını satırda iki kez yaz: "ust ust". Başlık en üstte, alt bilgi en altta kalmalı.',
        genislik: 900,
        sart: (d) => {
          const [h, f, m] = [
            d.kutu("header"),
            d.kutu("footer"),
            d.kutu("main"),
          ];
          return (
            d.stil(".sayfa", "display") === "grid" &&
            h.g > 890 &&
            f.g > 890 &&
            h.y < m.y &&
            f.y >= m.y + m.h - 1
          );
        },
      },
      {
        metin:
          "375 piksel genişlikte bölümler başlık, menü, içerik, alt bilgi sırasıyla alt alta gelsin.",
        koru: true,
        ipucu: "Yan yana yerleşimi @media (min-width: …) içinde ver.",
        genislik: 375,
        sart: (d) => {
          const l = ["header", "nav", "main", "footer"].map((x) => d.kutu(x));
          return l.every((x, i) => {
            const o = l[i - 1];
            return x.g > 300 && (!o || x.y >= o.y + o.h - 1);
          });
        },
      },
      {
        metin: "Üst başlık sayfa kaydırılınca da üstte kalsın.",
        ipucu:
          "position: sticky ve top: 0. Altından geçen yazı görünmesin diye zemin rengi de ver.",
        sart: (d) =>
          d.stil("header", "position") === "sticky" &&
          d.stil("header", "top") === "0px" &&
          !/^(transparent|rgba\(.*, 0\))$/.test(
            d.stil("header", "background-color"),
          ),
      },
      {
        metin: "Başlığın yazısı zemininde rahat okunsun.",
        koru: true,
        ipucu: "Karşıtlık en az 4,5:1 olmalı; koyu zemine beyaz yazı uygundur.",
        sart: (d) => okunur(d, "header"),
      },
    ],
    cozum: k(
      `
<div class="sayfa">
  <header>Kültür Merkezi</header>
  <nav aria-label="Ana menü">
    <a href="#bugun">Bugün</a>
    <a href="#hafta">Bu hafta</a>
  </nav>
  <main>
    <h1 id="bugun">Bugün</h1>
    <p>19.30 Oda müziği dinletisi</p>
    <h2 id="hafta">Bu hafta</h2>
    <p>Cumartesi 14.00 Çocuk tiyatrosu</p>
  </main>
  <footer>Giriş ücretsizdir.</footer>
</div>
`,
      `
body {
  margin: 0;
  font-family: system-ui, sans-serif;
}
header {
  grid-area: ust;
  position: sticky;
  top: 0;
  padding: 16px;
  background: #1d3b4a;
  color: #fff;
}
nav {
  grid-area: menu;
  box-sizing: border-box;
  padding: 16px;
}
nav a {
  display: block;
  padding: 8px 0;
}
main {
  grid-area: icerik;
  padding: 16px;
}
footer {
  grid-area: alt;
  padding: 16px;
}
@media (min-width: 700px) {
  .sayfa {
    display: grid;
    grid-template-columns: 200px 1fr;
    grid-template-areas:
      "ust ust"
      "menu icerik"
      "alt alt";
  }
}
`,
    ),
  },
  {
    id: "uyelik",
    ad: "Üyelik kartları",
    duzey: "İleri",
    senaryo:
      "Bir spor salonu iki üyelik türünü yan yana göstermek istiyor. Renkler tek yerden değişebilmeli, başlık her ekranda uygun boyda olmalı, süsler HTML içine yazılmamalı.",
    dersler: [
      "web.w05-konumlandirma",
      "web.w05-sozde-ogeler",
      "web.w06-hesaplanan-olculer",
    ],
    baslangic: k(
      `
<h1>Üyelik seç</h1>
<div class="kartlar">
  <section class="kart">
    <h2>Aylık</h2>
    <p class="ucret">900 TL</p>
    <ul>
      <li>Salon kullanımı</li>
      <li>Soyunma dolabı</li>
    </ul>
    <button>Seç</button>
  </section>
  <section class="kart onerilen">
    <span class="etiket">Önerilen</span>
    <h2>Yıllık</h2>
    <p class="ucret">7.200 TL</p>
    <ul>
      <li>Salon kullanımı</li>
      <li>Soyunma dolabı</li>
      <li>İki ders deneme</li>
    </ul>
    <button>Seç</button>
  </section>
</div>
`,
      `
.kart {
  padding: 24px;
  border: 1px solid #b9c4bd;
}
`,
    ),
    gorevler: [
      {
        metin:
          "Ana rengi :root içinde --ana adıyla tanımla; düğmenin zemini ve ücret yazısı bu rengi kullansın.",
        ipucu:
          ":root { --ana: #1a5a48; } yaz. Kullanırken background: var(--ana) ve color: var(--ana).",
        sart: (d) =>
          d.stil(":root", "--ana").trim() !== "" &&
          d.stil(".kart button", "background-color") ===
            d.stil(".ucret", "color"),
      },
      {
        metin: "Düğmenin yazısı ve ücret rahat okunsun.",
        koru: true,
        ipucu: "Koyu bir ana renk seç; düğme yazısını beyaz yap.",
        sart: (d) => okunur(d, ".kart button") && okunur(d, ".ucret"),
      },
      {
        metin:
          "Listedeki her maddenin başına, HTML'yi değiştirmeden ✓ işareti koy.",
        ipucu:
          'li::before içinde content: "✓ " yaz. Hazır noktayı list-style: none kaldırır.',
        sart: (d) =>
          sozde(d, ".kart li", "::before").includes("✓") &&
          !/✓/.test(d.metin(".kart li")) &&
          d.stil(".kart ul", "list-style-type") === "none",
      },
      {
        metin:
          "“Önerilen” etiketi kendi kartının sağ üst köşesinde dursun; öteki yazıların yerini değiştirmesin.",
        ipucu:
          "Karta position: relative, etikete position: absolute; top ve right ile kenara uzaklığını ver.",
        genislik: 900,
        sart: (d) => {
          const c = d.kutu(".onerilen");
          const e = d.kutu(".etiket");
          return (
            d.stil(".etiket", "position") === "absolute" &&
            Math.abs(c.x + c.g - (e.x + e.g)) <= 24 &&
            Math.abs(e.y - c.y) <= 24
          );
        },
      },
      {
        metin: "Ana başlık 1200 piksel genişlikte en az 40 piksel olsun.",
        ipucu: "font-size: clamp(1.5rem, 5vw, 3rem) gibi üç değer ver.",
        genislik: 1200,
        sart: (d) => Number.parseFloat(d.stil("h1", "font-size")) >= 40,
      },
      {
        metin: "Aynı başlık 360 piksel genişlikte en çok 28 piksel olsun.",
        ipucu:
          "clamp içindeki orta değer ekran genişliğine bağlıdır: 5vw, 360 pikselde 18 pikseldir; ilk değer alt sınırı belirler.",
        genislik: 360,
        sart: (d) => {
          const p = Number.parseFloat(d.stil("h1", "font-size"));
          return p >= 18 && p <= 28;
        },
      },
      {
        metin:
          "900 piksel genişlikte kartlar yan yana ve eşit genişlikte olsun.",
        ipucu:
          "display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px.",
        genislik: 900,
        sart: (d) => {
          const [a, b] = d.kutular(".kart");
          return (
            sutunSayisi(d, ".kart") === 2 &&
            Math.abs((a?.g ?? 0) - (b?.g ?? 0)) < 2
          );
        },
      },
      {
        metin: "360 piksel genişlikte kartlar alt alta kalsın, taşma olmasın.",
        koru: true,
        ipucu:
          "Sabit genişlik verme. auto-fit ile minmax, sığmayan sütunu alta indirir.",
        genislik: 360,
        sart: (d) =>
          sutunSayisi(d, ".kart") === 1 &&
          d.belge.documentElement.scrollWidth <= 360,
      },
    ],
    cozum: k(
      `
<h1>Üyelik seç</h1>
<div class="kartlar">
  <section class="kart">
    <h2>Aylık</h2>
    <p class="ucret">900 TL</p>
    <ul>
      <li>Salon kullanımı</li>
      <li>Soyunma dolabı</li>
    </ul>
    <button>Seç</button>
  </section>
  <section class="kart onerilen">
    <span class="etiket">Önerilen</span>
    <h2>Yıllık</h2>
    <p class="ucret">7.200 TL</p>
    <ul>
      <li>Salon kullanımı</li>
      <li>Soyunma dolabı</li>
      <li>İki ders deneme</li>
    </ul>
    <button>Seç</button>
  </section>
</div>
`,
      `
:root {
  --ana: #1a5a48;
}
body {
  font-family: system-ui, sans-serif;
}
h1 {
  font-size: clamp(1.5rem, 5vw, 3rem);
}
.kartlar {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 24px;
}
.kart {
  position: relative;
  padding: 24px;
  border: 1px solid #b9c4bd;
  border-radius: 12px;
}
.onerilen {
  border-color: var(--ana);
}
.etiket {
  position: absolute;
  top: 16px;
  right: 16px;
  padding: 4px 10px;
  border-radius: 999px;
  background: #e2f0e9;
  color: var(--ana);
}
.ucret {
  font-size: 1.5rem;
  color: var(--ana);
}
.kart ul {
  padding: 0;
  list-style: none;
}
.kart li::before {
  content: "✓ ";
  color: var(--ana);
}
.kart button {
  min-height: 44px;
  padding: 8px 24px;
  border: 0;
  border-radius: 8px;
  background: var(--ana);
  color: #fff;
  font: inherit;
}
`,
    ),
  },
];
