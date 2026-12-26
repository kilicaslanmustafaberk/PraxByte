/** Meslek görevi (0.9.5): JavaScript geliştiricisi. Şirket, kişi ve veriler uydurmadır. */
import { kod, type Uygulama } from "./tip.ts";

export const IS_JS: Uygulama[] = [
  {
    id: "javascript.uygulama.is-randevu",
    ad: "Üst üste binen randevular",
    sure: "35–50 dakika",
    senaryo:
      "Bir diş kliniğinin randevu sayfası, boş saatleri listeliyor. Bazı hastalara, önceki hastanın işi sürerken saat verilmiş. Boş saatleri bulan fonksiyonu düzelteceksin.",
    is: {
      rol: "JavaScript geliştiricisi",
      yer: "İnci Ajans · Web ekibi",
      kimden: "Proje yöneticisi",
      ileti:
        "Klinik aradı: 09.30’da başlayıp 45 dakika süren bir işlem varken sistem 10.00’u boş göstermiş. Bir de 12.00’de kapanıyorlar ama 12.00’ye randevu verilebiliyor. bosSaatler fonksiyonunu düzeltmen yeterli; sayfa onun döndürdüğü listeyi aynen gösteriyor.",
      kabul: [
        "Fonksiyon, açılıştan başlayıp her `sure` dakikada bir gelen saatlere bakar ve boş olanları 'SS:DD' yazımıyla dizi olarak döndürür.",
        "Verilen saatten başlayan randevu, dolu bir aralıkla hiç çakışmaz.",
        "Randevu en geç kapanışta biter.",
        "Biri biterken ötekinin başlaması çakışma değildir.",
      ],
      teslim:
        "Fonksiyon yalnız aynı saatte başlayan randevulara bakıyordu; artık aralıkların çakışmasına bakıyor ve kapanışı aşan saati vermiyor. Bitişik randevuyu ve bütün gün dolu olmasını denedim. Aynı saate iki kişinin aynı anda basması bu fonksiyonla önlenemez; kayıt sırasında sunucu da denetlemeli.",
    },
    hedefler: [
      "Saat metnini dakikaya çevirip hesaplamak",
      "İki aralığın çakışıp çakışmadığını tek koşulla bulmak",
      "Sınırdaki saatleri doğru saymak",
    ],
    dersler: [
      ["javascript.j07-metin-islemleri", "Metin işlemleri"],
      ["javascript.j05-map-filter-reduce", "map, filter ve reduce"],
      ["javascript.j04-fonksiyonlar", "Fonksiyonlar"],
    ],
    ornekler: [
      {
        ad: "Klinikte yaşanan durum",
        giris:
          "bosSaatler('09:00', '12:00', 30,\n  [{ bas: '09:30', bit: '10:15' }])",
        cikis: "['09:00', '10:30', '11:00', '11:30']",
      },
    ],
    adimlar: [
      {
        ad: "Hatayı yeniden üret",
        gorev:
          "Eski kodu örnekle çalıştır. Fazladan gelen saatleri bul ve nedenini yaz.",
        ipuclari: [
          "10:00 fazladan gelir: 10:15’e kadar süren iş ona çarpar.",
          "12:00 da gelir: o saatte başlayan randevu 12:30’da biter.",
        ],
      },
      {
        ad: "Saatleri sayıya çevir",
        gorev: "'09:30' metnini gece yarısından beri geçen dakikaya çevir.",
        ipuclari: [
          "split(':') iki parça verir; ikisini de Number ile çevir.",
          "saat * 60 + dakika",
        ],
      },
      {
        ad: "Çakışmayı yaz",
        gorev: "Bir randevunun dolu aralıkla çakıştığını bulan koşulu yaz.",
        ipuclari: [
          "İki aralık, her biri ötekinin bitişinden önce başlıyorsa çakışır.",
          "Küçüktür kullan; küçük eşittir yazarsan bitişik randevu da çakışma sayılır.",
        ],
      },
      {
        ad: "Kapanışı koru",
        gorev: "Döngüyü, randevu kapanışta ya da önce bitecek biçimde sınırla.",
        ipuclari: ["Koşul: başlangıç + süre <= kapanış."],
      },
    ],
    baslangic: kod(`
function bosSaatler(acilis, kapanis, sure, dolu) {
  const dakika = (s) => {
    const [saat, dk] = s.split(':').map(Number);
    return saat * 60 + dk;
  };
  const yazi = (d) =>
    String(Math.floor(d / 60)).padStart(2, '0') + ':' + String(d % 60).padStart(2, '0');
  const sonuc = [];
  for (let d = dakika(acilis); d <= dakika(kapanis); d += sure) {
    const alinmis = dolu.some((r) => r.bas === yazi(d));
    if (!alinmis) sonuc.push(yazi(d));
  }
  return sonuc;
}

console.log(bosSaatler('09:00', '12:00', 30, [{ bas: '09:30', bit: '10:15' }]));`),
    hatalar: [
      {
        hata: "Bitişik saat de dolu görünüyor",
        neden:
          "Koşulda <= kullanılmış. 10:00’da biten iş, 10:00’da başlayanla çakışmaz.",
      },
      {
        hata: "Uzun işlem kısa randevuyu içine alınca kaçıyor",
        neden:
          "Yalnız başlangıcın ya da yalnız bitişin aralıkta olmasına bakılmış. İki aralığın birbirine göre konumuna bak.",
      },
      {
        hata: "Son saat kapanışı aşıyor",
        neden:
          "Döngü, başlangıcı kapanışla karşılaştırıyor. Bitişi karşılaştır.",
      },
    ],
    sinirlar: [
      "Hiç randevu yok",
      "Bütün gün dolu",
      "Biri biterken başlayan randevu",
      "Süreye tam bölünmeyen çalışma saati",
    ],
    cozum: kod(`
function bosSaatler(acilis, kapanis, sure, dolu) {
  const dakika = (s) => {
    const [saat, dk] = s.split(':').map(Number);
    return saat * 60 + dk;
  };
  const yazi = (d) =>
    String(Math.floor(d / 60)).padStart(2, '0') + ':' + String(d % 60).padStart(2, '0');
  const sonuc = [];
  for (let d = dakika(acilis); d + sure <= dakika(kapanis); d += sure) {
    const cakisir = dolu.some((r) => dakika(r.bas) < d + sure && d < dakika(r.bit));
    if (!cakisir) sonuc.push(yazi(d));
  }
  return sonuc;
}`),
    alternatif: {
      ad: "Önce bütün saatleri üretip sonra elemek",
      kod: kod(`
const dakika = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
const yazi = (d) =>
  [Math.floor(d / 60), d % 60].map((n) => String(n).padStart(2, '0')).join(':');

function bosSaatler(acilis, kapanis, sure, dolu) {
  const bas = dakika(acilis);
  const adet = Math.floor((dakika(kapanis) - bas) / sure);
  return Array.from({ length: Math.max(0, adet) }, (_, i) => bas + i * sure)
    .filter((d) => dolu.every((r) => d + sure <= dakika(r.bas) || d >= dakika(r.bit)))
    .map(yazi);
}`),
      fark: "Koşul tersinden okunur: her dolu aralığın ya önünde ya arkasında kalan saatler seçilir. Adımlar ayrı olduğu için her birini tek başına yazdırıp görebilirsin.",
    },
    oz: [
      "Çakışma koşulunu çizerek açıklayabiliyorum.",
      "Hatanın hangi satırdan geldiğini, düzeltmeden önce yeniden ürettim.",
      "Bu fonksiyonun önleyemeyeceği bir durumu notuma yazdım.",
    ],
    sinamalar: [
      {
        id: "klinik",
        title: "Klinikte yaşanan durum",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "09:30–10:15 dolu",
            "bosSaatler('09:00', '12:00', 30, [{ bas: '09:30', bit: '10:15' }])",
            ["09:00", "10:30", "11:00", "11:30"],
          ],
        ],
      },
      {
        id: "bitisik",
        title: "Bitişik randevular",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          [
            "10:00–10:30 dolu",
            "bosSaatler('09:30', '11:00', 30, [{ bas: '10:00', bit: '10:30' }])",
            ["09:30", "10:30"],
          ],
        ],
      },
      {
        id: "kisa",
        title: "Kısa işin uzun randevuya düşmesi",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          [
            "13:20–13:30 dolu, süre 60",
            "bosSaatler('13:00', '16:00', 60, [{ bas: '13:20', bit: '13:30' }])",
            ["14:00", "15:00"],
          ],
        ],
      },
      {
        id: "uclar",
        title: "Boş gün, dolu gün ve artan süre",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          [
            "Hiç randevu yok",
            "bosSaatler('08:00', '09:10', 30, [])",
            ["08:00", "08:30"],
          ],
          [
            "Bütün gün dolu",
            "bosSaatler('08:00', '10:00', 30, [{ bas: '08:00', bit: '10:00' }])",
            [],
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.is-kayit-formu",
    ad: "Telefonda gönderilemeyen kayıt formu",
    sure: "35–50 dakika",
    senaryo:
      "Bir spor salonunun kayıt formu telefondan doldurulunca “Geçersiz bilgi” yazıp duruyor; hangi alanın yanlış olduğu belli değil. Formu denetleyen fonksiyonu düzelteceksin.",
    is: {
      rol: "Frontend geliştiricisi",
      yer: "Dalga Spor · Üyelik sayfası",
      kimden: "Ürün sorumlusu",
      ileti:
        "Telefon klavyesi adın sonuna boşluk koyuyor, numarayı da boşluklu yazıyorlar; ikisinde de form reddediyor. Kabul etsin. Hata varsa her alanın altında ne yapılacağı yazsın, küçük ekranda en üste çıkıp aramasınlar. Sayfa, fonksiyonun döndürdüğü nesneyi alanların altına yazıyor.",
      kabul: [
        "dogrula(form), her hatalı alan için bir ileti içeren nesne döndürür; hata yoksa nesne boştur.",
        "ad: baştaki ve sondaki boşluk atılınca boşsa 'Adını yaz.'",
        "telefon: boşluk, ayraç ve kısa çizgi atılınca 05 ile başlayan 11 rakam değilse '05 ile başlayan 11 rakam yaz.'",
        "eposta: içinde boşluk varsa, @ yoksa ya da @ sonrasında nokta yoksa 'E-postayı ad@ornek.com biçiminde yaz.'",
        "Bütün hatalar aynı anda döner.",
      ],
      teslim:
        "Form artık ilk hatada durmuyor; her alanın iletisini ayrı veriyor. Boşluklu telefon ve sonu boşluklu ad kabul ediliyor. Bu denetim yalnız kullanıcıya yardım içindir: tarayıcı atlanabilir, sunucu aynı kuralları yeniden denetlemeli. E-postanın gerçekten var olduğu ancak onay iletisiyle anlaşılır.",
    },
    hedefler: [
      "Kullanıcının yazdığını temizleyip sonra denetlemek",
      "Hataları alan adıyla birlikte toplamak",
      "Ne yapılacağını söyleyen ileti yazmak",
    ],
    dersler: [
      ["javascript.j08-formlar", "Form işlemleri"],
      ["javascript.j07-duzenli-ifadeler", "Düzenli ifadeler"],
      ["javascript.j07-metin-islemleri", "Metin işlemleri"],
    ],
    ornekler: [
      {
        ad: "Telefondan doldurulan form",
        giris:
          "dogrula({ ad: 'Ece ', telefon: '0555 000 00 00', eposta: 'ece@ornek.com' })",
        cikis: "{}",
      },
      {
        ad: "İki hata birden",
        giris: "dogrula({ ad: ' ', telefon: '0555 000 00 00', eposta: 'ece' })",
        cikis:
          "{ ad: 'Adını yaz.', eposta: 'E-postayı ad@ornek.com biçiminde yaz.' }",
      },
    ],
    adimlar: [
      {
        ad: "Hatayı yeniden üret",
        gorev:
          "Başlangıçtaki kodu ilk örnekle çalıştır. Hangi koşul doğru bilgiyi reddediyor?",
        ipuclari: ["Telefonun uzunluğu boşluklarla birlikte 14 oluyor."],
      },
      {
        ad: "Önce temizle",
        gorev: "Denetimden önce boşlukları ve telefondaki ayraçları at.",
        ipuclari: [
          "trim yalnız baştaki ve sondaki boşluğu atar.",
          "replace(/[\\s()-]/g, '') telefondaki süsleri siler.",
        ],
      },
      {
        ad: "Hataları topla",
        gorev:
          "İlk hatada return yazmak yerine her hatayı alanın adıyla bir nesneye koy.",
        ipuclari: ["const h = {}; ... h.ad = 'Adını yaz.'; ... return h;"],
      },
      {
        ad: "E-postayı denetle",
        gorev: "Kalıbı metnin tamamına uygula; ortasındaki bir parçaya değil.",
        ipuclari: [
          "/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/ kabul koşulundaki üç kuralı da kapsar.",
        ],
      },
    ],
    baslangic: kod(`
function dogrula(form) {
  if (form.ad === '') return 'Geçersiz bilgi';
  if (form.telefon.length !== 11) return 'Geçersiz bilgi';
  if (!form.eposta.includes('@')) return 'Geçersiz bilgi';
  return {};
}

console.log(dogrula({ ad: 'Ece ', telefon: '0555 000 00 00', eposta: 'ece@ornek.com' }));`),
    hatalar: [
      {
        hata: "Yalnız ilk hata görünüyor",
        neden:
          "İlk koşulda return yazılmış. Kullanıcı bir hatayı düzeltip gönderir, sonra ikincisini öğrenir.",
      },
      {
        hata: "Harfli telefon kabul ediliyor",
        neden:
          "Yalnız uzunluğa bakılmış. /^05\\d{9}$/ hem başlangıcı hem rakamları denetler.",
      },
      {
        hata: "“a@b.com, c@d.com” kabul ediliyor",
        neden: "Kalıpta ^ ve $ yok; metnin bir parçası uyunca yetiyor.",
      },
    ],
    sinirlar: [
      "Yalnız boşluktan oluşan ad",
      "Harf içeren telefon",
      "Noktasız e-posta",
    ],
    cozum: kod(`
function dogrula(form) {
  const h = {};
  if (!form.ad.trim()) h.ad = 'Adını yaz.';
  const telefon = form.telefon.replace(/[\\s()-]/g, '');
  if (!/^05\\d{9}$/.test(telefon)) h.telefon = '05 ile başlayan 11 rakam yaz.';
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(form.eposta.trim())) {
    h.eposta = 'E-postayı ad@ornek.com biçiminde yaz.';
  }
  return h;
}`),
    alternatif: {
      ad: "Kuralları listede tutmak",
      kod: kod(`
const KURALLAR = [
  ['ad', (x) => x.trim() !== '', 'Adını yaz.'],
  [
    'telefon',
    (x) => /^05\\d{9}$/.test(x.replace(/[\\s()-]/g, '')),
    '05 ile başlayan 11 rakam yaz.',
  ],
  [
    'eposta',
    (x) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(x.trim()),
    'E-postayı ad@ornek.com biçiminde yaz.',
  ],
];

const dogrula = (form) =>
  Object.fromEntries(
    KURALLAR.filter(([alan, uygun]) => !uygun(form[alan])).map(([alan, , ileti]) => [alan, ileti]),
  );`),
      fark: "Yeni alan eklemek için listeye bir satır yazılır. Alanlar birbirine bağlıysa, örneğin iki parola aynı olmalıysa ilk yazım daha kolay genişler.",
    },
    oz: [
      "Her iletinin kullanıcıya ne yapacağını söylediğini denetledim.",
      "Tarayıcıdaki denetimin neden güvenlik sağlamadığını açıklayabiliyorum.",
      "Üç alanı birden yanlış doldurup denedim.",
    ],
    sinamalar: [
      {
        id: "telefon",
        title: "Telefondan doldurulan form",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "Boşluklu ama doğru",
            "dogrula({ ad: 'Ece ', telefon: '0555 000 00 00', eposta: 'ece@ornek.com' })",
            {},
          ],
          [
            "Ayraçlı numara",
            "dogrula({ ad: 'Can', telefon: '(0555) 000-00-00', eposta: ' can@ornek.com ' })",
            {},
          ],
        ],
      },
      {
        id: "hepsi",
        title: "Bütün hatalar birlikte",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          [
            "Üç hata",
            "dogrula({ ad: '  ', telefon: '', eposta: '' })",
            {
              ad: "Adını yaz.",
              telefon: "05 ile başlayan 11 rakam yaz.",
              eposta: "E-postayı ad@ornek.com biçiminde yaz.",
            },
          ],
        ],
      },
      {
        id: "sinir",
        title: "Aldatıcı değerler",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          [
            "Harfli telefon",
            "Object.keys(dogrula({ ad: 'A', telefon: '05abcdefghi', eposta: 'a@b.co' }))",
            ["telefon"],
          ],
          [
            "Noktasız e-posta",
            "Object.keys(dogrula({ ad: 'A', telefon: '05550000000', eposta: 'a@b' }))",
            ["eposta"],
          ],
          [
            "İki adres",
            "Object.keys(dogrula({ ad: 'A', telefon: '05550000000', eposta: 'a@b.co, c@d.co' }))",
            ["eposta"],
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.is-sinir-degerleri",
    ad: "Bilet adedinin sınır değerleri",
    sure: "25–35 dakika",
    senaryo:
      "Sinemanın bilet sayfası 1 ile 10 arasında bilet satmalı. Sınamalar hep 5 biletle yapılmış, 0 ve 11 bilet satılabildiği fark edilmemiş. Her alan için denenecek değerleri üreten aracı yazacaksın.",
    is: {
      rol: "Yazılım test uzmanı",
      yer: "Perde Sinemaları · Test ekibi",
      kimden: "Test yöneticisi",
      ileti:
        "Hatalar hep sınırda çıkıyor. En az ve en çok değeri vereyim, bana sınırın bir altını, kendisini ve bir üstünü üret. Yanında geçerli mi, geçersiz mi yazsın ki sonucu gözle karşılaştırmayalım. Aynı değeri iki kez deneyip zaman harcamayalım.",
      kabul: [
        "sinirDegerleri(enAz, enCok) bir dizi döndürür. Her öğe { deger, gecerli } biçimindedir.",
        "İki sınırın bir altı, kendisi ve bir üstü bulunur.",
        "Değerler sayı olarak küçükten büyüğe dizilir ve hiçbiri tekrar etmez.",
        "gecerli, değer iki sınırın içindeyse ya da sınırın kendisiyse true olur.",
      ],
      teslim:
        "Araç iki sınırın çevresindeki değerleri, beklenen sonuçla birlikte üretiyor. Sınırların bitişik ya da eşit olduğu durumda tekrar yok; eksi sayılarla da denedim. Yalnız tam sayılar için geçerli. Boş alan, ondalık sayı ve harf girişi ayrıca denenmeli.",
    },
    hedefler: [
      "Sınır değer analizini uygulamak",
      "Beklenen sonucu sınamanın içine yazmak",
      "Sayıları doğru sıralamak ve tekrarı ayıklamak",
    ],
    dersler: [
      ["javascript.j11-birim-sinama", "Birim sınama"],
      ["javascript.j06-map-ve-set", "Map ve Set"],
      ["javascript.j05-siralama", "Sıralama"],
    ],
    ornekler: [
      {
        ad: "En az 1, en çok 10 bilet",
        giris: "sinirDegerleri(1, 10).map((s) => s.deger)",
        cikis: "[0, 1, 2, 9, 10, 11]",
      },
    ],
    adimlar: [
      {
        ad: "Değerleri elle bul",
        gorev:
          "1 ile 10 için denenecek altı değeri ve beklenen sonuçlarını yaz.",
        ipuclari: ["0 ve 11 geçersiz; 1, 2, 9 ve 10 geçerlidir."],
      },
      {
        ad: "Tekrarı ayıkla",
        gorev:
          "Sınırlar 3 ve 4 olduğunda hangi değerlerin tekrar ettiğini bul.",
        ipuclari: [
          "3’ün bir üstü 4, 4’ün bir altı 3’tür; ikisi de zaten listede.",
          "Set aynı sayıyı bir kez tutar.",
        ],
      },
      {
        ad: "Sırala ve işaretle",
        gorev:
          "Değerleri sayı olarak sırala, her birinin yanına geçerli olup olmadığını yaz.",
        ipuclari: [
          "sort() tek başına sayıları metin gibi sıralar; karşılaştırma fonksiyonu ver.",
          "deger >= enAz && deger <= enCok",
        ],
      },
    ],
    baslangic: kod(`
function sinirDegerleri(enAz, enCok) {
  const l = [enAz, enAz + 1, enCok - 1, enCok];
  return l.sort().map((deger) => ({ deger, gecerli: true }));
}

console.log(sinirDegerleri(1, 10));`),
    hatalar: [
      {
        hata: "10, 2’den önce geliyor",
        neden:
          "sort() karşılaştırma fonksiyonu almadan değerleri metne çevirir. (a, b) => a - b ver.",
      },
      {
        hata: "Yalnız geçerli değerler üretiliyor",
        neden:
          "Hata çoğu zaman sınırın dışındaki ilk değerde ortaya çıkar. enAz - 1 ve enCok + 1 eklenmeli.",
      },
      {
        hata: "Sınırlar yakınken aynı değer iki kez deneniyor",
        neden: "Liste tekrar ayıklanmadan döndürülmüş. Önce Set’ten geçir.",
      },
    ],
    sinirlar: [
      "enAz ile enCok bitişik",
      "enAz ile enCok eşit",
      "Eksi sınırlar",
    ],
    cozum: kod(`
function sinirDegerleri(enAz, enCok) {
  const adaylar = [enAz, enCok].flatMap((s) => [s - 1, s, s + 1]);
  return [...new Set(adaylar)]
    .sort((a, b) => a - b)
    .map((deger) => ({ deger, gecerli: deger >= enAz && deger <= enCok }));
}`),
    alternatif: {
      ad: "Aralığı tarayıp sınıra yakın olanı seçmek",
      kod: kod(`
function sinirDegerleri(enAz, enCok) {
  const sonuc = [];
  const ekle = (deger) =>
    sonuc.push({ deger, gecerli: deger >= enAz && deger <= enCok });
  for (let d = enAz - 1; d <= enAz + 1; d++) ekle(d);
  for (let d = Math.max(enCok - 1, enAz + 2); d <= enCok + 1; d++) ekle(d);
  return sonuc;
}`),
      fark: "Değerler baştan sıralı ve tekrarsız üretilir; sıralama gerekmez. Ama ikinci döngünün başlangıcını anlamak ilk yazımdan daha çok dikkat ister.",
    },
    oz: [
      "Neden yalnız ortadaki değerle denemenin yetmediğini örnekle anlatabiliyorum.",
      "Beklenen sonucu çalıştırmadan önce yazdım.",
      "Bu aracın üretmediği girişleri notuma ekledim.",
    ],
    sinamalar: [
      {
        id: "bilet",
        title: "1 ile 10 arası bilet",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "Değerler",
            "sinirDegerleri(1, 10).map((s) => s.deger)",
            [0, 1, 2, 9, 10, 11],
          ],
          [
            "Beklenen sonuçlar",
            "sinirDegerleri(1, 10).map((s) => s.gecerli)",
            [false, true, true, true, true, false],
          ],
        ],
      },
      {
        id: "yakin",
        title: "Yakın ve eşit sınırlar",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["3 ile 4", "sinirDegerleri(3, 4).map((s) => s.deger)", [2, 3, 4, 5]],
          [
            "5 ile 5",
            "sinirDegerleri(5, 5)",
            [
              { deger: 4, gecerli: false },
              { deger: 5, gecerli: true },
              { deger: 6, gecerli: false },
            ],
          ],
        ],
      },
      {
        id: "eksi",
        title: "Eksi sınırlar",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          [
            "-20 ile 100",
            "sinirDegerleri(-20, 100).map((s) => s.deger)",
            [-21, -20, -19, 99, 100, 101],
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.is-kargo-sinamasi",
    ad: "Hatalı sürümü yakalayan sınama",
    sure: "35–50 dakika",
    senaryo:
      "Kargo ücretini hesaplayan fonksiyonun hatalı bir sürümü yayına çıkmış, çünkü tek sınama yalnız 100 TL’lik sepeti deniyormuş. Bu kez fonksiyonu değil, onu denetleyen sınamayı yazacaksın.",
    is: {
      rol: "Yazılım test uzmanı",
      yer: "Sepet Pazar · Yayın ekibi",
      kimden: "Yayın sorumlusu",
      ileti:
        "Kural basit: 300 TL ve üstü ücretsiz, altı 40 TL. Sıfır ya da eksi tutar gelirse fonksiyon RangeError fırlatmalı. Bana bir fonksiyon ver, içine kargo fonksiyonunu koyayım; doğruysa true, hatalıysa false desin. Sınama kendi kendine çökmesin, yayın hattını durduruyor.",
      kabul: [
        "kabulEdilir(kargo), verilen kargo fonksiyonu bütün kurala uyuyorsa true, uymuyorsa false döndürür.",
        "300 TL altı 40, 300 TL ve üstü 0 beklenir. Kuruşlu tutarlar da denenir.",
        "Sıfır ve eksi tutarda RangeError beklenir; başka bir hata kabul edilmez.",
        "Denetlenen fonksiyon beklenmedik bir hata fırlatırsa sonuç false olur, sınama çökmez.",
      ],
      teslim:
        "Sınama sınırın iki yanını (299,99 ve 300), sıfırı ve eksi tutarı deniyor. Bilerek bozduğum sürümlerin hepsini yakaladı, doğru sürümü kabul etti. Çok büyük tutarı ve sayı olmayan girişi denemiyor; kuralda da yazmıyor, birlikte karar verelim.",
    },
    hedefler: [
      "Sınamanın kendisini hatalı kodla denemek",
      "Hata fırlatılmasını beklemek",
      "Sınırın iki yanını seçmek",
    ],
    dersler: [
      ["javascript.j11-birim-sinama", "Birim sınama"],
      ["javascript.j07-hata-yonetimi", "Hata yönetimi"],
      ["javascript.j04-callback", "Callback"],
    ],
    ornekler: [
      {
        ad: "Sınırı yanlış yazılmış sürüm",
        giris: "kabulEdilir((t) => (t > 300 ? 0 : 40))",
        cikis: "false",
      },
    ],
    adimlar: [
      {
        ad: "Hatalı sürümleri düşün",
        gorev:
          "Bu fonksiyon hangi yollarla yanlış yazılabilir? En az dört hatalı sürüm yaz.",
        ipuclari: [
          "> ile >= karışabilir, sınır 299 olabilir, tutar yuvarlanabilir, hata hiç fırlatılmayabilir.",
        ],
      },
      {
        ad: "Değerleri seç",
        gorev: "Her hatalı sürümü yakalayan en az bir tutar bul.",
        ipuclari: [
          "300 ile > hatasını, 299.99 ile yuvarlama hatasını yakalarsın.",
          "0 ayrı denenmeli; yalnız eksi sayıya bakan sürüm onu kaçırır.",
        ],
      },
      {
        ad: "Beklenen hatayı denetle",
        gorev:
          "Fonksiyonu try içinde çağır. Hata gelmezse de yanlış türde gelirse de false döndür.",
        ipuclari: [
          "catch (e) içinde e instanceof RangeError sonucunu döndür.",
          "try’dan hatasız çıkıldıysa beklenen hata gelmemiştir.",
        ],
      },
      {
        ad: "Çökmeyi önle",
        gorev:
          "Geçerli tutarda hata fırlatan bir sürüm ver ve sınamanın false döndürdüğünü gör.",
        ipuclari: ["Değer denetimini de try içine al."],
      },
    ],
    baslangic: kod(`
function kabulEdilir(kargo) {
  return kargo(100) === 40 && kargo(500) === 0;
}

const dogru = (t) => {
  if (t <= 0) throw new RangeError('Tutar sıfırdan büyük olmalı');
  return t >= 300 ? 0 : 40;
};
console.log(kabulEdilir(dogru));
console.log(kabulEdilir((t) => (t > 300 ? 0 : 40)));`),
    hatalar: [
      {
        hata: "Hatalı sürüm de true alıyor",
        neden:
          "Seçilen tutarlar sınırdan uzak. 100 ve 500, > ile >= arasındaki farkı göstermez.",
      },
      {
        hata: "Her hata kabul ediliyor",
        neden:
          "catch hatanın türüne bakmadan true demiş. Yazım yanlışından gelen TypeError da geçmiş olur.",
      },
      {
        hata: "Sınama hatayla duruyor",
        neden:
          "Geçerli tutarı deneyen çağrı try dışında kalmış. Bozuk sürüm orada hata fırlatınca sonuç dönmez.",
      },
    ],
    sinirlar: ["Tam 300 TL", "299,99 TL", "Sıfır tutar", "Yanlış türde hata"],
    cozum: kod(`
function kabulEdilir(kargo) {
  const beklenen = [
    [0.01, 40],
    [100, 40],
    [299.99, 40],
    [300, 0],
    [300.01, 0],
    [1000, 0],
  ];
  const hataVerir = (tutar) => {
    try {
      kargo(tutar);
      return false;
    } catch (e) {
      return e instanceof RangeError;
    }
  };
  try {
    return (
      beklenen.every(([tutar, ucret]) => kargo(tutar) === ucret) &&
      [0, -1].every(hataVerir)
    );
  } catch {
    return false;
  }
}`),
    alternatif: {
      ad: "Her sonucu metne çevirip karşılaştırmak",
      kod: kod(`
function kabulEdilir(kargo) {
  const sonuc = (tutar) => {
    try {
      return kargo(tutar);
    } catch (e) {
      return e instanceof RangeError ? 'aralık' : 'başka hata';
    }
  };
  const tablo = new Map([
    [-1, 'aralık'],
    [0, 'aralık'],
    [0.01, 40],
    [100, 40],
    [299.99, 40],
    [300, 0],
    [300.01, 0],
    [1000, 0],
  ]);
  return [...tablo].every(([tutar, beklenen]) => sonuc(tutar) === beklenen);
}`),
      fark: "Değer de hata da aynı tabloda durur; yeni durum eklemek tek satırdır. Hangi satırın kaldığını yazdırmak da kolaydır.",
    },
    oz: [
      "Sınamamı bilerek bozduğum en az dört sürümle denedim.",
      "Seçtiğim her tutarın hangi hatayı yakaladığını söyleyebiliyorum.",
      "Sınamanın denemediği durumu notuma yazdım.",
    ],
    sinamalar: [
      {
        id: "dogru",
        title: "Doğru sürümler kabul edilir",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "Kurala uyan sürüm",
            "kabulEdilir((t) => { if (t <= 0) throw new RangeError('x'); return t >= 300 ? 0 : 40; })",
            true,
          ],
          [
            "Başka yazılmış doğru sürüm",
            "kabulEdilir((t) => { if (!(t > 0)) throw new RangeError('x'); if (t < 300) return 40; return 0; })",
            true,
          ],
        ],
      },
      {
        id: "ucret",
        title: "Yanlış ücretler yakalanır",
        group: "Hatalı sürüm",
        requirements: ["u"],
        bekle: [
          [
            "300 TL’de ücret alan",
            "kabulEdilir((t) => { if (t <= 0) throw new RangeError('x'); return t > 300 ? 0 : 40; })",
            false,
          ],
          [
            "Tutarı yuvarlayan",
            "kabulEdilir((t) => { if (t <= 0) throw new RangeError('x'); return Math.round(t) >= 300 ? 0 : 40; })",
            false,
          ],
          [
            "Hep 40 TL alan",
            "kabulEdilir((t) => { if (t <= 0) throw new RangeError('x'); return 40; })",
            false,
          ],
        ],
      },
      {
        id: "hata",
        title: "Hata kuralına uymayanlar yakalanır",
        group: "Hatalı sürüm",
        requirements: ["u"],
        bekle: [
          [
            "Hiç hata fırlatmayan",
            "kabulEdilir((t) => (t >= 300 ? 0 : 40))",
            false,
          ],
          [
            "Sıfırı kabul eden",
            "kabulEdilir((t) => { if (t < 0) throw new RangeError('x'); return t >= 300 ? 0 : 40; })",
            false,
          ],
          [
            "Yanlış türde hata fırlatan",
            "kabulEdilir((t) => { if (t <= 0) throw new TypeError('x'); return t >= 300 ? 0 : 40; })",
            false,
          ],
        ],
      },
      {
        id: "cokme",
        title: "Bozuk sürüm sınamayı çökertmez",
        group: "Hatalı sürüm",
        requirements: ["u"],
        bekle: [
          [
            "Her tutarda RangeError",
            "kabulEdilir(() => { throw new RangeError('x'); })",
            false,
          ],
        ],
      },
    ],
  },
];
