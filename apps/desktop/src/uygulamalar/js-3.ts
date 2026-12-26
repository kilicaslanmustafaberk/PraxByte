/** JavaScript uygulamalı çalışmaları, üçüncü bölüm (0.9.5): para üstü, parola, sözcük sayımı, sayfalama, yeniden deneme ve taslak. */
import { kod, type Uygulama } from "./tip.ts";

const SAYFA_HTML =
  '<ul id="liste"></ul>\n<button id="onceki">Önceki</button>\n<span id="bilgi" role="status"></span>\n<button id="sonraki">Sonraki</button>';
const TASLAK_HTML =
  '<label for="metin">Yorumun</label>\n<textarea id="metin"></textarea>\n<p id="sayi" role="status"></p>\n<button id="gonder">Gönder</button>';

export const JS_3: Uygulama[] = [
  {
    id: "javascript.uygulama.para-ustu",
    ad: "Kasada para üstü",
    sure: "15–25 dakika",
    senaryo:
      "Okul kantininin kasasında para üstü elle hesaplanıyor ve teneffüste hata çıkıyor. Program, para üstünü en az sayıda banknot ve madenî parayla vermenin yolunu yazacak.",
    hedefler: [
      "Tam bölme ve kalanla parçalara ayırmak",
      "Döngüde kalan tutarı izlemek",
      "Kuruşla çalışıp ondalık hatadan kaçınmak",
    ],
    dersler: [
      ["javascript.j02-operatorler", "Aritmetik ve atama"],
      ["javascript.j03-for", "for ve for...of"],
      ["javascript.j03-if-else", "if ve else"],
    ],
    ornekler: [
      {
        ad: "18,75 TL için 50 TL verildi",
        giris: "paraUstu(1875, 5000)",
        cikis: "['20 TL', '10 TL', '1 TL', '25 kuruş']",
      },
      {
        ad: "Para yetmiyor",
        giris: "paraUstu(1000, 500)",
        cikis: "'5 TL eksik'",
      },
    ],
    adimlar: [
      {
        ad: "Farkı bul",
        gorev:
          "Verilen paradan tutarı çıkar. Sonuç eksiyse “5 TL eksik” biçiminde bir ileti döndür.",
        ipuclari: [
          "Bütün tutarlar kuruştur: 5 TL = 500.",
          "Eksi farkın işaretini kaldırmak için başına - koy.",
        ],
      },
      {
        ad: "En büyükten başla",
        gorev:
          "PARALAR dizisini büyükten küçüğe gez. Kalan tutar paraya yetiyorsa onu listeye ekle.",
        ipuclari: [
          "Aynı paradan birden çok gerekebilir: while kullan.",
          "Her eklemede kalan tutardan o parayı düş.",
        ],
      },
      {
        ad: "Adını yaz",
        gorev: "500 için “5 TL”, 25 için “25 kuruş” yazan ad fonksiyonunu kur.",
        ipuclari: ["100 ve üstü liradır; 100'e böl."],
      },
    ],
    baslangic: kod(`
const PARALAR = [20000, 10000, 5000, 2000, 1000, 500, 100, 50, 25, 10, 5];

function ad(kurus) {
  return kurus + ' kuruş';
}

function paraUstu(tutar, verilen) {
  const kalan = verilen - tutar;
  return [ad(kalan)];
}

console.log(paraUstu(1875, 5000));`),
    hatalar: [
      {
        hata: "Aynı paradan yalnız bir tane veriyor",
        neden:
          "if bir kez bakar. Kalan yettiği sürece sürmek için while gerekir.",
      },
      {
        hata: "Sonunda 1 kuruş artıyor",
        neden:
          "Tutarlar ondalık lirayla hesaplanmış. 0.1 + 0.2 tam 0.3 etmez; kuruşla tam sayı kullan.",
      },
      {
        hata: "Program sonsuz döngüye giriyor",
        neden: "Kalan tutar döngünün içinde azaltılmamış.",
      },
    ],
    sinirlar: [
      "Tam para verilmesi",
      "Paranın yetmemesi",
      "Aynı paradan iki tane",
    ],
    cozum: kod(`
const PARALAR = [20000, 10000, 5000, 2000, 1000, 500, 100, 50, 25, 10, 5];

function ad(kurus) {
  return kurus >= 100 ? kurus / 100 + ' TL' : kurus + ' kuruş';
}

function paraUstu(tutar, verilen) {
  let kalan = verilen - tutar;
  if (kalan < 0) return ad(-kalan) + ' eksik';
  const sonuc = [];
  for (const para of PARALAR) {
    while (kalan >= para) {
      sonuc.push(ad(para));
      kalan -= para;
    }
  }
  return sonuc;
}`),
    alternatif: {
      ad: "Bölme ve kalanla",
      kod: kod(`
const PARALAR = [20000, 10000, 5000, 2000, 1000, 500, 100, 50, 25, 10, 5];
const ad = (kurus) => (kurus < 100 ? kurus + ' kuruş' : kurus / 100 + ' TL');

function paraUstu(tutar, verilen) {
  let kalan = verilen - tutar;
  if (kalan < 0) return ad(Math.abs(kalan)) + ' eksik';
  const sonuc = [];
  for (const para of PARALAR) {
    const adet = Math.floor(kalan / para);
    for (let i = 0; i < adet; i++) sonuc.push(ad(para));
    kalan %= para;
  }
  return sonuc;
}`),
      fark: "Kaç tane gerektiği tek bölmeyle bulunur. Adedi de yazdırmak istersen (“2 × 20 TL”) bu yol daha uygundur.",
    },
    oz: [
      "Neden lira yerine kuruşla hesapladım?",
      "Kasada 20 TL kalmasaydı program nasıl değişirdi?",
      "En büyükten başlamak her para takımında en az parayı verir mi? (İpucu: 25, 20 ve 5'lik takımda 40'ı dene.)",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Örnek alışveriş",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "31,25 TL",
            "paraUstu(1875, 5000)",
            ["20 TL", "10 TL", "1 TL", "25 kuruş"],
          ],
        ],
      },
      {
        id: "tekrar",
        title: "Aynı paradan birden çok",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["40 TL", "paraUstu(1000, 5000)", ["20 TL", "20 TL"]],
          [
            "4,20 TL",
            "paraUstu(580, 1000)",
            ["1 TL", "1 TL", "1 TL", "1 TL", "10 kuruş", "10 kuruş"],
          ],
        ],
      },
      {
        id: "sinir",
        title: "Tam para ve eksik para",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Tam para", "paraUstu(750, 750)", []],
          ["5 TL eksik", "paraUstu(1000, 500)", "5 TL eksik"],
          ["50 kuruş eksik", "paraUstu(1050, 1000)", "50 kuruş eksik"],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.parola-gucu",
    ad: "Parola gücü göstergesi",
    sure: "20–30 dakika",
    senaryo:
      "Bir üyelik sayfası parolayı reddediyor ama nedenini söylemiyor; kullanıcılar vazgeçiyor. Eksikleri tek tek yazan bir denetleyici hazırlayacaksın. Denemelerde kendi parolanı kullanma, uydurma metin yaz.",
    hedefler: [
      "Koşulları bir listede toplamak",
      "Metnin karakterlerini gezmek",
      "Hatayı değil, yapılacak işi söyleyen ileti yazmak",
    ],
    dersler: [
      ["javascript.j07-metin-islemleri", "Metin işlemleri"],
      ["javascript.j05-dizi-metotlari", "Dizi metotları"],
      ["javascript.j02-mantiksal", "Mantıksal işleçler"],
    ],
    ornekler: [
      {
        ad: "Kısa ve rakamsız",
        giris: "denetle('elma')",
        cikis:
          "{ duzey: 'zayıf', eksik: ['En az 12 karakter kullan', 'Bir rakam ekle', 'Bir büyük harf ekle'] }",
      },
      {
        ad: "Hepsi tamam",
        giris: "denetle('MaviKapi7bulut')",
        cikis: "{ duzey: 'güçlü', eksik: [] }",
      },
    ],
    adimlar: [
      {
        ad: "Uzunluk",
        gorev:
          "12 karakterden kısa metinde 'En az 12 karakter kullan' iletisini eksik dizisine ekle.",
        ipuclari: ["metin.length", "Uzunluk, güç için en önemli ölçüttür."],
      },
      {
        ad: "Rakam ve büyük harf",
        gorev:
          "Rakam yoksa 'Bir rakam ekle', büyük harf yoksa 'Bir büyük harf ekle' iletisini ekle. Türkçe harfler de sayılsın.",
        ipuclari: [
          "[...metin] karakterleri diziye çevirir; some ile ara.",
          "Bir karakter büyük harftir: küçüğünden farklıysa ve büyüğüyle aynıysa.",
        ],
      },
      {
        ad: "Düzey",
        gorev:
          "Eksik yoksa “güçlü”, bir eksik varsa “orta”, daha çoksa “zayıf” yaz.",
        ipuclari: ["eksik.length değerine bak."],
      },
    ],
    baslangic: kod(`
function denetle(metin) {
  const eksik = [];
  if (metin.length < 6) eksik.push('Geçersiz');
  return { duzey: 'güçlü', eksik };
}

console.log(denetle('elma'));
console.log(denetle('MaviKapi7bulut'));`),
    hatalar: [
      {
        hata: "“ŞEKERPARE123” büyük harf yok diyor",
        neden:
          "[A-Z] aralığı Ş, İ, Ğ gibi harfleri içermez. toLocaleUpperCase('tr') ile karşılaştır.",
      },
      {
        hata: "Rakamı büyük harf sanıyor",
        neden:
          "'7' büyüğe çevrilince yine '7' kalır. Küçüğünden farklı olduğuna da bakılmalı.",
      },
      {
        hata: "Boşluk rakam sayılıyor",
        neden:
          "Number(' ') sonucu 0'dır. Karakterin '0' ile '9' arasında olduğuna bak.",
      },
    ],
    sinirlar: ["Boş metin", "Türkçe büyük harf", "Yalnız rakam", "Boşluk"],
    cozum: kod(`
function denetle(metin) {
  const harfler = [...metin];
  const eksik = [];
  if (harfler.length < 12) eksik.push('En az 12 karakter kullan');
  if (!harfler.some((h) => h >= '0' && h <= '9')) eksik.push('Bir rakam ekle');
  const buyukMu = (h) =>
    h === h.toLocaleUpperCase('tr') && h !== h.toLocaleLowerCase('tr');
  if (!harfler.some(buyukMu)) eksik.push('Bir büyük harf ekle');
  const duzey = eksik.length === 0 ? 'güçlü' : eksik.length === 1 ? 'orta' : 'zayıf';
  return { duzey, eksik };
}`),
    alternatif: {
      ad: "Kuralları veri olarak tutmak",
      kod: kod(`
const KURALLAR = [
  ['En az 12 karakter kullan', (m) => m.length >= 12],
  ['Bir rakam ekle', (m) => /[0-9]/.test(m)],
  ['Bir büyük harf ekle', (m) => m !== m.toLocaleLowerCase('tr')],
];
const DUZEY = ['güçlü', 'orta'];

function denetle(metin) {
  const eksik = KURALLAR.filter(([, uygun]) => !uygun(metin)).map(([ileti]) => ileti);
  return { duzey: DUZEY[eksik.length] ?? 'zayıf', eksik };
}`),
      fark: "Yeni kural eklemek için yalnız listeye bir satır yazılır. Büyük harf sorusu da kısalır: metnin tamamı küçüğe çevrilince değişiyorsa içinde büyük harf vardır.",
    },
    oz: [
      "İletiler kullanıcıya ne yapacağını söylüyor mu?",
      "Bu ölçütleri geçen ama kolay tahmin edilen bir metin bulabilir miyim?",
      "Parolayı neden konsola yazmamalı ya da saklamamalıyım?",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Zayıf ve güçlü örnek",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "elma",
            "denetle('elma')",
            {
              duzey: "zayıf",
              eksik: [
                "En az 12 karakter kullan",
                "Bir rakam ekle",
                "Bir büyük harf ekle",
              ],
            },
          ],
          [
            "MaviKapi7bulut",
            "denetle('MaviKapi7bulut')",
            { duzey: "güçlü", eksik: [] },
          ],
        ],
      },
      {
        id: "turkce",
        title: "Türkçe büyük harf",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Yalnız Ş büyük", "denetle('Şekerpare123').eksik", []],
          [
            "Büyük harf yok",
            "denetle('şekerpare123')",
            { duzey: "orta", eksik: ["Bir büyük harf ekle"] },
          ],
        ],
      },
      {
        id: "sinir",
        title: "Boş metin, rakam ve boşluk",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Boş", "denetle('').eksik.length", 3],
          [
            "Yalnız rakam",
            "denetle('123456789012').eksik",
            ["Bir büyük harf ekle"],
          ],
          [
            "Boşluk rakam değildir",
            "denetle('Mavi kapi bulut').eksik",
            ["Bir rakam ekle"],
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.sozcuk-sayimi",
    ad: "Metinde en çok geçen sözcükler",
    sure: "25–35 dakika",
    senaryo:
      "Edebiyat kulübü, bir şiirde hangi sözcüklerin öne çıktığını görmek istiyor. Metni sözcüklere ayırıp sayacak ve en çok geçenleri sıralayacaksın.",
    hedefler: [
      "Metni noktalama işaretlerinden temizlemek",
      "Nesne ya da Map ile saymak",
      "Eşit sayıda alfabeye göre sıralamak",
    ],
    dersler: [
      ["javascript.j06-nesneler", "Nesneler"],
      ["javascript.j05-siralama", "Sıralama"],
      ["javascript.j07-metin-islemleri", "Metin işlemleri"],
    ],
    ornekler: [
      {
        ad: "Üç sözcük",
        giris: "enCok('Kuş uçtu. Kuş kondu, dal eğildi; kuş sustu.', 2)",
        cikis: "[['kuş', 3], ['dal', 1]]",
      },
    ],
    adimlar: [
      {
        ad: "Sözcüklere ayır",
        gorev:
          "sozcukler(metin) küçük harfli sözcük dizisi döndürsün. Noktalama işaretleri sözcüğe yapışmasın.",
        ipuclari: [
          "metin.match(/\\p{L}+/gu) art arda gelen harfleri bulur.",
          "match hiç bulamazsa null verir; ?? [] ekle.",
        ],
      },
      {
        ad: "Say",
        gorev: "Her sözcüğün kaç kez geçtiğini topla.",
        ipuclari: [
          "say.set(s, (say.get(s) ?? 0) + 1)",
          "Düz nesne de olur ama “constructor” gibi adlarda şaşırtabilir; Map güvenlidir.",
        ],
      },
      {
        ad: "Sırala",
        gorev:
          "Önce sayıya göre büyükten küçüğe, eşitse alfabeye göre sırala ve ilk n çifti döndür.",
        ipuclari: [
          "b[1] - a[1] || a[0].localeCompare(b[0], 'tr')",
          "slice(0, n) ile kes.",
        ],
      },
    ],
    baslangic: kod(`
function sozcukler(metin) {
  return metin.split(' ');
}

function enCok(metin, n) {
  const say = new Map();
  for (const s of sozcukler(metin)) {
    say.set(s, 1);
  }
  return [...say];
}

console.log(enCok('Kuş uçtu. Kuş kondu, dal eğildi; kuş sustu.', 2));`),
    hatalar: [
      {
        hata: "“kuş” ile “kuş,” ayrı sayılıyor",
        neden: "Yalnız boşluktan bölünmüş; virgül sözcüğe yapışık kalmış.",
      },
      {
        hata: "“Işık” ile “ışık” ayrı sayılıyor",
        neden:
          "toLowerCase I harfini i yapar. Türkçe için toLocaleLowerCase('tr') kullan.",
      },
      {
        hata: "Boş metinde hata oluşuyor",
        neden: "match sonuç bulamayınca boş dizi değil null verir.",
      },
    ],
    sinirlar: [
      "Boş metin",
      "Eşit sayılar",
      "I ve İ harfleri",
      "“constructor” sözcüğü",
    ],
    cozum: kod(`
function sozcukler(metin) {
  return metin.toLocaleLowerCase('tr').match(/\\p{L}+/gu) ?? [];
}

function enCok(metin, n) {
  const say = new Map();
  for (const s of sozcukler(metin)) {
    say.set(s, (say.get(s) ?? 0) + 1);
  }
  return [...say]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))
    .slice(0, n);
}`),
    alternatif: {
      ad: "Önce sıralayıp yan yana saymak",
      kod: kod(`
function sozcukler(metin) {
  return metin
    .toLocaleLowerCase('tr')
    .split(/[^\\p{L}]+/u)
    .filter(Boolean);
}

function enCok(metin, n) {
  const ciftler = [];
  for (const s of sozcukler(metin).sort((a, b) => a.localeCompare(b, 'tr'))) {
    const son = ciftler.at(-1);
    if (son && son[0] === s) son[1]++;
    else ciftler.push([s, 1]);
  }
  return ciftler.sort((a, b) => b[1] - a[1]).slice(0, n);
}`),
      fark: "Alfabeye göre sıralanınca aynı sözcükler yan yana gelir. İkinci sıralama kararlı olduğu için eşit sayılar alfabe sırasını korur. Map gerekmez ama bütün sözcükler sıralanır; uzun metinde ilk çözümden yavaştır.",
    },
    oz: [
      "Eşit sayıda hangi sözcüğün önce geleceğini belirledim mi?",
      "“ve”, “bir” gibi sözcükleri dışarıda bırakmak istersem nereye ne eklerim?",
      "Kesme işaretli “Ankara'da” sözcüğünde ne oluyor, istediğim bu mu?",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Örnek dizeler",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "İlk iki",
            "enCok('Kuş uçtu. Kuş kondu, dal eğildi; kuş sustu.', 2)",
            [
              ["kuş", 3],
              ["dal", 1],
            ],
          ],
        ],
      },
      {
        id: "turkce",
        title: "Türkçe harfler",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Işık", "enCok('Işık ışık IŞIK', 1)", [["ışık", 3]]],
          ["İnce", "enCok('İnce ince', 1)", [["ince", 2]]],
          [
            "Alfabe sırası",
            "enCok('zar çam cam', 3).map((x) => x[0])",
            ["cam", "çam", "zar"],
          ],
        ],
      },
      {
        id: "sinir",
        title: "Boş metin ve özel sözcük",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Boş", "enCok('', 3)", []],
          ["Yalnız noktalama", "enCok('... !', 3)", []],
          [
            "constructor",
            "enCok('constructor constructor', 1)",
            [["constructor", 2]],
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.sayfalama",
    ad: "Uzun listeyi sayfalara bölmek",
    sure: "30–40 dakika",
    senaryo:
      "Kütüphanenin kitap listesi yüzlerce satır; sayfa açılınca aranan bulunmuyor. Listeyi bölüp Önceki ve Sonraki düğmeleriyle gezdireceksin.",
    hedefler: [
      "slice ile doğru aralığı almak",
      "Sayfa numarasını sınırlar içinde tutmak",
      "Kullanılamayan düğmeyi kapatmak",
    ],
    dersler: [
      ["javascript.j05-dizi-metotlari", "Dizi metotları"],
      ["javascript.j08-dom", "DOM"],
      ["javascript.j08-olaylar", "Olaylar"],
    ],
    ornekler: [
      {
        ad: "7 kitap, 3'erli, son sayfa",
        giris: "sayfa(KITAPLAR, 3, 3)",
        cikis: "{ no: 3, toplam: 3, ogeler: ['Kitap 7'] }",
      },
    ],
    adimlar: [
      {
        ad: "Hesapla",
        gorev:
          "sayfa(liste, no, adet) sayfadaki öğeleri, sayfa sayısını ve düzeltilmiş numarayı döndürsün.",
        ipuclari: [
          "Sayfa sayısı: Math.ceil(liste.length / adet), en az 1.",
          "Başlangıç sırası (no - 1) * adet.",
        ],
      },
      {
        ad: "Sınırla",
        gorev:
          "No 1'den küçükse 1, sayfa sayısından büyükse son sayfa kullanılsın.",
        ipuclari: ["Math.min ve Math.max iç içe."],
      },
      {
        ad: "Göster ve gez",
        gorev:
          "ciz() listeyi ve “1 / 3” yazısını yenilesin; ilk sayfada Önceki, son sayfada Sonraki kapalı olsun. Düğmeleri bağla.",
        ipuclari: [
          "dugme.disabled = koşul",
          "Numarayı değiştir, sonra yalnız ciz() çağır.",
        ],
      },
    ],
    baslangic: kod(`
const KITAPLAR = Array.from({ length: 7 }, (_, i) => 'Kitap ' + (i + 1));

function sayfa(liste, no, adet) {
  return { no, toplam: 1, ogeler: liste };
}

let no = 1;
const $ = (s) => document.querySelector(s);

function ciz() {
  const s = sayfa(KITAPLAR, no, 3);
  $('#bilgi').textContent = s.no + ' / ' + s.toplam;
}

ciz();`),
    hatalar: [
      {
        hata: "Son sayfa boş geliyor",
        neden:
          "Sayfa sayısı floor + 1 ile bulunmuş. 6 kitap 3'erli iki sayfadır; ceil kullan.",
      },
      {
        hata: "Her sayfada bir kitap yineleniyor",
        neden:
          "slice'ın bitiş sırası dâhil değildir; bir eksiltmeye gerek yoktur.",
      },
      {
        hata: "Sayfa numarası 0'a iniyor",
        neden: "Düğme kapatılmamış ya da numara sınırlanmamış.",
      },
    ],
    sinirlar: ["Boş liste", "Tam bölünen liste", "Olmayan sayfa numarası"],
    cozum: kod(`
const KITAPLAR = Array.from({ length: 7 }, (_, i) => 'Kitap ' + (i + 1));

function sayfa(liste, no, adet) {
  const toplam = Math.max(1, Math.ceil(liste.length / adet));
  const n = Math.min(Math.max(1, no), toplam);
  return { no: n, toplam, ogeler: liste.slice((n - 1) * adet, n * adet) };
}

let no = 1;
const $ = (s) => document.querySelector(s);

function ciz() {
  const s = sayfa(KITAPLAR, no, 3);
  no = s.no;
  $('#liste').replaceChildren(
    ...s.ogeler.map((ad) => {
      const li = document.createElement('li');
      li.textContent = ad;
      return li;
    }),
  );
  $('#bilgi').textContent = s.no + ' / ' + s.toplam;
  $('#onceki').disabled = s.no === 1;
  $('#sonraki').disabled = s.no === s.toplam;
}

$('#onceki').addEventListener('click', () => { no--; ciz(); });
$('#sonraki').addEventListener('click', () => { no++; ciz(); });
ciz();`),
    alternatif: {
      ad: "Listeyi baştan parçalamak",
      kod: kod(`
const KITAPLAR = Array.from({ length: 7 }, (_, i) => 'Kitap ' + (i + 1));

function parcala(liste, adet) {
  const l = [];
  for (let i = 0; i < liste.length; i += adet) l.push(liste.slice(i, i + adet));
  return l.length ? l : [[]];
}

function sayfa(liste, no, adet) {
  const l = parcala(liste, adet);
  const n = Math.min(Math.max(1, no), l.length);
  return { no: n, toplam: l.length, ogeler: l[n - 1] };
}

let no = 1;
const $ = (s) => document.querySelector(s);
const git = (fark) => {
  const s = sayfa(KITAPLAR, no + fark, 3);
  no = s.no;
  $('#liste').innerHTML = '';
  for (const ad of s.ogeler) {
    const li = document.createElement('li');
    li.textContent = ad;
    $('#liste').append(li);
  }
  $('#bilgi').textContent = \`\${s.no} / \${s.toplam}\`;
  $('#onceki').disabled = no <= 1;
  $('#sonraki').disabled = no >= s.toplam;
};

$('#onceki').addEventListener('click', () => git(-1));
$('#sonraki').addEventListener('click', () => git(1));
git(0);`),
      fark: "Bütün sayfalar hazır olduğu için numara doğrudan sıraya dönüşür. Liste hiç değişmiyorsa parçaları bir kez üretip saklayabilirsin; sık değişen büyük listede ilk çözüm daha az iş yapar.",
    },
    oz: [
      "Kapalı düğme klavyeyle de çalışmıyor mu?",
      "Son sayfadaki tek kitap silinirse hangi sayfa görünmeli?",
      'Ekran okuyucu sayfanın değiştiğini duyuyor mu? (role="status" ne işe yarıyor?)',
    ],
    sinamalar: [
      {
        id: "hesap",
        title: "Sayfa hesabı",
        group: "Hesap",
        html: SAYFA_HTML,
        requirements: ["u"],
        bekle: [
          [
            "Son sayfa",
            "sayfa(['a', 'b', 'c', 'd', 'e'], 3, 2)",
            { no: 3, toplam: 3, ogeler: ["e"] },
          ],
          [
            "Tam bölünen",
            "sayfa(['a', 'b', 'c', 'd'], 2, 2)",
            { no: 2, toplam: 2, ogeler: ["c", "d"] },
          ],
        ],
      },
      {
        id: "sinir",
        title: "Boş liste ve olmayan sayfa",
        group: "Sınır",
        html: SAYFA_HTML,
        requirements: ["u"],
        bekle: [
          ["Boş", "sayfa([], 1, 5)", { no: 1, toplam: 1, ogeler: [] }],
          ["0. sayfa", "sayfa(['a', 'b'], 0, 1).no", 1],
          [
            "9. sayfa",
            "sayfa(['a', 'b'], 9, 1)",
            { no: 2, toplam: 2, ogeler: ["b"] },
          ],
        ],
      },
      {
        id: "gez",
        title: "Düğmelerle gezmek",
        group: "Görünüm",
        html: SAYFA_HTML,
        requirements: ["u"],
        hazirlik: [
          "const q = (s) => document.querySelector(s);",
          "const durum = () => [q('#bilgi').textContent, q('#liste').children.length, q('#onceki').disabled, q('#sonraki').disabled];",
          "const ilk = durum(); q('#sonraki').click(); const iki = durum(); q('#sonraki').click(); const uc = durum(); q('#onceki').click(); const geri = durum();",
        ],
        bekle: [
          ["İlk sayfa", "ilk", ["1 / 3", 3, true, false]],
          ["İkinci sayfa", "iki", ["2 / 3", 3, false, false]],
          ["Son sayfa", "uc", ["3 / 3", 1, false, true]],
          ["Geri", "geri", ["2 / 3", 3, false, false]],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.taslak-kaydi",
    ad: "Yorum taslağını kaybetmemek",
    sure: "30–40 dakika",
    senaryo:
      "Bir forumda uzun yorum yazanlar sayfayı yanlışlıkla kapatınca her şeyi yitiriyor. Yazılanı tarayıcıda saklayan, sayfa açılınca geri getiren ve kalan karakteri gösteren bir alan yapacaksın.",
    hedefler: [
      "Yazılanı localStorage'da saklamak",
      "Bozuk ya da eksik kaydı güvenle okumak",
      "Gönderince taslağı temizlemek",
    ],
    dersler: [
      ["javascript.j08-yerel-kayit", "LocalStorage"],
      ["javascript.j08-olaylar", "Olaylar"],
      ["javascript.j07-hata-yonetimi", "Hata yönetimi"],
    ],
    ornekler: [
      {
        ad: "“Merhaba” yazıldı",
        giris: "Merhaba",
        cikis: "193 karakter kaldı",
      },
      {
        ad: "Sayfa yeniden açıldı",
        giris: "(kayıtta “Merhaba” var)",
        cikis: "Alan “Merhaba” ile dolu gelir",
      },
    ],
    adimlar: [
      {
        ad: "Sakla ve oku",
        gorev:
          "taslakYaz(metin) kaydı { metin } biçiminde JSON olarak saklasın. taslakOku() metni döndürsün; kayıt yoksa ya da bozuksa boş metin versin.",
        ipuclari: [
          "getItem kayıt yoksa null verir; JSON.parse(null) sonucu da null'dır.",
          "try/catch bozuk metni karşılar; türün string olduğuna da bak.",
        ],
      },
      {
        ad: "Sayacı yaz",
        gorev:
          "goster() “193 karakter kaldı” yazsın. 200'ü aşınca “3 karakter fazla” yazsın ve Gönder kapansın. Boş metinde de Gönder kapalı olsun.",
        ipuclari: [
          "200 - alan.value.length",
          "Yalnız boşluk da boş sayılır: trim.",
        ],
      },
      {
        ad: "Bağla",
        gorev:
          "Açılışta taslağı alana koy. input olayında sakla ve göster. Gönder'e basınca alanı ve kaydı temizle.",
        ipuclari: [
          "localStorage.removeItem",
          "Temizledikten sonra goster() çağır.",
        ],
      },
    ],
    baslangic: kod(`
const ANAHTAR = 'yorum-taslagi';
const SINIR = 200;
const $ = (s) => document.querySelector(s);
const alan = $('#metin');

function taslakYaz(metin) {
}

function taslakOku() {
  return '';
}

function goster() {
  $('#sayi').textContent = alan.value.length + ' karakter';
}

alan.addEventListener('input', goster);
goster();`),
    hatalar: [
      {
        hata: "Sayfa açılınca alanda “null” yazıyor",
        neden: "getItem'ın verdiği null doğrudan alana konmuş.",
      },
      {
        hata: "Bozuk kayıtta sayfa hiç çalışmıyor",
        neden:
          "JSON.parse hatası yakalanmamış. Kaydı kullanıcı ya da eski sürüm bozmuş olabilir; her zaman denetle.",
      },
      {
        hata: "Gönderilen yorum yeniden açılınca geri geliyor",
        neden: "Alan temizlenmiş ama kayıt silinmemiş.",
      },
    ],
    sinirlar: ["Kayıt yok", "Bozuk JSON", "Sınırı aşan metin", "Yalnız boşluk"],
    cozum: kod(`
const ANAHTAR = 'yorum-taslagi';
const SINIR = 200;
const $ = (s) => document.querySelector(s);
const alan = $('#metin');

function taslakYaz(metin) {
  localStorage.setItem(ANAHTAR, JSON.stringify({ metin }));
}

function taslakOku() {
  try {
    const kayit = JSON.parse(localStorage.getItem(ANAHTAR));
    return typeof kayit?.metin === 'string' ? kayit.metin : '';
  } catch {
    return '';
  }
}

function goster() {
  const kalan = SINIR - alan.value.length;
  $('#sayi').textContent = kalan >= 0 ? kalan + ' karakter kaldı' : -kalan + ' karakter fazla';
  $('#gonder').disabled = kalan < 0 || alan.value.trim() === '';
}

alan.addEventListener('input', () => {
  taslakYaz(alan.value);
  goster();
});
$('#gonder').addEventListener('click', () => {
  localStorage.removeItem(ANAHTAR);
  alan.value = '';
  goster();
});
alan.value = taslakOku();
goster();`),
    alternatif: {
      ad: "Depoyu ayrı bir nesnede toplamak",
      kod: kod(`
const taslak = {
  anahtar: 'yorum-taslagi',
  oku() {
    let kayit = null;
    try {
      kayit = JSON.parse(localStorage.getItem(this.anahtar) ?? '{}');
    } catch (e) {
      console.warn('Taslak okunamadı:', e.name);
    }
    const metin = kayit?.metin;
    return typeof metin === 'string' ? metin : '';
  },
  yaz(metin) {
    localStorage.setItem(this.anahtar, JSON.stringify({ metin }));
  },
  sil() {
    localStorage.removeItem(this.anahtar);
  },
};
const taslakYaz = (m) => taslak.yaz(m);
const taslakOku = () => taslak.oku();

const alan = document.querySelector('#metin');
const gonder = document.querySelector('#gonder');

function goster() {
  const n = alan.value.length;
  let yazi = 200 - n + ' karakter kaldı';
  if (n > 200) yazi = n - 200 + ' karakter fazla';
  document.querySelector('#sayi').textContent = yazi;
  gonder.disabled = n > 200 || !alan.value.trim();
}

alan.value = taslak.oku();
alan.addEventListener('input', () => { taslak.yaz(alan.value); goster(); });
gonder.addEventListener('click', () => { alan.value = ''; taslak.sil(); goster(); });
goster();`),
      fark: "Saklama işi tek yerdedir; ileride başka bir depoya geçersen yalnız bu nesne değişir. Bozuk kayıt sessizce geçilmez, konsola uyarı düşer.",
    },
    oz: [
      "Ortak kullanılan bir bilgisayarda taslağı saklamak doğru mu?",
      "Kullanıcıya taslağın saklandığını nasıl bildiririm?",
      "Kayıt bozuksa ne yapıyorum, kullanıcı ne görüyor?",
    ],
    sinamalar: [
      {
        id: "kayit",
        title: "Yazma, okuma ve bozuk kayıt",
        group: "Kayıt",
        html: TASLAK_HTML,
        requirements: ["u"],
        hazirlik: [
          "localStorage.clear(); const bos = taslakOku();",
          "taslakYaz('Merhaba'); const dolu = taslakOku();",
          "for (const k of Object.keys(localStorage)) localStorage.setItem(k, '{bozuk'); localStorage.setItem('yorum-taslagi', '{bozuk'); const bozuk = taslakOku();",
          "localStorage.setItem('yorum-taslagi', '{\"metin\":5}'); const tur = taslakOku();",
        ],
        bekle: [
          ["Kayıt yok", "bos", ""],
          ["Yazılan geri gelir", "dolu", "Merhaba"],
          ["Bozuk JSON", "bozuk", ""],
          ["Metin olmayan değer", "tur", ""],
        ],
      },
      {
        id: "sayac",
        title: "Sayaç ve Gönder düğmesi",
        group: "Görünüm",
        html: TASLAK_HTML,
        requirements: ["u"],
        hazirlik: [
          "const a = document.querySelector('#metin');",
          "const yaz = (m) => { a.value = m; a.dispatchEvent(new Event('input', { bubbles: true })); return [document.querySelector('#sayi').textContent, document.querySelector('#gonder').disabled]; };",
        ],
        bekle: [
          ["Merhaba", "yaz('Merhaba')", ["193 karakter kaldı", false]],
          ["Tam sınır", "yaz('a'.repeat(200))", ["0 karakter kaldı", false]],
          ["Sınırı aştı", "yaz('a'.repeat(203))", ["3 karakter fazla", true]],
          ["Yalnız boşluk", "yaz('   ')", ["197 karakter kaldı", true]],
        ],
      },
      {
        id: "gonder",
        title: "Gönderince temizlenir",
        group: "Görünüm",
        html: TASLAK_HTML,
        requirements: ["u"],
        hazirlik: [
          "const a = document.querySelector('#metin'); a.value = 'Güzel yazı'; a.dispatchEvent(new Event('input', { bubbles: true }));",
          "const once = taslakOku(); document.querySelector('#gonder').click();",
        ],
        bekle: [
          ["Yazarken saklandı", "once", "Güzel yazı"],
          ["Alan boş", "a.value", ""],
          ["Kayıt silindi", "taslakOku()", ""],
          ["Düğme kapalı", "document.querySelector('#gonder').disabled", true],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.yeniden-dene",
    ad: "Kopan isteği yeniden denemek",
    sure: "35–50 dakika",
    senaryo:
      "Saha ekibinin telefonunda bağlantı sık kopuyor; ilk hatada “olmadı” diyen uygulama işe yaramıyor. Bir işi birkaç kez, her seferinde biraz daha bekleyerek deneyen bir fonksiyon yazacaksın. Gerçek ağ kullanılmaz; işler taklittir.",
    hedefler: [
      "async fonksiyonda hatayı yakalayıp döngüyü sürdürmek",
      "Denemeler arasında beklemeyi artırmak",
      "Yeniden denenmemesi gereken hatayı ayırmak",
    ],
    dersler: [
      ["javascript.j09-async-await", "async ve await"],
      ["javascript.j07-hata-yonetimi", "Hata yönetimi"],
      ["javascript.j09-fetch", "fetch"],
    ],
    ornekler: [
      {
        ad: "Üçüncü denemede oldu",
        giris: "await dene(is, 3, 100)",
        cikis: "'tamam' (100 ms ve 200 ms beklendi)",
      },
      {
        ad: "Kayıt yok",
        giris: "is, durum: 404 olan bir hata fırlatır",
        cikis: "Yeniden denenmez; hata hemen geri verilir",
      },
    ],
    adimlar: [
      {
        ad: "Bekle",
        gorev: "bekle(ms) süre dolunca tamamlanan bir Promise döndürsün.",
        ipuclari: ["new Promise((bitti) => setTimeout(bitti, ms))"],
      },
      {
        ad: "Dene",
        gorev:
          "dene(is, enCok, ms) işi çağırsın. Başarılıysa sonucu döndürsün; hata olursa bekleyip yeniden denesin. Son denemenin hatasını fırlatsın.",
        ipuclari: [
          "try içinde return await is(); yaz. await olmazsa hata catch'e düşmez.",
          "Son denemeden sonra boşuna bekleme.",
        ],
      },
      {
        ad: "Beklemeyi artır",
        gorev: "Her denemeden sonra bekleme süresi iki katına çıksın.",
        ipuclari: ["ms * 2 ** i"],
      },
      {
        ad: "Vazgeçilecek hatayı ayır",
        gorev:
          "Hatanın durum değeri 400–499 arasındaysa yeniden deneme; sorun istekte, beklemek düzeltmez.",
        ipuclari: ["e.durum >= 400 && e.durum < 500"],
      },
    ],
    baslangic: kod(`
const bekle = (ms) => new Promise((bitti) => setTimeout(bitti, ms));

async function dene(is, enCok, ms) {
  return is();
}

let kez = 0;
const is = async () => {
  kez++;
  if (kez < 3) throw new Error('bağlantı koptu');
  return 'tamam';
};

dene(is, 3, 100).then(console.log, (e) => console.log('Olmadı:', e.message));`),
    hatalar: [
      {
        hata: "catch hiç çalışmıyor",
        neden:
          "return is(); yazılmış. Promise beklenmeden döndüğü için hata try'ın dışında oluşur; return await is(); yaz.",
      },
      {
        hata: "Bütün denemeler aynı anda gidiyor",
        neden: "bekle(ms) çağrılmış ama await edilmemiş.",
      },
      {
        hata: "Son hatadan sonra gereksiz bekliyor",
        neden: "Son deneme olup olmadığına bakmadan beklenmiş.",
      },
    ],
    sinirlar: [
      "İlk denemede başarı",
      "Hiç başarılamaması",
      "404 gibi kalıcı hata",
      "Tek deneme hakkı",
    ],
    cozum: kod(`
const bekle = (ms) => new Promise((bitti) => setTimeout(bitti, ms));

async function dene(is, enCok, ms) {
  for (let i = 0; ; i++) {
    try {
      return await is();
    } catch (e) {
      const kalici = e.durum >= 400 && e.durum < 500;
      if (kalici || i + 1 >= enCok) throw e;
      await bekle(ms * 2 ** i);
    }
  }
}`),
    alternatif: {
      ad: "Kendini çağırarak",
      kod: kod(`
const bekle = (ms) => new Promise((bitti) => setTimeout(bitti, ms));

function dene(is, enCok, ms) {
  return is().catch((e) => {
    if (enCok <= 1 || (e.durum >= 400 && e.durum < 500)) throw e;
    return bekle(ms).then(() => dene(is, enCok - 1, ms * 2));
  });
}`),
      fark: "Kalan hak ve süre her çağrıda değişir; sayaç gerekmez. Kısa olsa da is bir Promise döndürmezse çalışmaz; ilk çözüm bunu da kaldırır.",
    },
    oz: [
      "Hangi hatalar yeniden denenmeli, hangileri denenmemeli?",
      "Bin telefon aynı anda yeniden denerse sunucuya ne olur?",
      "Ödeme gibi bir işi yeniden denemek neden tehlikeli olabilir?",
    ],
    sinamalar: [
      {
        id: "basari",
        title: "Üçüncü denemede başarı",
        group: "Örnek",
        requirements: ["u"],
        hazirlik: [
          "let n = 0; const t0 = performance.now();",
          "const sonuc = await dene(async () => { n++; if (n < 3) throw new Error('koptu'); return 'tamam'; }, 3, 100);",
          "const sure = performance.now() - t0;",
        ],
        bekle: [
          ["Sonuç", "sonuc", "tamam"],
          ["Deneme sayısı", "n", 3],
          ["100 + 200 ms beklendi", "sure >= 300 && sure < 400", true],
        ],
      },
      {
        id: "olmadi",
        title: "Hiç başarılamaması",
        group: "Sınır",
        requirements: ["u"],
        hazirlik: [
          "let n = 0; const t0 = performance.now();",
          "const ileti = await dene(async () => { n++; throw new Error('koptu ' + n); }, 2, 100).catch((e) => e.message);",
          "const sure = performance.now() - t0;",
        ],
        bekle: [
          ["Son hata geri verilir", "ileti", "koptu 2"],
          ["İki kez denendi", "n", 2],
          ["Sondan sonra beklenmedi", "sure < 200", true],
        ],
      },
      {
        id: "kalici",
        title: "Kalıcı hata ve ilk denemede başarı",
        group: "Sınır",
        requirements: ["u"],
        hazirlik: [
          "let n = 0;",
          "const d = await dene(async () => { n++; throw Object.assign(new Error('yok'), { durum: 404 }); }, 5, 10).catch((e) => e.durum);",
          "let k = 0; const s = await dene(async () => { k++; return 7; }, 5, 10);",
          "let m = 0; await dene(async () => { m++; throw Object.assign(new Error('sunucu'), { durum: 503 }); }, 3, 10).catch(() => {});",
        ],
        bekle: [
          ["404 bir kez denenir", "[d, n]", [404, 1]],
          ["İlk denemede başarı", "[s, k]", [7, 1]],
          ["503 yeniden denenir", "m", 3],
        ],
      },
    ],
  },
];
