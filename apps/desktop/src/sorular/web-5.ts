/** HTML ve CSS sorularının beşinci bölümü (0.9.6): tek sorusu olan dersler. Ölçüler web-dogrula.mjs içindedir. */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const t = tahminKur("web", "Tarayıcı ne gösterir?");
export const TAHMINLER_5: TahminSorusu[] = [
  t(
    "mutlak-kok",
    "w10-adres-yollari",
    "Orta",
    `
<a href="/kurslar/">Kurslar</a>`,
    [
      "ornek.org/kurslar/",
      "ornek.org/haber/mart/kurslar/",
      "ornek.org/haber/kurslar/",
      "kurslar/mart.html",
    ],
    "/ ile başlayan yol sitenin kökünden sayılır. Sayfanın hangi klasörde olduğu sonucu değiştirmez.",
    "Sayfa ornek.org/haber/mart/ adresinde. Bağlantı nereye gider?",
  ),
  t(
    "vurgu-okuma",
    "w11-metin-ogeleri",
    "Kolay",
    `
<p>Kapı <strong>kilitli</strong>, <em>şimdilik</em> bekle.</p>`,
    ["strong", "em", "p", "İkisi de aynı"],
    "strong önemi ya da aciliyeti, em ise cümledeki vurguyu anlatır. Kalın ve eğik görünüm yalnız varsayılan stildir.",
    "Hangi öğe içeriğin önemli olduğunu bildirir?",
  ),
  t(
    "satir-ici-genislik",
    "w11-div-span-sinif",
    "Orta",
    `
<span class="a">Kısa</span>

.a { width: 300px; }`,
    ["Yazısı kadar", "300 piksel", "Sayfa kadar", "0"],
    "span satır içi öğedir; width satır içi kutuda uygulanmaz. inline-block yapılırsa genişlik geçerli olur.",
    "Span ne kadar genişlik kaplar?",
  ),
  t(
    "en-cok-harf",
    "w12-metin-alanlari",
    "Orta",
    `
<label>Kod <input value="ABCDEF" maxlength="4"></label>`,
    ["ABCDEF", "ABCD", "Boş", "CDEF"],
    "maxlength yalnız kullanıcının yazdığını sınırlar. HTML'de baştan verilen uzun değer kesilmeden durur.",
    "Sayfa açılınca alanda ne yazar?",
  ),
  t(
    "gonderilen-dugme",
    "w12-dugme-ve-gonderme",
    "Orta",
    `
<form>
  <input name="ad" value="Ece" disabled>
  <input name="yas" value="20">
  <button>Gönder</button>
</form>`,
    ["yas=20", "ad=Ece&yas=20", "ad=Ece", "Hiçbiri"],
    "disabled alan form verisine katılmaz. Değer görünsün ama değişmesin isteniyorsa readonly kullanılır.",
    "Form hangi veriyi gönderir?",
  ),
  t(
    "yedek-metin",
    "w13-canvas",
    "Orta",
    `
<canvas width="200" height="80">Grafik: satış arttı</canvas>`,
    ["Boş çizim alanı", "Grafik: satış arttı", "200", "Kırık resim simgesi"],
    "Tuvali destekleyen tarayıcı içindeki metni çizmez. O metin yardımcı araçlar ve eski tarayıcılar içindir.",
    "Sayfada ne görünür?",
  ),
  t(
    "ozgun-sayfa",
    "w14-arama-motorlari",
    "Orta",
    `
<h2>Fiyatlar</h2>
<h1>Yüzme kursu</h1>
<h2>Saatler</h2>`,
    ["Yüzme kursu", "Fiyatlar", "Saatler", "İlk yazılan başlık"],
    "Başlığın düzeyi yerinden değil öğesinden gelir. h1 sayfanın konusunu söyler; yine de başa koymak daha doğrudur.",
    "Sayfanın ana başlığı hangisidir?",
  ),
  t(
    "nitelik-basi",
    "w20-nitelik-secicileri",
    "Orta",
    `
<a href="https://a.test">A</a>
<a href="/b">B</a>
<a href="https://c.test">C</a>

a[href^="https"] { color: rgb(0, 128, 0); }`,
    ["2", "3", "1", "0"],
    "^= niteliğin verilen metinle başlamasını arar. Yalnız https ile başlayan iki bağlantı seçilir.",
    "Kaç bağlantı yeşil olur?",
  ),
  t(
    "ucuncu-cocuk",
    "w20-durum-siniflari",
    "Orta",
    `
<ul><li>1</li><li>2</li><li>3</li><li>4</li><li>5</li></ul>

li:nth-child(2n + 1) { font-weight: 700; }`,
    ["3", "2", "5", "1"],
    "2n + 1 tek sıraları verir: 1, 3 ve 5. nth-child saymaya 1'den başlar.",
    "Kaç madde kalın yazılır?",
  ),
  t(
    "sondaki-kural",
    "w20-css-ekleme-yollari",
    "Orta",
    `
<p class="a" id="p">Metin</p>

#p { color: rgb(0, 128, 0); }
.a { color: rgb(255, 0, 0); }`,
    ["Yeşil", "Kırmızı", "Siyah", "İkisinin karışımı"],
    "Kimlik seçicisi sınıftan güçlüdür. Sınıf kuralı sonra yazılsa da kazanan #p olur.",
    "Yazı hangi renktir?",
  ),
  t(
    "buyuk-harf-gorunum",
    "w21-metin-bicimi",
    "Orta",
    `
<p>ana sayfa</p>

p { text-transform: uppercase; }`,
    ["ana sayfa", "ANA SAYFA", "Ana Sayfa", "ANA sayfa"],
    'text-transform yalnız görünümü değiştirir. HTML\'deki metin küçük harfli kalır; Türkçe i için lang="tr" gerekir.',
    "HTML'deki metin nedir?",
  ),
  t(
    "yuzde-genislik",
    "w04-kutu-modeli",
    "Orta",
    `
<div class="d"><div class="i"></div></div>

.d { width: 400px; padding: 0 50px; }
.i { width: 50%; height: 10px; }`,
    ["200 piksel", "250 piksel", "50 piksel", "400 piksel"],
    "Yüzde, üst kutunun içerik genişliğine göre hesaplanır. İç boşluk bu 400 pikselin dışındadır.",
    "İç kutu kaç piksel genişliktedir?",
  ),
  t(
    "golge-yer-kaplamaz",
    "w22-kenar-ve-golge",
    "Orta",
    `
<div class="a"></div><div class="b"></div>

.a { height: 40px; box-shadow: 0 20px 10px gray; }
.b { height: 10px; }`,
    ["Hemen altında", "20 piksel aşağıda", "30 piksel aşağıda", "Üstünde"],
    "Gölge yerleşimde yer kaplamaz; komşu kutuyu itmez. İkinci kutu birincinin hemen altında başlar.",
    "İkinci kutu nerede başlar?",
  ),
  t(
    "gizli-ama-yerinde",
    "w22-gorunurluk",
    "Orta",
    `
<p class="a">A</p><p class="b">B</p>

p { height: 20px; margin: 0; }
.a { opacity: 0; }`,
    ["20 piksel aşağıda", "En üstte", "Görünmez", "40 piksel aşağıda"],
    "opacity: 0 öğeyi saydam yapar ama yerini korur. Odak alabilen bir öğeyse klavyeyle de hâlâ ulaşılır.",
    "B paragrafı nerede durur?",
  ),
  t(
    "dikey-orta",
    "w23-flex-hizalama",
    "Orta",
    `
<div class="k"><b>A</b></div>

.k { display: flex; align-items: center; height: 100px; }
b { height: 20px; }`,
    ["40 piksel", "0", "50 piksel", "80 piksel"],
    "Yan eksende boş kalan 80 piksel iki yana eşit bölünür. Öğenin üstünde 40 piksel kalır.",
    "A'nın üstünde kaç piksel boşluk vardır?",
  ),
  t(
    "orana-gore-pay",
    "w23-flex-paylasim",
    "Zor",
    `
<div class="k"><i class="a"></i><i class="b"></i></div>

.k { display: flex; width: 400px; height: 10px; }
.a { flex: 1; }
.b { flex: 3; }`,
    ["300 piksel", "200 piksel", "100 piksel", "133 piksel"],
    "flex: 1 ve flex: 3 taban genişliği 0 yapar. 400 piksel dört paya bölünür; b üç pay alır.",
    "b kaç piksel genişliktedir?",
  ),
  t(
    "fr-kalani",
    "w23-grid-sutunlari",
    "Orta",
    `
<div class="k"><i></i><i class="b"></i></div>

.k {
  display: grid;
  grid-template-columns: 100px 1fr;
  width: 500px;
  gap: 20px;
}`,
    ["380 piksel", "400 piksel", "250 piksel", "500 piksel"],
    "1fr kalan alanı alır. 500 pikselden 100 piksellik sütun ve 20 piksellik boşluk çıkarılır.",
    "İkinci sütun kaç piksel genişliktedir?",
  ),
  t(
    "eksi-cizgi",
    "w23-grid-yerlestirme",
    "Zor",
    `
<div class="k"><i class="a"></i></div>

.k {
  display: grid;
  grid-template-columns: repeat(4, 50px);
  width: 200px;
}
.a { grid-column: 2 / -1; height: 10px; }`,
    ["150 piksel", "100 piksel", "200 piksel", "50 piksel"],
    "-1 son çizgidir. Dört sütunda beş çizgi vardır; 2'den 5'e üç sütun kaplanır.",
    "Öğe kaç piksel genişliktedir?",
  ),
  t(
    "son-kare-kalir",
    "w25-animasyonlar",
    "Orta",
    `
<div class="k"></div>

@keyframes git { to { margin-left: 200px; } }
.k { width: 20px; height: 20px; animation: git 1ms; }`,
    [
      "Başladığı yerde",
      "200 piksel sağda",
      "Ekran dışında",
      "100 piksel sağda",
    ],
    "Animasyon bitince öğe kendi stiline döner. Son karede kalması için animation-fill-mode: forwards gerekir.",
    "Animasyon bittikten sonra kutu nerededir?",
  ),
  t(
    "esnek-taban",
    "w25-erisilebilir-css",
    "Orta",
    `
<p>Metin</p>

html { font-size: 125%; }
p { font-size: 1.2rem; }`,
    ["24 piksel", "19.2 piksel", "20 piksel", "12 piksel"],
    "Kök yazı 16 pikselin yüzde 125'idir: 20 piksel. 1.2rem bunun 1,2 katı olur ve kullanıcı ayarıyla birlikte büyür.",
    "Paragrafın yazı boyu kaç pikseldir?",
  ),
];
