/** JavaScript uygulamalı çalışmaları, ikinci bölüm (0.9.5): form, quiz, geri sayım, harcama ve arama. */
import { kod, type Uygulama } from "./tip.ts";

const FORM_HTML =
  '<form>\n  <label for="ad">Ad</label>\n  <input id="ad">\n  <p id="ad-hata" role="alert"></p>\n  <label for="yas">Yaş</label>\n  <input id="yas">\n  <p id="yas-hata" role="alert"></p>\n  <button>Kaydol</button>\n</form>\n<p id="sonuc" role="status"></p>';
const FORM_YARDIM = [
  "const $ = (s) => document.querySelector(s);",
  "const gonder = (ad, yas) => { $('#ad').value = ad; $('#yas').value = yas; $('form button').click(); return [$('#ad-hata').textContent, $('#yas-hata').textContent, $('#sonuc').textContent]; };",
];
const ARAMA_HTML =
  '<label for="ara">Şehir ara</label>\n<input id="ara">\n<p id="durum" role="status"></p>\n<ul id="liste"></ul>';
const SAYAC_HTML =
  '<p id="kalan" role="timer">00:00</p>\n<button id="basla">Başlat</button>\n<button id="dur">Durdur</button>';

export const JS_2: Uygulama[] = [
  {
    id: "javascript.uygulama.form-dogrulama",
    ad: "Kayıt formu doğrulama",
    sure: "30–40 dakika",
    senaryo:
      "Spor kulübünün kayıt formu boş adla ve “on” yazılmış yaşla da gönderilebiliyor. Kullanıcıya neyi düzelteceğini ilgili alanın altında söyleyen bir doğrulama ekleyeceksin.",
    hedefler: [
      "Formun gönderimini yönetmek",
      "Her alan için ayrı ve anlaşılır ileti yazmak",
      "Düzeltilen alanın eski iletisini kaldırmak",
    ],
    dersler: [
      ["javascript.j08-formlar", "Form işlemleri"],
      ["javascript.j08-dom", "DOM"],
      ["javascript.j01-tur-donusumleri", "Tür dönüşümleri"],
    ],
    ornekler: [
      {
        ad: "Hatalı",
        giris: "Ad: (boş)\nYaş: on",
        cikis: "Adını yaz.\nYaşını rakamla yaz.",
      },
      { ad: "Doğru", giris: "Ad: Ada\nYaş: 20", cikis: "Hoş geldin Ada!" },
    ],
    adimlar: [
      {
        ad: "Kuralları yaz",
        gorev:
          "dogrula(ad, yas) { ad: '', yas: '' } biçiminde iletiler döndürsün; sorun yoksa ileti boş metin olsun.",
        ipuclari: [
          "Boşlukları kırptıktan sonra denetle.",
          "Yaş için önce biçimi (yalnız rakam), sonra 7–99 aralığını denetle.",
        ],
      },
      {
        ad: "Göster",
        gorev: "Form gönderilince iletileri #ad-hata ve #yas-hata içine yaz.",
        ipuclari: ["Boş ileti yazmak eski hatayı da siler."],
      },
      {
        ad: "Karşıla",
        gorev:
          "Hata yoksa #sonuc içinde “Hoş geldin Ada!” yaz; hata varsa #sonuc boş kalsın.",
        ipuclari: ["İki ileti de boş mu?"],
      },
    ],
    baslangic: kod(`
function dogrula(ad, yas) {
  // Kurallar: ad boş olamaz. Yaş rakamla yazılır ve 7 ile 99 arasındadır.
  return { ad: '', yas: '' };
}

document.querySelector('form').addEventListener('submit', (olay) => {
  olay.preventDefault();
  // Alanları oku, iletileri göster.
});`),
    hatalar: [
      {
        hata: "Yaş boşken 0 sayılıyor",
        neden: "Number('') 0 verir. Önce biçimi denetle.",
      },
      {
        hata: "Düzeltince eski hata kalıyor",
        neden:
          "İleti yalnız hata varken yazılmış. Her gönderimde ikisini de yaz.",
      },
    ],
    sinirlar: [
      "Yaş 7 ve 99 (geçerli)",
      "Yaş 6, 100, 12.5 ve boş",
      "Yalnız boşluktan oluşan ad",
    ],
    cozum: kod(`
function dogrula(ad, yas) {
  const hata = { ad: '', yas: '' };
  if (!ad.trim()) hata.ad = 'Adını yaz.';
  if (!/^\\d+$/.test(yas.trim())) hata.yas = 'Yaşını rakamla yaz.';
  else if (Number(yas) < 7 || Number(yas) > 99) hata.yas = 'Yaş 7 ile 99 arasında olmalı.';
  return hata;
}

const sec = (s) => document.querySelector(s);
sec('form').addEventListener('submit', (olay) => {
  olay.preventDefault();
  const ad = sec('#ad').value.trim();
  const hata = dogrula(ad, sec('#yas').value);
  sec('#ad-hata').textContent = hata.ad;
  sec('#yas-hata').textContent = hata.yas;
  sec('#sonuc').textContent = hata.ad || hata.yas ? '' : \`Hoş geldin \${ad}!\`;
});`),
    alternatif: {
      ad: "Kuralları veri olarak yazmak",
      kod: kod(`
const KURALLAR = {
  ad: [[(d) => d !== '', 'Adını yaz.']],
  yas: [
    [(d) => /^\\d+$/.test(d), 'Yaşını rakamla yaz.'],
    [(d) => Number(d) >= 7 && Number(d) <= 99, 'Yaş 7 ile 99 arasında olmalı.'],
  ],
};
const ilkHata = (alan, deger) =>
  KURALLAR[alan].find(([uygun]) => !uygun(deger.trim()))?.[1] ?? '';
const dogrula = (ad, yas) => ({ ad: ilkHata('ad', ad), yas: ilkHata('yas', yas) });

document.querySelector('form').addEventListener('submit', (olay) => {
  olay.preventDefault();
  let temiz = true;
  for (const alan of Object.keys(KURALLAR)) {
    const ileti = ilkHata(alan, document.querySelector('#' + alan).value);
    document.querySelector('#' + alan + '-hata').textContent = ileti;
    if (ileti) temiz = false;
  }
  const ad = document.querySelector('#ad').value.trim();
  document.querySelector('#sonuc').textContent = temiz ? 'Hoş geldin ' + ad + '!' : '';
});`),
      fark: "Yeni alan eklemek yalnız KURALLAR nesnesine satır eklemektir. İki alanlık formda ilk yol daha kısadır.",
    },
    oz: [
      "İleti kullanıcıya ne yapacağını söylüyor mu, yoksa yalnız “hatalı” mı diyor?",
      "Aynı kuralları sunucuda da uygulamak neden gerekir?",
      "Sınır değerlerin ikisini de denedim mi?",
    ],
    sinamalar: [
      {
        id: "kural",
        title: "Kurallar",
        group: "Doğrulama",
        html: FORM_HTML,
        requirements: ["u"],
        hazirlik: ["const y = (v) => dogrula('Ada', v).yas;"],
        bekle: [
          ["Boş ad", "dogrula('  ', '20').ad", "Adını yaz."],
          ["7 ve 99", "[y('7'), y('99')]", ["", ""]],
          [
            "6 ve 100",
            "[y('6'), y('100')]",
            ["Yaş 7 ile 99 arasında olmalı.", "Yaş 7 ile 99 arasında olmalı."],
          ],
          [
            "Boş, on, 12.5",
            "[y(''), y('on'), y('12.5')]",
            [
              "Yaşını rakamla yaz.",
              "Yaşını rakamla yaz.",
              "Yaşını rakamla yaz.",
            ],
          ],
        ],
      },
      {
        id: "sayfa",
        title: "İletiler sayfada",
        group: "Sayfa",
        html: FORM_HTML,
        requirements: ["u"],
        hazirlik: [
          ...FORM_YARDIM,
          "const once = gonder('', 'on'); const sonra = gonder(' Ada ', '20'); const yine = gonder('Ada', '5');",
        ],
        bekle: [
          [
            "Hatalı gönderim",
            "once",
            ["Adını yaz.", "Yaşını rakamla yaz.", ""],
          ],
          ["Düzeltince", "sonra", ["", "", "Hoş geldin Ada!"]],
          ["Yeniden hatalı", "yine", ["", "Yaş 7 ile 99 arasında olmalı.", ""]],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.kelime-quiz",
    ad: "Kelime quizi",
    sure: "25–35 dakika",
    senaryo:
      "İngilizce kursu kelime tekrarı için kısa bir quiz istiyor. Öğrenci “ Elma” ya da “ELMA” yazınca da doğru sayılmalı; quiz bitince yanlış kelimeler yeniden sorulmak üzere listelenmeli.",
    hedefler: [
      "Yanıtı karşılaştırmadan önce düzenlemek",
      "Closure ile durumu gizli tutmak",
      "Yanlışları tekrar için ayırmak",
    ],
    dersler: [
      ["javascript.j04-closure", "Closure"],
      ["javascript.j07-metin-islemleri", "Metin işlemleri"],
      ["javascript.j05-dizi-metotlari", "Dizi metotları"],
    ],
    ornekler: [
      {
        ad: "Üç kelime",
        giris: "apple → ELMA\nbook → defter\npen → kalem",
        cikis: "Doğru\nYanlış: kitap\nDoğru\n2/3 doğru. Tekrar et: book",
      },
    ],
    adimlar: [
      {
        ad: "Karşılaştır",
        gorev:
          "ayni(a, b): baştaki ve sondaki boşluğu ve büyük-küçük harfi yok say; Türkçe harfleri doğru çevir.",
        ipuclari: ["toLocaleLowerCase('tr')"],
      },
      {
        ad: "Quizi kur",
        gorev:
          "quizKur(kelimeler) { sor, yanitla, ozet } içeren bir nesne döndürsün. sor() sıradaki İngilizce kelimeyi ya da null, yanitla(metin) “Doğru” ya da “Yanlış: kitap” döndürsün.",
        ipuclari: [
          "Sıra ve yanlışlar fonksiyonun içindeki değişkenlerde dursun.",
        ],
      },
      {
        ad: "Özet",
        gorev:
          "ozet(): “2/3 doğru. Tekrar et: book”. Yanlış yoksa “3/3 doğru.”",
        ipuclari: ["join(', ')"],
      },
    ],
    baslangic: kod(`
const kelimeler = [
  ['apple', 'elma'],
  ['book', 'kitap'],
  ['pen', 'kalem'],
];

function ayni(a, b) {
  return a === b;
}

function quizKur(liste) {
  return {
    sor: () => null,
    yanitla: (metin) => '',
    ozet: () => '',
  };
}

const q = quizKur(kelimeler);
console.log(q.sor());`),
    hatalar: [
      {
        hata: "“ISI” ile “ısı” eşleşmiyor",
        neden:
          "toLowerCase I harfini i yapar. Türkçe için toLocaleLowerCase('tr') gerekir.",
      },
      {
        hata: "İki quiz birbirinin sırasını bozuyor",
        neden: "Sıra değişkeni fonksiyonun dışında tanımlanmış.",
      },
    ],
    sinirlar: [
      "Aynı anda iki quiz",
      "Quiz bittikten sonra sor()",
      "Türkçe büyük harf",
    ],
    cozum: kod(`
const sade = (s) => s.trim().toLocaleLowerCase('tr');
const ayni = (a, b) => sade(a) === sade(b);

function quizKur(liste) {
  let sira = 0;
  const yanlis = [];
  return {
    sor: () => liste[sira]?.[0] ?? null,
    yanitla(metin) {
      const [soru, cevap] = liste[sira++];
      if (ayni(metin, cevap)) return 'Doğru';
      yanlis.push(soru);
      return 'Yanlış: ' + cevap;
    },
    ozet() {
      const dogru = sira - yanlis.length;
      const tekrar = yanlis.length ? ' Tekrar et: ' + yanlis.join(', ') : '';
      return \`\${dogru}/\${liste.length} doğru.\${tekrar}\`;
    },
  };
}`),
    alternatif: {
      ad: "Sınıf ile",
      kod: kod(`
const ayni = (a, b) => a.trim().localeCompare(b.trim(), 'tr', { sensitivity: 'accent' }) === 0;

class Quiz {
  #liste;
  #yanitlar = [];
  constructor(liste) {
    this.#liste = liste;
  }
  sor() {
    return this.#liste[this.#yanitlar.length]?.[0] ?? null;
  }
  yanitla(metin) {
    const [, cevap] = this.#liste[this.#yanitlar.length];
    const dogru = ayni(metin, cevap);
    this.#yanitlar.push(dogru);
    return dogru ? 'Doğru' : 'Yanlış: ' + cevap;
  }
  ozet() {
    const yanlis = this.#liste.filter((_, i) => this.#yanitlar[i] === false).map(([s]) => s);
    const dogru = this.#yanitlar.filter(Boolean).length;
    return dogru + '/' + this.#liste.length + ' doğru.' + (yanlis.length ? ' Tekrar et: ' + yanlis.join(', ') : '');
  }
}
const quizKur = (liste) => new Quiz(liste);`),
      fark: "Gizli alanlar closure ile aynı korumayı sağlar. Metotlar bütün örneklerde ortaktır; yüzlerce quiz oluşturulacaksa daha az bellek kullanır.",
    },
    oz: [
      "Durumu dışarıdan bozmak mümkün mü?",
      "Yakın ama yanlış yazımı (“elmaa”) nasıl ele almak isterdim?",
      "Yanlış kelimelerle yeni quiz kurmak için ne eklerdim?",
    ],
    sinamalar: [
      {
        id: "ayni",
        title: "Yanıt karşılaştırma",
        group: "Karşılaştırma",
        requirements: ["u"],
        bekle: [
          ["' ELMA ' ve 'elma'", "ayni(' ELMA ', 'elma')", true],
          ["'ISI' ve 'ısı'", "ayni('ISI', 'ısı')", true],
          ["'elma' ve 'armut'", "ayni('elma', 'armut')", false],
        ],
      },
      {
        id: "akis",
        title: "Baştan sona quiz",
        group: "Akış",
        requirements: ["u"],
        hazirlik: [
          "const k = [['apple', 'elma'], ['book', 'kitap'], ['pen', 'kalem']];",
          "const a = quizKur(k); const b = quizKur(k);",
          "const l = [a.sor(), a.yanitla('ELMA'), a.sor(), a.yanitla('defter'), a.yanitla('kalem'), a.sor()];",
        ],
        bekle: [
          [
            "Sırayla",
            "l",
            ["apple", "Doğru", "book", "Yanlış: kitap", "Doğru", null],
          ],
          ["Özet", "a.ozet()", "2/3 doğru. Tekrar et: book"],
          ["İkinci quiz etkilenmedi", "b.sor()", "apple"],
          [
            "Hepsi doğru",
            "(b.yanitla('elma'), b.yanitla('kitap'), b.yanitla('kalem'), b.ozet())",
            "3/3 doğru.",
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.geri-sayim",
    ad: "Geri sayım sayacı",
    sure: "30–40 dakika",
    senaryo:
      "Sınav salonundaki ekran için geri sayım yapıyorsun. Başlat’a iki kez basılınca sayaç iki kat hızlı akıyor; durdurunca da bazen devam ediyor. Bu iki hatayı baştan önleyen bir sayaç yaz.",
    hedefler: [
      "setInterval’ı tek kopya çalıştırmak",
      "Süreyi dakika ve saniye olarak yazmak",
      "Bitince kendiliğinden durmak",
    ],
    dersler: [
      ["javascript.j09-asenkron", "Asenkron kod ve zamanlayıcılar"],
      ["javascript.j08-olaylar", "Olaylar"],
      ["javascript.j07-metin-islemleri", "Metin işlemleri"],
    ],
    ornekler: [
      {
        ad: "3 saniye",
        giris: "say(3), Başlat",
        cikis: "00:03\n00:02\n00:01\nSüre doldu",
      },
    ],
    adimlar: [
      {
        ad: "Süreyi yaz",
        gorev: "bicim(saniye) 75 için '01:15' döndürsün.",
        ipuclari: [
          "Dakika için 60’a böl ve aşağı yuvarla, saniye için %.",
          "padStart(2, '0')",
        ],
      },
      {
        ad: "Kur",
        gorev:
          "say(saniye) süreyi ayarlayıp #kalan içine yazsın; sayaç başlamasın.",
        ipuclari: ["Kalan süreyi tek değişkende tut."],
      },
      {
        ad: "Başlat ve durdur",
        gorev:
          "Başlat her saniye bir azaltsın; 0 olunca dursun ve “Süre doldu” yazsın. İkinci kez basmak hızlandırmasın. Durdur, kalan süreyi korusun.",
        ipuclari: [
          "Zamanlayıcı numarasını sakla; varsa yenisini kurma.",
          "Durdururken numarayı null yap ki yeniden başlatılabilsin.",
        ],
      },
    ],
    baslangic: kod(`
let kalan = 0;

function bicim(saniye) {
  return String(saniye);
}

function say(saniye) {
  kalan = saniye;
}

document.querySelector('#basla').addEventListener('click', () => {
  setInterval(() => {
    kalan--;
  }, 1000);
});

say(75);`),
    hatalar: [
      {
        hata: "İki kez basınca hızlanıyor",
        neden:
          "Her tıklama yeni bir zamanlayıcı kurar; ikisi birlikte azaltır.",
      },
      {
        hata: "Sayaç eksiye iniyor",
        neden: "0 denetimi yapılmamış ya da zamanlayıcı durdurulmamış.",
      },
    ],
    sinirlar: [
      "Başlat’a iki kez basmak",
      "Durdurup yeniden başlatmak",
      "say(0)",
    ],
    cozum: kod(`
const yazi = document.querySelector('#kalan');
let kalan = 0;
let no = null;

function bicim(saniye) {
  const iki = (n) => String(n).padStart(2, '0');
  return iki(Math.floor(saniye / 60)) + ':' + iki(saniye % 60);
}

function dur() {
  clearInterval(no);
  no = null;
}

function say(saniye) {
  dur();
  kalan = saniye;
  yazi.textContent = bicim(kalan);
}

function basla() {
  if (no !== null || kalan <= 0) return;
  no = setInterval(() => {
    kalan--;
    yazi.textContent = kalan ? bicim(kalan) : 'Süre doldu';
    if (!kalan) dur();
  }, 1000);
}

document.querySelector('#basla').addEventListener('click', basla);
document.querySelector('#dur').addEventListener('click', dur);
say(75);`),
    alternatif: {
      ad: "Bitiş zamanını saklamak",
      kod: kod(`
const yazi = document.querySelector('#kalan');
let kalan = 0;
let bitis = null;
let no;

const bicim = (s) =>
  String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

function goster() {
  yazi.textContent = kalan ? bicim(kalan) : 'Süre doldu';
}
function adim() {
  if (bitis === null) return;
  kalan = Math.max(0, Math.round((bitis - Date.now()) / 1000));
  goster();
  if (kalan) no = setTimeout(adim, 1000);
  else bitis = null;
}
function say(saniye) {
  clearTimeout(no);
  bitis = null;
  kalan = saniye;
  yazi.textContent = bicim(saniye);
}

document.querySelector('#basla').addEventListener('click', () => {
  if (bitis !== null || !kalan) return;
  bitis = Date.now() + kalan * 1000;
  no = setTimeout(adim, 1000);
});
document.querySelector('#dur').addEventListener('click', () => {
  clearTimeout(no);
  bitis = null;
});
say(75);`),
      fark: "Zamanlayıcı gecikse bile kalan süre saatten hesaplanır; uzun sayımlarda kayma olmaz. Arka plandaki sekmelerde zamanlayıcılar yavaşladığı için gerçek uygulamada bu yol daha doğrudur.",
    },
    oz: [
      "Zamanlayıcının numarasını nerede sakladım?",
      "Durdurup başlatınca süre baştan mı alıyor?",
      "Sekme arka plandayken sayaç kayar mı?",
    ],
    sinamalar: [
      {
        id: "bicim",
        title: "Süre yazımı",
        group: "Yazım",
        html: SAYAC_HTML,
        requirements: ["u"],
        bekle: [
          ["75", "bicim(75)", "01:15"],
          ["9", "bicim(9)", "00:09"],
          ["600", "bicim(600)", "10:00"],
        ],
      },
      {
        id: "akis",
        title: "İki kez Başlat, sonuna kadar",
        group: "Sayım",
        html: SAYAC_HTML,
        requirements: ["u"],
        hazirlik: [
          "const y = () => document.querySelector('#kalan').textContent;",
          "const bekle = (ms) => new Promise((r) => setTimeout(r, ms));",
          "say(3); const l = [y()];",
          "document.querySelector('#basla').click(); document.querySelector('#basla').click();",
          "await bekle(1500); l.push(y()); await bekle(1000); l.push(y()); await bekle(3000); l.push(y());",
        ],
        bekle: [["Yazılar", "l", ["00:03", "00:02", "00:01", "Süre doldu"]]],
      },
      {
        id: "dur",
        title: "Durdur ve sürdür",
        group: "Sayım",
        html: SAYAC_HTML,
        requirements: ["u"],
        hazirlik: [
          "const y = () => document.querySelector('#kalan').textContent;",
          "const bekle = (ms) => new Promise((r) => setTimeout(r, ms));",
          "const bas = (s) => document.querySelector(s).click();",
          "say(10); bas('#basla'); await bekle(2500); bas('#dur'); await bekle(5000); const durdu = y(); bas('#basla'); await bekle(1500);",
        ],
        bekle: [
          ["Durunca", "durdu", "00:08"],
          ["Sürünce", "y()", "00:07"],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.harcama-ozeti",
    ad: "Aylık harcama özeti",
    sure: "25–35 dakika",
    senaryo:
      "Bankanın dökümünü kopyaladın: her satırda tarih, açıklama ve tutar var, bazı satırlar bozuk. Bütçe aşımını görmek için ay ay toplam çıkaracaksın.",
    hedefler: [
      "Çok satırlı metni kayda çevirmek",
      "Bozuk satırı sayıp atlamak",
      "Anahtara göre toplamak",
    ],
    dersler: [
      ["javascript.j06-nesneler", "Nesneler"],
      ["javascript.j07-metin-islemleri", "Metin işlemleri"],
      ["javascript.j05-map-filter-reduce", "map, filter ve reduce"],
    ],
    ornekler: [
      {
        ad: "Dört satır",
        giris:
          "2026-11-28;Market;210,50\n2026-12-01;Kira;9000\nbozuk satır\n2026-12-03;Market;320",
        cikis: "{ aylar: { '2026-11': 210.5, '2026-12': 9320 }, atlanan: 1 }",
      },
    ],
    adimlar: [
      {
        ad: "Satırları çöz",
        gorev:
          "Metni satırlara, satırı ; ile üç alana böl. Boş satırları yok say.",
        ipuclari: ["split('\\n') ve split(';')"],
      },
      {
        ad: "Doğrula",
        gorev:
          "Tarih 2026-12-01 biçiminde, tutar pozitif sayı değilse satırı atla ve say. Virgül ondalık ayırıcıdır.",
        ipuclari: [
          "Number('210,50') NaN verir; önce virgülü noktaya çevir.",
          "/^\\d{4}-\\d{2}-\\d{2}$/",
        ],
      },
      {
        ad: "Topla",
        gorev:
          "ozetle(metin) { aylar, atlanan } döndürsün. Aylar 'yıl-ay' anahtarıyla toplanır.",
        ipuclari: ["slice(0, 7) tarihin yıl-ay bölümünü verir."],
      },
    ],
    baslangic: kod(`
const dokum = \`2026-11-28;Market;210,50
2026-12-01;Kira;9000
bozuk satır
2026-12-03;Market;320\`;

function ozetle(metin) {
  return { aylar: {}, atlanan: 0 };
}

console.log(ozetle(dokum));`),
    hatalar: [
      {
        hata: "Ay toplamı NaN",
        neden:
          "İlk karşılaşmada aylar[ay] undefined; undefined + sayı NaN verir. ?? 0 kullan.",
      },
      {
        hata: "Virgüllü tutar atlanıyor",
        neden: "Number virgülü ondalık ayırıcı saymaz.",
      },
    ],
    sinirlar: ["Boş metin", "Sondaki boş satır", "Eksi tutar"],
    cozum: kod(`
function ozetle(metin) {
  const aylar = {};
  let atlanan = 0;
  for (const satir of metin.split('\\n')) {
    if (!satir.trim()) continue;
    const [tarih = '', , tutarMetni = ''] = satir.split(';').map((s) => s.trim());
    const tutar = Number(tutarMetni.replace(',', '.'));
    if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(tarih) || !(tutar > 0)) {
      atlanan++;
      continue;
    }
    const ay = tarih.slice(0, 7);
    aylar[ay] = (aylar[ay] ?? 0) + tutar;
  }
  return { aylar, atlanan };
}`),
    alternatif: {
      ad: "Tek düzenli ifadeyle",
      kod: kod(`
function ozetle(metin) {
  const satirlar = metin.split('\\n').filter((s) => s.trim());
  const uyan = satirlar
    .map((s) => /^\\s*(\\d{4}-\\d{2})-\\d{2}\\s*;[^;]*;\\s*(\\d+(?:[.,]\\d+)?)\\s*$/.exec(s))
    .filter((p) => p && parseFloat(p[2]) > 0);
  const aylar = uyan.reduce((t, [, ay, tutar]) => {
    t[ay] = (t[ay] ?? 0) + Number(tutar.replace(',', '.'));
    return t;
  }, {});
  return { aylar, atlanan: satirlar.length - uyan.length };
}`),
      fark: "Biçim tek kalıpta toplanır; bozuk satır sayısı çıkarmayla bulunur. Kalıp uyuşmayınca hangi alanın bozuk olduğunu söylemek zorlaşır.",
    },
    oz: [
      "Atlanan satırı kullanıcıya bildirmek neden önemli?",
      "Açıklamada ; olsaydı ne olurdu?",
      "Tutarları kuruşla tutmak ne zaman gerekli olur?",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Örnek döküm",
        group: "Örnek",
        requirements: ["u"],
        hazirlik: [
          "const r = ozetle('2026-11-28;Market;210,50\\n2026-12-01;Kira;9000\\nbozuk satır\\n2026-12-03;Market;320');",
        ],
        bekle: [
          ["Aylar", "r.aylar", { "2026-11": 210.5, "2026-12": 9320 }],
          ["Atlanan", "r.atlanan", 1],
        ],
      },
      {
        id: "sinir",
        title: "Boş ve bozuk satırlar",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Boş metin", "ozetle('')", { aylar: {}, atlanan: 0 }],
          ["Sonda boş satır", "ozetle('2026-01-05;A;5\\n\\n').atlanan", 0],
          [
            "Eksi, eksik ve harfli tutar",
            "ozetle('2026-01-05;A;-5\\n2026-01-05;A\\n2026-01-05;A;beş').atlanan",
            3,
          ],
          ["Kısa tarih", "ozetle('2026-1-5;A;5').atlanan", 1],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.sehir-arama",
    ad: "Yerel veriyle arama ekranı",
    sure: "30–40 dakika",
    senaryo:
      "Kargo görevlisi teslimat şehrini hızlıca bulmak istiyor. İnternet yokken de çalışan, yazdıkça daralan ve her tuşta değil kullanıcı durunca arayan bir ekran yapacaksın.",
    hedefler: [
      "Türkçe harflere uygun arama yapmak",
      "Aramayı kısa süre geciktirmek",
      "Boş ve çok sonuçlu durumu anlatmak",
    ],
    dersler: [
      ["javascript.j08-olaylar", "Olaylar"],
      ["javascript.j09-asenkron", "Asenkron kod ve zamanlayıcılar"],
      ["javascript.j07-metin-islemleri", "Metin işlemleri"],
    ],
    ornekler: [
      { ad: "“iz” yazıldı", giris: "iz", cikis: "2 şehir\n• İzmir\n• Denizli" },
      { ad: "Sonuç yok", giris: "xyz", cikis: "“xyz” bulunamadı" },
    ],
    adimlar: [
      {
        ad: "Ara",
        gorev:
          "ara(metin) eşleşen şehirleri döndürsün: önce aranan metinle başlayanlar, sonra içinde geçenler. En çok 5 sonuç. Boş metinde boş dizi.",
        ipuclari: [
          "İki ayrı filter ve birleştirme yeterli.",
          "İ ve ı için toLocaleLowerCase('tr').",
        ],
      },
      {
        ad: "Göster",
        gorev:
          "goster(metin) listeyi ve #durum yazısını yenilesin: “2 şehir”, “xyz bulunamadı” iletisi ya da boş aramada boş yazı.",
        ipuclari: ["replaceChildren listeyi tek adımda yeniler."],
      },
      {
        ad: "Beklet",
        gorev:
          "input olayında 200 ms bekle; yeni tuş gelirse eski beklemeyi iptal et.",
        ipuclari: ["clearTimeout ve setTimeout birlikte."],
      },
    ],
    baslangic: kod(`
const SEHIRLER = ['Ankara', 'Isparta', 'İzmir', 'Denizli', 'Iğdır', 'Adana', 'Antalya', 'Aydın', 'Amasya', 'Artvin', 'Kayseri'];

function ara(metin) {
  return SEHIRLER;
}

function goster(metin) {
  console.log(ara(metin));
}

const alan = document.querySelector('#ara');
alan.addEventListener('input', () => goster(alan.value));`),
    hatalar: [
      {
        hata: "“izmir” yazınca İzmir gelmiyor",
        neden: "toLowerCase İ harfini i ve ek bir nokta işaretine çevirir.",
      },
      {
        hata: "Bekletme çalışmıyor, her tuşta arıyor",
        neden: "Eski zamanlayıcı iptal edilmemiş.",
      },
    ],
    sinirlar: ["Boş arama", "Beşten çok sonuç", "Hızlı yazım"],
    cozum: kod(`
const SEHIRLER = ['Ankara', 'Isparta', 'İzmir', 'Denizli', 'Iğdır', 'Adana', 'Antalya', 'Aydın', 'Amasya', 'Artvin', 'Kayseri'];
const kucuk = (s) => s.toLocaleLowerCase('tr');

function ara(metin) {
  const q = kucuk(metin.trim());
  if (!q) return [];
  const uyan = SEHIRLER.filter((s) => kucuk(s).includes(q));
  const bas = uyan.filter((s) => kucuk(s).startsWith(q));
  return [...bas, ...uyan.filter((s) => !bas.includes(s))].slice(0, 5);
}

function goster(metin) {
  const l = ara(metin);
  document.querySelector('#liste').replaceChildren(
    ...l.map((s) => {
      const li = document.createElement('li');
      li.textContent = s;
      return li;
    }),
  );
  const q = metin.trim();
  document.querySelector('#durum').textContent =
    !q ? '' : l.length ? l.length + ' şehir' : \`“\${q}” bulunamadı\`;
}

const alan = document.querySelector('#ara');
let no;
alan.addEventListener('input', () => {
  clearTimeout(no);
  no = setTimeout(() => goster(alan.value), 200);
});`),
    alternatif: {
      ad: "Yeniden kullanılabilir bekletme",
      kod: kod(`
const SEHIRLER = ['Ankara', 'Isparta', 'İzmir', 'Denizli', 'Iğdır', 'Adana', 'Antalya', 'Aydın', 'Amasya', 'Artvin', 'Kayseri'];

function beklet(f, ms) {
  let no;
  return (...girdi) => {
    clearTimeout(no);
    no = setTimeout(() => f(...girdi), ms);
  };
}

function ara(metin) {
  const q = metin.trim().toLocaleLowerCase('tr');
  if (!q) return [];
  return SEHIRLER.map((s) => [s, s.toLocaleLowerCase('tr').indexOf(q)])
    .filter(([, yer]) => yer >= 0)
    .sort((a, b) => (a[1] > 0) - (b[1] > 0))
    .slice(0, 5)
    .map(([s]) => s);
}

function goster(metin) {
  const l = ara(metin);
  const ul = document.querySelector('#liste');
  ul.innerHTML = '';
  for (const s of l) {
    const li = document.createElement('li');
    li.textContent = s;
    ul.append(li);
  }
  let durum = l.length + ' şehir';
  if (!l.length) durum = metin.trim() ? '“' + metin.trim() + '” bulunamadı' : '';
  document.querySelector('#durum').textContent = durum;
}

const alan = document.querySelector('#ara');
alan.addEventListener('input', beklet(() => goster(alan.value), 200));`),
      fark: "beklet closure kullanır ve başka alanlarda da işe yarar. Sıralama kararlı olduğu için aynı gruptaki şehirler listedeki sırasını korur.",
    },
    oz: [
      "Neden her tuşta aramadım? Yerel veride gerçekten gerekli mi?",
      "Sonuç olmayınca kullanıcı ne yapacağını anlıyor mu?",
      "10.000 kayıtla ne değişirdi?",
    ],
    sinamalar: [
      {
        id: "ara",
        title: "Arama sırası ve sınırı",
        group: "Arama",
        html: ARAMA_HTML,
        requirements: ["u"],
        bekle: [
          ["iz", "ara('iz')", ["İzmir", "Denizli"]],
          ["ısp", "ara('ISP')", ["Isparta"]],
          ["En çok 5", "ara('a').length", 5],
          ["Boş", "ara('  ')", []],
        ],
      },
      {
        id: "goster",
        title: "Liste ve durum yazısı",
        group: "Görünüm",
        html: ARAMA_HTML,
        requirements: ["u"],
        hazirlik: [
          "const oku = (m) => { goster(m); return [document.querySelector('#durum').textContent, document.querySelectorAll('#liste li').length]; };",
        ],
        bekle: [
          ["iz", "oku('iz')", ["2 şehir", 2]],
          ["xyz", "oku('xyz')", ["“xyz” bulunamadı", 0]],
          ["Boş", "oku('')", ["", 0]],
        ],
      },
      {
        id: "beklet",
        title: "Hızlı yazımda tek arama",
        group: "Gecikme",
        html: ARAMA_HTML,
        requirements: ["u"],
        hazirlik: [
          "const a = document.querySelector('#ara'); const d = () => document.querySelector('#durum').textContent;",
          "const bekle = (ms) => new Promise((r) => setTimeout(r, ms));",
          "const yaz = (m) => { a.value = m; a.dispatchEvent(new Event('input', { bubbles: true })); };",
          "yaz('i'); await bekle(100); yaz('iz'); await bekle(150); const erken = d(); await bekle(100);",
        ],
        bekle: [
          ["150 ms sonra", "erken", ""],
          ["250 ms sonra", "d()", "2 şehir"],
        ],
      },
    ],
  },
];
