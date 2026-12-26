/**
 * JavaScript uygulamalı çalışmaları (0.9.5). Kod, projelerle aynı yalıtılmış motorda `sinamalar` ile denetlenir.
 * Çözüm, başka yol ve başlangıç kodu tools/egitim/js-dogrula.mjs --ders uygulama ile çalıştırılır.
 */
import { IS_JS } from "./is-js.ts";
import { JS_2 } from "./js-2.ts";
import { JS_3 } from "./js-3.ts";
import { JS_4 } from "./js-4.ts";
import { JS_5 } from "./js-5.ts";
import { JS_6 } from "./js-6.ts";
import { JS_7 } from "./js-7.ts";
import { JS_8 } from "./js-8.ts";
import { JS_9 } from "./js-9.ts";
import { kod, type Uygulama } from "./tip.ts";

const HESAP_HTML =
  '<label for="ifade">İşlem</label>\n<input id="ifade" placeholder="12 / 4">\n<button id="hesapla">Hesapla</button>\n<p id="sonuc" role="status"></p>';
const LISTE_HTML =
  '<form>\n  <label for="yeni">Yeni iş</label>\n  <input id="yeni">\n  <button>Ekle</button>\n</form>\n<p id="kalan"></p>\n<ul></ul>';
const LISTE_YARDIM = [
  "const alan = document.querySelector('#yeni');",
  "const ekle = (m) => { alan.value = m; document.querySelector('form button').click(); };",
  "const isler = () => [...document.querySelectorAll('li')].map((x) => x.textContent);",
  "const kalan = () => document.querySelector('#kalan').textContent;",
];

