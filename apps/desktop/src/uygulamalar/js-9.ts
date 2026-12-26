/**
 * JavaScript uygulamalı çalışmaları, dokuzuncu bölüm (0.9.5): kapsam, hoisting ve hata ayıklama. Bu dersler daha
 * önce hiçbir çalışmada kullanılmıyordu.
 */
import { kod, type Uygulama } from "./tip.ts";

export const JS_9: Uygulama[] = [
  {
    id: "javascript.uygulama.dolap-numarasi",
    ad: "Spor salonunda karışan dolaplar",
    sure: "15–25 dakika",
    senaryo:
      "Spor salonunun programı her dolap için bir açma görevi hazırlıyor. Sabah hazırlanan görevler gün içinde çalıştırılınca hepsi aynı dolabı açıyor. Kod kısa, hata sessiz: hiçbir uyarı çıkmıyor.",
    hedefler: [
      "var ile let arasındaki kapsam farkını gerçek bir hatada görmek",
      "Sonradan çalışan fonksiyonun hangi değeri okuduğunu izlemek",
      "Dışarıya sızan değişkeni kaldırmak",
    ],
    dersler: [
      ["javascript.j04-kapsam", "Kapsam"],
      ["javascript.j04-hoisting", "Hoisting (öne alma)"],
      ["javascript.j04-closure", "Closure"],
    ],
    ornekler: [
      {
        ad: "Üç dolap",
        giris: "gorevler(['A1', 'A2', 'B1']).map((g) => g())",
        cikis: "['1. A1 açıldı', '2. A2 açıldı', '3. B1 açıldı']",
      },
      { ad: "Dolap yok", giris: "gorevler([])", cikis: "[]" },
    ],
    adimlar: [
      {
        ad: "Belirtiyi bul",
        gorev:
          "Başlangıç kodunu çalıştır. Üç satır da neden aynı? Döngü bittiğinde i ve dolap kaçta kalmış?",
        ipuclari: [
          "Fonksiyonlar döngü sırasında değil, döngü bittikten sonra çalışıyor.",
          "var ile tanımlanan değişken bütün turlarda aynı değişkendir.",
        ],
      },
      {
        ad: "Her tura kendi değişkenini ver",
        gorev: "Her fonksiyon kendi turundaki dolabı ve sırayı hatırlasın.",
        ipuclari: [
          "let ve const süslü parantezle sınırlıdır; her turda yenisi oluşur.",
        ],
      },
      {
        ad: "Asıl listeye dokunma",
        gorev:
          "Görevler hazırlandıktan sonra verilen dizi değişse bile hazır görevler doğru dolabı açsın.",
        ipuclari: [
          "Fonksiyonun içinde dolaplar[i] yazarsan değeri çalıştığı anda okur.",
          "Değeri döngü içinde bir const değişkenine al.",
        ],
      },
    ],
    baslangic: kod(`
function gorevler(dolaplar) {
  const sonuc = [];
  for (var i = 0; i < dolaplar.length; i++) {
    var dolap = dolaplar[i];
    sonuc.push(() => i + 1 + '. ' + dolap + ' açıldı');
  }
  return sonuc;
}

for (const gorev of gorevler(['A1', 'A2', 'B1'])) console.log(gorev());`),
    hatalar: [
      {
        hata: "Yalnız i için let yazmak",
        neden:
          "Sıra düzelir ama dolap hâlâ var ile tanımlıdır; bütün satırlarda son dolabın adı çıkar.",
      },
      {
        hata: "Fonksiyonu döngüde hemen çağırmak",
        neden:
          "Listeye görev yerine metin girer; dolap, istenince değil sabah açılmış olur.",
      },
      {
        hata: "var bildirimlerini döngünün üstüne taşımak",
        neden:
          "Tarayıcı bildirimi zaten fonksiyonun başındaymış gibi işler (hoisting); sonuç değişmez.",
      },
    ],
    sinirlar: [
      "Boş liste",
      "Tek dolap",
      "Görevlerin ters sırayla çalıştırılması",
      "Listenin sonradan değişmesi",
    ],
    cozum: kod(`
function gorevler(dolaplar) {
  const sonuc = [];
  for (let i = 0; i < dolaplar.length; i++) {
    const dolap = dolaplar[i];
    sonuc.push(() => i + 1 + '. ' + dolap + ' açıldı');
  }
  return sonuc;
}`),
    alternatif: {
      ad: "map ile",
      kod: kod(`
function gorevler(dolaplar) {
  return dolaplar.map((dolap, i) => () => i + 1 + '. ' + dolap + ' açıldı');
}`),
      fark: "map her öğe için fonksiyonu yeniden çağırır; dolap ve i o çağrının kendi değişkenleridir. Kapsam hatasına yer kalmaz.",
    },
    oz: [
      "Döngü içinde let ile tanımlanan değişken kaç kez oluşur?",
      "Aynı hata düğmelere olay bağlarken nasıl görünürdü?",
      "var yazan eski bir kodda ilk neye bakarsın?",
    ],
    sinamalar: [
      {
        id: "dogru",
        title: "Her görev kendi dolabını açar",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "Üç dolap",
            "gorevler(['A1', 'A2', 'B1']).map((g) => g())",
            ["1. A1 açıldı", "2. A2 açıldı", "3. B1 açıldı"],
          ],
          ["Tek dolap", "gorevler(['C9'])[0]()", "1. C9 açıldı"],
          [
            "Ters sıra",
            "gorevler(['A1', 'A2']).reverse().map((g) => g())",
            ["2. A2 açıldı", "1. A1 açıldı"],
          ],
        ],
      },
      {
        id: "uc",
        title: "Uç durumlar",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Boş liste", "gorevler([])", []],
          [
            "Liste sonradan değişti",
            "(() => { const d = ['A1', 'A2']; const g = gorevler(d); d[0] = 'Z9'; return g[0](); })()",
            "1. A1 açıldı",
          ],
          [
            "İki kez çalışan görev",
            "(() => { const g = gorevler(['A1', 'A2']); g[1](); return g[1](); })()",
            "2. A2 açıldı",
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.fis-ayikla",
    ad: "Fişte NaN yazan toplam",
    sure: "20–30 dakika",
    senaryo:
      "Mahalle bakkalının yeni kasasında toplam bazen NaN, bazen 01050 gibi bir sayı çıkıyor. Kayıtlar tarayıcı formundan geldiği için kimi fiyat sayı, kimi metin. Önce hatanın hangi satırda doğduğunu bul, sonra düzelt.",
    hedefler: [
      "Bir değerin türünü typeof ile görmek",
      "Hatayı ilk bozulduğu satıra kadar geri izlemek",
      "Okunamayan kaydı toplamı bozmadan bildirmek",
    ],
    dersler: [
      ["javascript.j01-veri-turleri", "Veri türleri"],
      ["javascript.j01-tur-donusumleri", "Tür dönüşümleri"],
      ["javascript.j11-hata-ayiklama", "Hata ayıklama"],
    ],
    ornekler: [
      {
        ad: "Karışık türler",
        giris:
          "fis([{ ad: 'Süt', fiyat: 30 }, { ad: 'Ekmek', fiyat: '12.5' }])",
        cikis: "{ toplam: 42.5, okunamayan: [] }",
      },
      {
        ad: "Fiyatı boş kalan ürün",
        giris: "fis([{ ad: 'Süt', fiyat: 30 }, { ad: 'Sakız', fiyat: '' }])",
        cikis: "{ toplam: 30, okunamayan: ['Sakız'] }",
      },
    ],
    adimlar: [
      {
        ad: "Belirtiyi yaz",
        gorev:
          "Döngünün içine console.log(u.ad, typeof u.fiyat, toplam) ekle. toplam hangi üründen sonra bozuluyor?",
        ipuclari: [
          "Sayı + metin işlemi toplama değil, birleştirmedir.",
          "Sonuç bir kez metin olunca sonraki toplamalar da birleştirme olur.",
        ],
      },
      {
        ad: "Tek yerde çevir",
        gorev: "Her fiyatı döngünün başında bir kez sayıya çevir.",
        ipuclari: [
          "Number('12.5') 12.5 verir.",
          "Number('') 0, Number(null) da 0 verir; bunlar gerçek fiyat değildir.",
        ],
      },
      {
        ad: "Okunamayanı ayır",
        gorev:
          "Fiyatı boş, eksik ya da sayı olmayan ürünü toplama katma; adını okunamayan listesine ekle.",
        ipuclari: [
          "Number.isFinite, NaN ve sonsuz değerler için false verir.",
          "Fiyatı gerçekten 0 olan ürün geçerlidir.",
        ],
      },
    ],
    baslangic: kod(`
function fis(urunler) {
  let toplam = 0;
  const okunamayan = [];
  for (const u of urunler) {
    toplam = toplam + u.fiyat;
  }
  return { toplam, okunamayan };
}

console.log(fis([
  { ad: 'Süt', fiyat: 30 },
  { ad: 'Ekmek', fiyat: '12.5' },
  { ad: 'Sakız', fiyat: '' },
]));`),
    hatalar: [
      {
        hata: "Yalnız en sonda Number(toplam) yazmak",
        neden:
          "Metin çoktan yanlış birleşmiştir: 0, 30 ve '12.5' önce “3012.5” olur, sonra sayıya çevrilir.",
      },
      {
        hata: "u.fiyat || 0 ile boşları geçmek",
        neden:
          "Eksik fiyat sessizce 0 sayılır; bakkal ürünü bedava verdiğini fark etmez.",
      },
      {
        hata: "isNaN(u.fiyat) ile yetinmek",
        neden:
          "isNaN('') false verir, çünkü boş metin önce 0'a çevrilir. Boş metni ayrıca sormalısın.",
      },
    ],
    sinirlar: [
      "Fiyatı 0 olan ürün",
      "Boş metin, yalnız boşluk, null ve undefined",
      "'on lira' gibi yazıyla girilmiş fiyat",
      "Boş fiş",
    ],
    cozum: kod(`
function fiyatOku(deger) {
  if (typeof deger === 'number') return Number.isFinite(deger) ? deger : null;
  if (typeof deger !== 'string' || deger.trim() === '') return null;
  const sayi = Number(deger);
  return Number.isFinite(sayi) ? sayi : null;
}

function fis(urunler) {
  let toplam = 0;
  const okunamayan = [];
  for (const u of urunler) {
    const fiyat = fiyatOku(u.fiyat);
    if (fiyat === null) okunamayan.push(u.ad);
    else toplam += fiyat;
  }
  return { toplam, okunamayan };
}`),
    alternatif: {
      ad: "parseFloat ile",
      kod: kod(`
function fis(urunler) {
  const okunan = urunler.map((u) => ({ ad: u.ad, fiyat: parseFloat(u.fiyat) }));
  const gecerli = okunan.filter((u) => Number.isFinite(u.fiyat));
  return {
    toplam: gecerli.reduce((t, u) => t + u.fiyat, 0),
    okunamayan: okunan.filter((u) => !Number.isFinite(u.fiyat)).map((u) => u.ad),
  };
}`),
      fark: "parseFloat boş metinde NaN verdiği için ayrıca sormak gerekmez. Ama '12 TL' metnini 12 diye okur; buna izin vermek istemiyorsan Number daha katıdır.",
    },
    oz: [
      "typeof NaN ne yazar, neden şaşırtıcıdır?",
      "Hatayı sonuçtan başa doğru izlemek neden daha hızlıydı?",
      "Formdan gelen her değerin metin olduğunu bilsen dönüşümü nereye koyardın?",
    ],
    sinamalar: [
      {
        id: "tur",
        title: "Sayı ve metin fiyatlar toplanır",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "Karışık",
            "fis([{ ad: 'Süt', fiyat: 30 }, { ad: 'Ekmek', fiyat: '12.5' }])",
            { toplam: 42.5, okunamayan: [] },
          ],
          [
            "Hepsi metin",
            "fis([{ ad: 'A', fiyat: '10' }, { ad: 'B', fiyat: '50' }]).toplam",
            60,
          ],
          ["Boş fiş", "fis([])", { toplam: 0, okunamayan: [] }],
        ],
      },
      {
        id: "bozuk",
        title: "Okunamayan fiyat bildirilir",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          [
            "Boş ve eksik",
            "fis([{ ad: 'A', fiyat: '' }, { ad: 'B' }, { ad: 'C', fiyat: null }, { ad: 'D', fiyat: 5 }])",
            { toplam: 5, okunamayan: ["A", "B", "C"] },
          ],
          [
            "Yalnız boşluk",
            "fis([{ ad: 'A', fiyat: '  ' }]).okunamayan",
            ["A"],
          ],
          [
            "Yazıyla fiyat",
            "fis([{ ad: 'A', fiyat: 'on lira' }, { ad: 'B', fiyat: 7 }])",
            { toplam: 7, okunamayan: ["A"] },
          ],
          [
            "Bedava ürün",
            "fis([{ ad: 'Poşet', fiyat: 0 }, { ad: 'Kart', fiyat: '0' }])",
            { toplam: 0, okunamayan: [] },
          ],
        ],
      },
    ],
  },
];