const TEMEL: Uygulama[] = [
  {
    id: "javascript.uygulama.not-ortalamasi",
    ad: "Not ortalaması",
    sure: "20–30 dakika",
    senaryo:
      "Öğretmen notları tek satırda virgülle yazıyor: “70, 85, girmedi, 90”. Bazı öğrenciler sınava girmemiş. Geçerli notların ortalamasını ve geçip geçmediğini söyleyen bir fonksiyon istiyor.",
    hedefler: [
      "Metni parçalara ayırıp sayıya çevirmek",
      "Geçersiz değeri 0 saymadan elemek",
      "Boş listede NaN göstermemek",
    ],
    dersler: [
      ["javascript.j05-map-filter-reduce", "map, filter ve reduce"],
      ["javascript.j07-metin-islemleri", "Metin işlemleri"],
      ["javascript.j01-tur-donusumleri", "Tür dönüşümleri"],
    ],
    ornekler: [
      {
        ad: "Bir öğrenci girmemiş",
        giris: 'ortalama("70, 85, girmedi, 90")',
        cikis: '"3 not, ortalama 81.7: Geçti"',
      },
      { ad: "Hiç not yok", giris: 'ortalama("")', cikis: '"Geçerli not yok"' },
    ],
    adimlar: [
      {
        ad: "Metni ayır",
        gorev: "Metni virgüllerden böl ve her parçanın boşluklarını temizle.",
        ipuclari: [
          "split(',') bir dizi verir.",
          "Boş metin bölününce içinde boş bir parça olan dizi gelir; onu ayrıca ele.",
        ],
      },
      {
        ad: "Geçerli notları seç",
        gorev: "Yalnız 0 ile 100 arasındaki sayıları tut.",
        ipuclari: [
          "Number('') 0 verir; boş parçayı sayıya çevirmeden önce ele.",
          "Sayı olmayan parça NaN olur ve hiçbir aralık koşulunu sağlamaz.",
        ],
      },
      {
        ad: "Sonucu yaz",
        gorev:
          "Not sayısını ve bir basamaklı ortalamayı yaz. Ortalama 50 ya da üstüyse “Geçti”, değilse “Kaldı”.",
        ipuclari: [
          "Önce liste boş mu diye bak.",
          "toFixed(1) metin verir; karşılaştırmayı yuvarlamadan önceki sayıyla yap.",
        ],
      },
    ],
    baslangic: kod(`
function ortalama(metin) {
  const notlar = metin.split(',');
  // Geçerli notları seç, ortalamayı hesapla, sonucu döndür.
  return notlar.length + ' not';
}

console.log(ortalama('70, 85, girmedi, 90'));`),
    hatalar: [
      {
        hata: "Girmeyen öğrenci ortalamayı düşürüyor",
        neden: "Geçersiz parça 0 sayılmış. Elenmesi gerekir; bölen de azalır.",
      },
      {
        hata: "Sonuç NaN",
        neden:
          "Bir parça sayıya çevrilememiş ya da liste boş. 0 / 0 da NaN verir.",
      },
    ],
    sinirlar: [
      "Boş metin",
      "Yalnız geçersiz değerler",
      "49.96 gibi sınırın hemen altındaki ortalama",
    ],
    cozum: kod(`
function ortalama(metin) {
  const notlar = metin
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p !== '')
    .map(Number)
    .filter((n) => n >= 0 && n <= 100);
  if (notlar.length === 0) return 'Geçerli not yok';
  const ort = notlar.reduce((t, n) => t + n, 0) / notlar.length;
  const durum = ort >= 50 ? 'Geçti' : 'Kaldı';
  return \`\${notlar.length} not, ortalama \${ort.toFixed(1)}: \${durum}\`;
}`),
    alternatif: {
      ad: "Tek döngüyle",
      kod: kod(`
function ortalama(metin) {
  let toplam = 0;
  let adet = 0;
  for (const parca of metin.split(',')) {
    const n = parca.trim() === '' ? NaN : Number(parca);
    if (n >= 0 && n <= 100) {
      toplam += n;
      adet++;
    }
  }
  if (!adet) return 'Geçerli not yok';
  const ort = toplam / adet;
  return adet + ' not, ortalama ' + ort.toFixed(1) + ': ' + (ort >= 50 ? 'Geçti' : 'Kaldı');
}`),
      fark: "Diziyi bir kez gezer ve ara dizi oluşturmaz. Zincir yazımında her adımın adı vardır; hangisi daha kolay okunuyorsa onu seç.",
    },
    oz: [
      "Girmeyen öğrenciyi neden 0 saymadım?",
      "Kod hangi girdide NaN üretebilirdi, nasıl önledim?",
      "Geçme koşulunu yuvarlanmış metinle karşılaştırsaydım ne olurdu?",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Örnek satır",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "70, 85, girmedi, 90",
            "ortalama('70, 85, girmedi, 90')",
            "3 not, ortalama 81.7: Geçti",
          ],
        ],
      },
      {
        id: "bos",
        title: "Geçerli not yok",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Boş metin", "ortalama('')", "Geçerli not yok"],
          ["Hepsi geçersiz", "ortalama('girmedi, 120, -5')", "Geçerli not yok"],
        ],
      },
      {
        id: "sinir",
        title: "Sınırdaki ortalamalar",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["50", "ortalama('50')", "1 not, ortalama 50.0: Geçti"],
          ["49.96", "ortalama('49.96')", "1 not, ortalama 50.0: Kaldı"],
          [
            "0 geçerli bir not",
            "ortalama('0,100,')",
            "2 not, ortalama 50.0: Geçti",
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.hesap-makinesi",
    ad: "Hesap makinesi",
    sure: "30–40 dakika",
    senaryo:
      "Kasadaki tablet için küçük bir hesap makinesi gerekiyor. Kullanıcı “12 / 4” gibi bir işlem yazıyor. Yazılan metni kod olarak çalıştırmadan çözmen gerekiyor.",
    hedefler: [
      "Metni parçalayıp işlemi seçmek",
      "Kullanıcı metnini eval ile çalıştırmamak",
      "Hatayı sayfada anlaşılır biçimde göstermek",
    ],
    dersler: [
      ["javascript.j08-olaylar", "Olaylar"],
      ["javascript.j07-metin-islemleri", "Metin işlemleri"],
      ["javascript.j06-nesneler", "Nesneler"],
    ],
    ornekler: [
      { ad: "Bölme", giris: "12 / 4", cikis: "3" },
      { ad: "Sıfıra bölme", giris: "5 / 0", cikis: "Sıfıra bölünmez" },
      { ad: "Eksik işlem", giris: "5 +", cikis: "İşlemi 12 / 4 gibi yaz" },
    ],
    adimlar: [
      {
        ad: "Hesapla",
        gorev:
          "hesapla(metin) fonksiyonu “sayı işlem sayı” biçimini çözsün; +, -, * ve / desteklensin. Sonucu metin olarak döndür.",
        ipuclari: [
          "Metni kırpıp boşluklardan böl; üç parça beklersin.",
          "İşlem adını fonksiyona bağlayan bir nesne, uzun if zincirinden kısadır.",
        ],
      },
      {
        ad: "Hataları ayır",
        gorev:
          "Biçim yanlışsa “İşlemi 12 / 4 gibi yaz”, bölen 0 ise “Sıfıra bölünmez” döndür.",
        ipuclari: [
          "Number.isFinite, NaN ve sonsuzu birlikte eler.",
          "Nesnede arama yaparken Object.hasOwn kullan; 'toString' bir işlem değildir.",
        ],
      },
      {
        ad: "Sayfaya bağla",
        gorev: "#hesapla düğmesine basılınca sonucu #sonuc içine yaz.",
        ipuclari: [
          "Alanın yazısı value, sonucun yazısı textContent özelliğindedir.",
        ],
      },
    ],
    baslangic: kod(`
function hesapla(metin) {
  // "12 / 4" -> "3"
  return '';
}

const alan = document.querySelector('#ifade');
document.querySelector('#hesapla').addEventListener('click', () => {
  console.log(alan.value);
});`),
    hatalar: [
      {
        hata: "“2 + 3” sonucu 23",
        neden: "Parçalar metin olarak toplanmış. Önce Number ile çevir.",
      },
      {
        hata: "eval kullanmak",
        neden:
          "Kullanıcının yazdığı her şey kod olarak çalışır. İşlemleri nesneden seçmek yalnız dört işleme izin verir.",
      },
    ],
    sinirlar: ["0.1 + 0.2 (0.3 görünmeli)", "Fazla boşluk", "Bilinmeyen işlem"],
    cozum: kod(`
const ISLEMLER = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
};

function hesapla(metin) {
  const [sol, islem, sag, fazla] = metin.trim().split(/\\s+/);
  const a = Number(sol);
  const b = Number(sag);
  if (fazla !== undefined || !Object.hasOwn(ISLEMLER, islem ?? '') || !Number.isFinite(a) || !Number.isFinite(b)) {
    return 'İşlemi 12 / 4 gibi yaz';
  }
  if (islem === '/' && b === 0) return 'Sıfıra bölünmez';
  return String(Number(ISLEMLER[islem](a, b).toFixed(10)));
}

const alan = document.querySelector('#ifade');
document.querySelector('#hesapla').addEventListener('click', () => {
  document.querySelector('#sonuc').textContent = hesapla(alan.value);
});`),
    alternatif: {
      ad: "Düzenli ifade ve switch",
      kod: kod(`
function hesapla(metin) {
  const p = /^\\s*(-?\\d+(?:\\.\\d+)?)\\s*([-+*/])\\s*(-?\\d+(?:\\.\\d+)?)\\s*$/.exec(metin);
  if (!p) return 'İşlemi 12 / 4 gibi yaz';
  const a = Number(p[1]);
  const b = Number(p[3]);
  let s;
  switch (p[2]) {
    case '+': s = a + b; break;
    case '-': s = a - b; break;
    case '*': s = a * b; break;
    default:
      if (b === 0) return 'Sıfıra bölünmez';
      s = a / b;
  }
  return String(Number(s.toFixed(10)));
}

document.querySelector('#hesapla').addEventListener('click', () => {
  const metin = document.querySelector('#ifade').value;
  document.querySelector('#sonuc').textContent = hesapla(metin);
});`),
      fark: "Düzenli ifade boşluksuz “12/4” yazımını da kabul eder. Kalıbı okumak daha zordur ve yeni işlem eklemek iki yeri değiştirir.",
    },
    oz: [
      "Kullanıcı “alert(1)” yazarsa ne olur?",
      "0.1 + 0.2 sonucunu neden yuvarladım?",
      "Yeni bir işlem (örneğin %) eklemek için kaç yeri değiştirmem gerekiyor?",
    ],
    sinamalar: [
      {
        id: "dort",
        title: "Dört işlem",
        group: "Hesap",
        html: HESAP_HTML,
        requirements: ["u"],
        bekle: [
          ["12 / 4", "hesapla('12 / 4')", "3"],
          ["2 + 3", "hesapla('2 + 3')", "5"],
          ["-2 * 3.5", "hesapla('-2 * 3.5')", "-7"],
          ["0.1 + 0.2", "hesapla(' 0.1  +  0.2 ')", "0.3"],
        ],
      },
      {
        id: "hata",
        title: "Hatalı girdiler",
        group: "Sınır",
        html: HESAP_HTML,
        requirements: ["u"],
        bekle: [
          ["5 / 0", "hesapla('5 / 0')", "Sıfıra bölünmez"],
          ["5 +", "hesapla('5 +')", "İşlemi 12 / 4 gibi yaz"],
          ["2 toString 3", "hesapla('2 toString 3')", "İşlemi 12 / 4 gibi yaz"],
          ["Boş", "hesapla('')", "İşlemi 12 / 4 gibi yaz"],
        ],
      },
      {
        id: "sayfa",
        title: "Düğmeye basınca sayfa değişir",
        group: "Sayfa",
        html: HESAP_HTML,
        requirements: ["u"],
        hazirlik: [
          "document.querySelector('#ifade').value = '6 * 7';",
          "document.querySelector('#hesapla').click();",
        ],
        bekle: [
          ["#sonuc", "document.querySelector('#sonuc').textContent", "42"],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.yapilacaklar",
    ad: "Yapılacaklar listesi",
    sure: "40–50 dakika",
    senaryo:
      "Ekibin sabah toplantısında kullanacağı bir iş listesi yapıyorsun. İşler eklenecek, tıklanınca tamamlanacak ve sayfa yenilenince kaybolmayacak.",
    hedefler: [
      "Durum, çizim ve olayları ayırmak",
      "Form gönderimini yönetmek",
      "Listeyi yerelde saklamak",
    ],
    dersler: [
      ["javascript.j08-formlar", "Form işlemleri"],
      ["javascript.j08-yerel-kayit", "LocalStorage"],
      ["javascript.j11-uygulama-kurmak", "Gerçek uygulama kurmak"],
    ],
    ornekler: [
      {
        ad: "İki iş eklendi",
        giris: "Oku ⏎ Yaz ⏎",
        cikis: "2 iş kaldı\n• Oku\n• Yaz",
      },
      {
        ad: "Oku’ya tıklandı",
        giris: "tıkla: Oku",
        cikis: "1 iş kaldı\n• ✓ Oku\n• Yaz",
      },
    ],
    adimlar: [
      {
        ad: "Çiz",
        gorev:
          "isler dizisini listeye yaz. Biten işin başına “✓ ” koy. #kalan içinde “2 iş kaldı” yazsın.",
        ipuclari: [
          "Her çizimde listeyi boşaltıp baştan kur.",
          "Kullanıcının yazdığı adı textContent ile koy.",
        ],
      },
      {
        ad: "Ekle",
        gorev:
          "Form gönderilince boşlukları kırp; boşsa hiçbir şey yapma, değilse işi ekle ve alanı temizle.",
        ipuclari: ["Sayfanın yenilenmemesi için preventDefault çağır."],
      },
      {
        ad: "Tamamla ve sakla",
        gorev:
          "İşe tıklanınca durumunu çevir. Her değişiklikte listeyi localStorage içine “isler” adıyla yaz, açılışta oradan oku.",
        ipuclari: [
          "localStorage metin saklar: JSON.stringify ve JSON.parse.",
          "İlk açılışta kayıt yoktur; getItem null döndürür.",
        ],
      },
    ],
    baslangic: kod(`
let isler = [];
const liste = document.querySelector('ul');

function ciz() {
  // isler dizisini listeye yaz.
}

document.querySelector('form').addEventListener('submit', (olay) => {
  olay.preventDefault();
  // Yeni işi ekle.
});

ciz();`),
    hatalar: [
      {
        hata: "Her eklemede eski işler iki kez görünüyor",
        neden: "Çizimden önce liste boşaltılmamış.",
      },
      {
        hata: "Yenileyince liste geliyor ama tıklama çalışmıyor",
        neden:
          "Dinleyici yalnız ekleme sırasında kurulmuş. Çizimde her öğeye kur ya da listeye tek dinleyici koy.",
      },
    ],
    sinirlar: [
      "Boş ya da yalnız boşluk olan ad",
      "“<b>” gibi işaretler içeren ad",
      "Aynı adlı iki iş",
    ],
    cozum: kod(`
let isler = JSON.parse(localStorage.getItem('isler')) ?? [];
const liste = document.querySelector('ul');
const alan = document.querySelector('#yeni');

function ciz() {
  liste.innerHTML = '';
  isler.forEach((is, sira) => {
    const li = document.createElement('li');
    li.textContent = (is.bitti ? '✓ ' : '') + is.ad;
    li.addEventListener('click', () =>
      guncelle(isler.map((x, i) => (i === sira ? { ...x, bitti: !x.bitti } : x))),
    );
    liste.append(li);
  });
  const kalan = isler.filter((is) => !is.bitti).length;
  document.querySelector('#kalan').textContent = kalan + ' iş kaldı';
}

function guncelle(yeni) {
  isler = yeni;
  localStorage.setItem('isler', JSON.stringify(isler));
  ciz();
}

document.querySelector('form').addEventListener('submit', (olay) => {
  olay.preventDefault();
  const ad = alan.value.trim();
  if (!ad) return;
  guncelle([...isler, { ad, bitti: false }]);
  alan.value = '';
});

ciz();`),
    alternatif: {
      ad: "Listeye tek dinleyici",
      kod: kod(`
const isler = JSON.parse(localStorage.getItem('isler')) ?? [];
const liste = document.querySelector('ul');
const alan = document.querySelector('#yeni');

function kaydetVeCiz() {
  localStorage.setItem('isler', JSON.stringify(isler));
  liste.innerHTML = '';
  for (const is of isler) {
    const li = document.createElement('li');
    li.textContent = (is.bitti ? '✓ ' : '') + is.ad;
    liste.append(li);
  }
  document.querySelector('#kalan').textContent =
    isler.filter((is) => !is.bitti).length + ' iş kaldı';
}

liste.addEventListener('click', (olay) => {
  const sira = [...liste.children].indexOf(olay.target);
  if (sira < 0) return;
  isler[sira].bitti = !isler[sira].bitti;
  kaydetVeCiz();
});

document.querySelector('form').addEventListener('submit', (olay) => {
  olay.preventDefault();
  const ad = alan.value.trim();
  if (ad) {
    isler.push({ ad, bitti: false });
    alan.value = '';
    kaydetVeCiz();
  }
});

kaydetVeCiz();`),
      fark: "Tıklama listenin kendisinde yakalanır (event delegation); yüz iş için tek dinleyici yeter. Dizi yerinde değiştiği için eski durumu saklamak gerekirse ilk yol daha uygundur.",
    },
    oz: [
      "Sayfadaki yazıyı değil diziyi mi veri kaynağı yaptım?",
      "Aynı adlı iki işten yalnız tıkladığım mı değişiyor?",
      "Kayıt bozulsaydı uygulama açılır mıydı?",
    ],
    sinamalar: [
      {
        id: "ekle",
        title: "Ekleme ve kalan sayısı",
        group: "Ekleme",
        html: LISTE_HTML,
        requirements: ["u"],
        hazirlik: [
          ...LISTE_YARDIM,
          "const ilk = kalan();",
          "ekle('Oku'); ekle('  Yaz '); ekle('   ');",
        ],
        bekle: [
          ["Açılışta", "ilk", "0 iş kaldı"],
          ["Liste", "isler()", ["Oku", "Yaz"]],
          ["Kalan", "kalan()", "2 iş kaldı"],
          ["Alan temizlendi", "alan.value.trim()", ""],
        ],
      },
      {
        id: "bitir",
        title: "Tamamlama yalnız tıklanan işi değiştirir",
        group: "Tamamlama",
        html: LISTE_HTML,
        requirements: ["u"],
        hazirlik: [
          ...LISTE_YARDIM,
          "ekle('Su'); ekle('Su');",
          "document.querySelectorAll('li')[1].click();",
        ],
        bekle: [
          ["Liste", "isler()", ["Su", "✓ Su"]],
          ["Kalan", "kalan()", "1 iş kaldı"],
        ],
      },
      {
        id: "sakla",
        title: "Yerel kayıt ve güvenli yazım",
        group: "Kayıt",
        html: LISTE_HTML,
        requirements: ["u"],
        hazirlik: [...LISTE_YARDIM, "ekle('<b>Kod</b>');"],
        bekle: [
          [
            "Kayıttaki iş sayısı",
            "JSON.parse(localStorage.getItem('isler'))?.length",
            1,
          ],
          ["Ad düz metin", "document.querySelectorAll('li b').length", 0],
          ["Görünen ad", "isler()", ["<b>Kod</b>"]],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.urun-filtreleme",
    ad: "Ürün filtreleme",
    sure: "25–35 dakika",
    senaryo:
      "Kırtasiyenin ürün listesi uzadı. Müşteri türe ve en yüksek fiyata göre daraltmak, tükenmiş ürünleri görmemek istiyor. Aynı fonksiyon bütün ölçütleri birlikte uygulamalı.",
    hedefler: [
      "Verilmeyen ölçütü atlamak",
      "Koşulları tek filtrede birleştirmek",
      "Listeyi değiştirmeden sıralı sonuç üretmek",
    ],
    dersler: [
      ["javascript.j05-map-filter-reduce", "map, filter ve reduce"],
      ["javascript.j06-parcalama", "Parçalama (destructuring)"],
      ["javascript.j05-siralama", "Sıralama"],
    ],
    ornekler: [
      {
        ad: "Tür ve fiyat",
        giris: "filtrele(urunler, { tur: 'kalem', enCok: 50 })",
        cikis: "['Kurşun kalem', 'Tükenmez']",
      },
      {
        ad: "Ölçüt yok",
        giris: "filtrele(urunler)",
        cikis: "Stokta olan bütün ürünler, ucuzdan pahalıya",
      },
    ],
    adimlar: [
      {
        ad: "Stok",
        gorev:
          "filtrele(urunler, olcut) önce yalnız stoğu 0’dan büyük ürünleri alsın ve adlarını döndürsün.",
        ipuclari: ["Süzmek için filter, ada çevirmek için map."],
      },
      {
        ad: "Ölçütler",
        gorev:
          "tur ve enCok verilirse uygula; verilmezse o ölçütü atla. İkinci parametre hiç verilmeyebilir.",
        ipuclari: [
          "Parametrede { tur, enCok = Infinity } = {} yazabilirsin.",
          "tur verilmemişse koşul kendiliğinden doğru olmalı: !tur || …",
        ],
      },
      {
        ad: "Sırala",
        gorev: "Sonucu ucuzdan pahalıya sırala; fiyat eşitse ada göre.",
        ipuclari: ["Fiyat farkı 0 ise || ile ikinci karşılaştırmaya geç."],
      },
    ],
    baslangic: kod(`
const urunler = [
  { ad: 'Tükenmez', tur: 'kalem', fiyat: 25, stok: 8 },
  { ad: 'Dolma kalem', tur: 'kalem', fiyat: 340, stok: 2 },
  { ad: 'Kurşun kalem', tur: 'kalem', fiyat: 12, stok: 30 },
  { ad: 'Çizgili defter', tur: 'defter', fiyat: 45, stok: 0 },
  { ad: 'Kareli defter', tur: 'defter', fiyat: 45, stok: 6 },
];

function filtrele(liste, olcut) {
  return liste.map((u) => u.ad);
}

console.log(filtrele(urunler, { tur: 'kalem', enCok: 50 }));`),
    hatalar: [
      {
        hata: "Ölçüt verilmeyince boş liste geliyor",
        neden:
          "u.tur === undefined hiçbir üründe doğru değildir. Verilmeyen ölçüt atlanmalı.",
      },
      {
        hata: "enCok: 0 yok sayılıyor",
        neden:
          "0 yanlış sayılır; enCok || Infinity yerine varsayılan parametre kullan.",
      },
    ],
    sinirlar: [
      "enCok: 0",
      "Aynı fiyatlı iki ürün",
      "İkinci parametrenin verilmemesi",
    ],
    cozum: kod(`
function filtrele(liste, { tur, enCok = Infinity } = {}) {
  return liste
    .filter((u) => u.stok > 0 && (!tur || u.tur === tur) && u.fiyat <= enCok)
    .sort((a, b) => a.fiyat - b.fiyat || a.ad.localeCompare(b.ad, 'tr'))
    .map((u) => u.ad);
}`),
    alternatif: {
      ad: "Koşulları listede toplamak",
      kod: kod(`
function filtrele(liste, olcut = {}) {
  const kosullar = [(u) => u.stok > 0];
  if (olcut.tur) kosullar.push((u) => u.tur === olcut.tur);
  if (olcut.enCok !== undefined) kosullar.push((u) => u.fiyat <= olcut.enCok);
  return liste
    .filter((u) => kosullar.every((k) => k(u)))
    .sort((a, b) => a.fiyat - b.fiyat || a.ad.localeCompare(b.ad, 'tr'))
    .map((u) => u.ad);
}`),
      fark: "Ölçüt sayısı arttıkça okunur kalır; her ölçüt bir satırdır. Üç koşul için ilk yol yeterince kısadır.",
    },
    oz: [
      "Yeni bir ölçüt eklemek için nereyi değiştiririm?",
      "sort neden burada asıl listeyi değiştirmedi?",
      "enCok: 0 için ne döndürüyorum?",
    ],
    sinamalar: (() => {
      const veri = [
        "const l = [{ ad: 'B', tur: 'x', fiyat: 5, stok: 1 }, { ad: 'Ç', tur: 'x', fiyat: 2, stok: 1 }, { ad: 'C', tur: 'x', fiyat: 2, stok: 4 }, { ad: 'D', tur: 'y', fiyat: 0, stok: 1 }, { ad: 'E', tur: 'y', fiyat: 1, stok: 0 }];",
      ];
      return [
        {
          id: "stok",
          title: "Ölçüt verilmeden",
          group: "Süzme",
          requirements: ["u"],
          hazirlik: veri,
          bekle: [
            ["filtrele(l)", "filtrele(l)", ["D", "C", "Ç", "B"]],
            ["Asıl liste aynı", "l[0].ad", "B"],
          ],
        },
        {
          id: "olcut",
          title: "Ölçütler birlikte",
          group: "Süzme",
          requirements: ["u"],
          hazirlik: veri,
          bekle: [
            [
              "tur: 'x', enCok: 2",
              "filtrele(l, { tur: 'x', enCok: 2 })",
              ["C", "Ç"],
            ],
            ["enCok: 0", "filtrele(l, { enCok: 0 })", ["D"]],
            ["Olmayan tür", "filtrele(l, { tur: 'z' })", []],
          ],
        },
      ];
    })(),
  },
  {
    id: "javascript.uygulama.sepet",
    ad: "Alışveriş sepeti",
    sure: "30–40 dakika",
    senaryo:
      "Mağazanın sepeti bazen kuruş farkı veriyor: 3 adet 19,90 TL ürün 59,699999 görünüyor. Sepeti kuruşla hesaplayan, indirim ve kargo kurallarını doğru sırayla uygulayan fonksiyonları yazacaksın.",
    hedefler: [
      "Parayı tam sayı (kuruş) olarak hesaplamak",
      "İş kurallarını doğru sırayla uygulamak",
      "Sepeti değiştirmeden güncellemek",
    ],
    dersler: [
      ["javascript.j06-basvuru-ve-kopya", "Başvuru ve kopya"],
      ["javascript.j05-map-filter-reduce", "map, filter ve reduce"],
      ["javascript.j02-operatorler", "Aritmetik ve atama"],
    ],
    ornekler: [
      {
        ad: "Kargo ücretli",
        giris: "3 × 19,90 TL",
        cikis: "ara 59,70 · indirim 0,00 · kargo 40,00 · toplam 99,70",
      },
      {
        ad: "İndirimli",
        giris: "2 × 300,00 TL",
        cikis: "ara 600,00 · indirim 60,00 · kargo 0,00 · toplam 540,00",
      },
    ],
    adimlar: [
      {
        ad: "Ekle",
        gorev:
          "ekle(sepet, urun): aynı id varsa adedi artır, yoksa adet 1 ile ekle. Yeni sepet döndür.",
        ipuclari: [
          "some ile var mı bak; map ile yalnız eşleşen satırı kopyala.",
        ],
      },
      {
        ad: "Tutarlar",
        gorev:
          "tutar(sepet) { ara, indirim, kargo, toplam } döndürsün; hepsi kuruş. Ara toplam 500 TL ve üstüyse %10 indirim, indirimli tutar 300 TL’nin altındaysa 40 TL kargo. Boş sepette hepsi 0.",
        ipuclari: [
          "500 TL = 50000 kuruş.",
          "Kargo indirimden sonraki tutara bakar.",
          "Yüzdeyi Math.round ile tam kuruşa yuvarla.",
        ],
      },
      {
        ad: "Yaz",
        gorev: "tl(kurus) 5970 değerini '59,70' yapsın.",
        ipuclari: ["100’e böl, toFixed(2), sonra noktayı virgüle çevir."],
      },
    ],
    baslangic: kod(`
// Fiyatlar kuruş: 19,90 TL = 1990
function ekle(sepet, urun) {
  return sepet;
}

function tutar(sepet) {
  return { ara: 0, indirim: 0, kargo: 0, toplam: 0 };
}

function tl(kurus) {
  return String(kurus);
}

let sepet = ekle([], { id: 1, ad: 'Defter', fiyat: 1990 });
console.log(sepet, tutar(sepet));`),
    hatalar: [
      {
        hata: "19.9 * 3 = 59.699999999999996",
        neden:
          "Ondalıklı sayı ikilik tabanda tam tutulmaz. Kuruşu tam sayı olarak tut.",
      },
      {
        hata: "Eklenen ürün eski sepette de görünüyor",
        neden: "Aynı dizi ya da nesne değiştirilmiş; kopya üret.",
      },
    ],
    sinirlar: [
      "Boş sepet",
      "Tam 500 TL",
      "İndirimden sonra 300 TL sınırının altı",
    ],
    cozum: kod(`
function ekle(sepet, urun) {
  return sepet.some((s) => s.id === urun.id)
    ? sepet.map((s) => (s.id === urun.id ? { ...s, adet: s.adet + 1 } : s))
    : [...sepet, { ...urun, adet: 1 }];
}

function tutar(sepet) {
  const ara = sepet.reduce((t, s) => t + s.fiyat * s.adet, 0);
  const indirim = ara >= 50000 ? Math.round(ara / 10) : 0;
  const net = ara - indirim;
  const kargo = net > 0 && net < 30000 ? 4000 : 0;
  return { ara, indirim, kargo, toplam: net + kargo };
}

const tl = (kurus) => (kurus / 100).toFixed(2).replace('.', ',');`),
    alternatif: {
      ad: "find ile",
      kod: kod(`
function ekle(sepet, urun) {
  const eski = sepet.find((s) => s.id === urun.id);
  const diger = sepet.filter((s) => s.id !== urun.id);
  if (!eski) return [...diger, { ...urun, adet: 1 }];
  const yeni = { ...eski, adet: eski.adet + 1 };
  return sepet.map((s) => (s === eski ? yeni : s));
}

function tutar(sepet) {
  let ara = 0;
  for (const { fiyat, adet } of sepet) ara += fiyat * adet;
  let indirim = 0;
  if (ara >= 50000) indirim = Math.round(ara * 0.1);
  let kargo = 4000;
  if (ara === 0 || ara - indirim >= 30000) kargo = 0;
  return { ara, indirim, kargo, toplam: ara - indirim + kargo };
}

function tl(kurus) {
  const metin = String(kurus).padStart(3, '0');
  return metin.slice(0, -2) + ',' + metin.slice(-2);
}`),
      fark: "Koşulları ayrı satırlarda yazmak kuralları okumayı kolaylaştırır. tl burada bölme yapmadan metni keser; eksi tutarları desteklemez.",
    },
    oz: [
      "Kuruş kullanmasaydım hangi örnek bozulurdu?",
      "İndirim ile kargonun sırası değişse sonuç ne zaman değişir?",
      "Eski sepeti saklasaydım bozulur muydu?",
    ],
    sinamalar: [
      {
        id: "ekle",
        title: "Ekleme",
        group: "Sepet",
        requirements: ["u"],
        hazirlik: [
          "const u = { id: 1, ad: 'Defter', fiyat: 1990 };",
          "const bir = ekle([], u); const iki = ekle(bir, u); const uc = ekle(iki, { id: 2, ad: 'Kalem', fiyat: 500 });",
        ],
        bekle: [
          ["Aynı ürün iki kez", "iki.map((s) => s.adet)", [2]],
          ["Önceki sepet değişmedi", "bir[0].adet", 1],
          [
            "İki farklı ürün",
            "uc.map((s) => [s.ad, s.adet])",
            [
              ["Defter", 2],
              ["Kalem", 1],
            ],
          ],
        ],
      },
      {
        id: "tutar",
        title: "İndirim ve kargo",
        group: "Tutar",
        requirements: ["u"],
        hazirlik: [
          "const t = (fiyat, adet) => { const x = tutar([{ id: 1, fiyat, adet }]); return [x.ara, x.indirim, x.kargo, x.toplam]; };",
        ],
        bekle: [
          ["3 × 19,90", "t(1990, 3)", [5970, 0, 4000, 9970]],
          ["2 × 300", "t(30000, 2)", [60000, 6000, 0, 54000]],
          ["Tam 500 TL", "t(50000, 1)", [50000, 5000, 0, 45000]],
          ["300 TL", "t(30000, 1)", [30000, 0, 0, 30000]],
          ["Boş sepet", "Object.values(tutar([])).every((x) => x === 0)", true],
        ],
      },
      {
        id: "tl",
        title: "Para yazımı",
        group: "Yazım",
        requirements: ["u"],
        bekle: [
          ["5970", "tl(5970)", "59,70"],
          ["5", "tl(5)", "0,05"],
          ["0", "tl(0)", "0,00"],
        ],
      },
    ],
  },
];

export const UYGULAMALAR: Uygulama[] = [
  ...TEMEL,
  ...JS_2,
  ...JS_3,
  ...JS_4,
  ...JS_5,
  ...JS_6,
  ...JS_7,
  ...JS_8,
  ...JS_9,
  ...IS_JS,
];
