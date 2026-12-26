/**
 * JavaScript uygulamalı çalışmaları, yedinci bölüm (0.9.5): zamanlama, sınama, ayar birleştirme ve sıra yönetimi.
 * Buradaki dersler daha önce hiçbir çalışmada kullanılmıyordu.
 */
import { kod, type Uygulama } from "./tip.ts";

const BEKLE = "const bekle = (ms) => new Promise((r) => setTimeout(r, ms));";

export const JS_7: Uygulama[] = [
  {
    id: "javascript.uygulama.arama-geciktirme",
    ad: "Tren biletinde her harfte giden arama",
    sure: "20–30 dakika",
    senaryo:
      "Bilet sitesinde istasyon arama kutusu, yazılan her harf için sunucuya istek gönderiyor. “Ankara” yazan biri altı istek oluşturuyor. Kullanıcı yazmayı bırakınca tek istek gidecek; sayfadan ayrılınca bekleyen istek hiç gitmeyecek.",
    hedefler: [
      "Bir işi kullanıcı durana kadar ertelemek",
      "Bekleyen zamanlayıcıyı iptal edip yenisini kurmak",
      "Fonksiyonun döndürdüğü fonksiyona ek bir yetenek vermek",
    ],
    dersler: [
      ["javascript.j04-callback", "Callback"],
      ["javascript.j04-closure", "Closure"],
      ["javascript.j09-asenkron", "Asenkron kod ve zamanlayıcılar"],
      ["javascript.j09-geciktirme-ve-seyreltme", "Geciktirme ve seyreltme"],
    ],
    ornekler: [
      {
        ad: "Art arda üç harf",
        giris: "ara('a'); ara('an'); ara('ank');",
        cikis: "Yalnız 'ank' için bir istek",
      },
      {
        ad: "Sayfadan ayrılma",
        giris: "ara('ank'); ara.iptal();",
        cikis: "Hiç istek gitmez",
      },
    ],
    adimlar: [
      {
        ad: "Ertele",
        gorev:
          "geciktir(is, ms), çağrılınca işi hemen yapmayan; ms kadar sonra yapan bir fonksiyon döndürsün.",
        ipuclari: [
          "return (...degerler) => { ... } biçiminde yeni bir fonksiyon döndür.",
          "setTimeout(() => is(...degerler), ms)",
        ],
      },
      {
        ad: "Öncekini iptal et",
        gorev: "Yeni çağrı gelince bekleyen zamanlayıcıyı sil.",
        ipuclari: [
          "Zamanlayıcı numarası iki çağrı arasında yaşamalı; onu dış fonksiyonda tut.",
          "clearTimeout, süresi dolmuş ya da hiç kurulmamış zamanlayıcıda hata vermez.",
        ],
      },
      {
        ad: "İptal düğmesi",
        gorev:
          "Dönen fonksiyona iptal adında bir özellik ekle; bekleyen işi silsin.",
        ipuclari: ["Fonksiyon da bir nesnedir: ertelenen.iptal = () => ..."],
      },
    ],
    baslangic: kod(`
function geciktir(is, ms) {
  const ertelenen = (...degerler) => {
    setTimeout(() => is(...degerler), ms); // öncekiler iptal edilmiyor
  };
  ertelenen.iptal = () => {};
  return ertelenen;
}

const ara = geciktir((yazi) => console.log("istek:", yazi), 30);
ara("a");
ara("an");
ara("ank");`),
    hatalar: [
      {
        hata: "Üç istek de gidiyor, yalnız biraz geç",
        neden:
          "Zamanlayıcılar ertelenmiş ama iptal edilmemiş. Her çağrıda önce clearTimeout gerekir.",
      },
      {
        hata: "clearTimeout var, istekler yine çoğalıyor",
        neden:
          "Zamanlayıcı değişkeni iç fonksiyonda tanımlanmış; her çağrı kendi değişkenini görür ve eskisini bilmez.",
      },
      {
        hata: "İstek ilk harfle gidiyor",
        neden:
          "Değerler ilk çağrıdan saklanmış. Kurulan zamanlayıcı son çağrının değerlerini kullanmalı.",
      },
    ],
    sinirlar: [
      "Süre dolduktan sonra yeniden yazma",
      "Hiç çağrılmadan iptal",
      "İki ayrı kutu birbirini etkilememeli",
    ],
    cozum: kod(`
function geciktir(is, ms) {
  let sayac;
  const ertelenen = (...degerler) => {
    clearTimeout(sayac);
    sayac = setTimeout(() => is(...degerler), ms);
  };
  ertelenen.iptal = () => clearTimeout(sayac);
  return ertelenen;
}`),
    alternatif: {
      ad: "Sıra numarasıyla eskiyi yok saymak",
      kod: kod(`
function geciktir(is, ms) {
  let son = 0;
  const ertelenen = (...degerler) => {
    const sira = ++son;
    setTimeout(() => {
      if (sira === son) is(...degerler);
    }, ms);
  };
  ertelenen.iptal = () => {
    son++;
  };
  return ertelenen;
}`),
      fark: "Zamanlayıcılar iptal edilmez, süresi dolunca sıraları geçtiği için iş yapmaz. Aynı düşünce geç gelen sunucu yanıtını yok saymakta da işe yarar; burada boşuna bekleyen zamanlayıcı bıraktığı için ilk çözüm daha temizdir.",
    },
    oz: [
      "Art arda çağrıda işin bir kez ve son değerle yapıldığını gördüm.",
      "İki ayrı geciktirici kurup birbirini etkilemediğini denedim.",
      "Zamanlayıcı değişkeninin neden dış fonksiyonda durduğunu söyleyebiliyorum.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Yalnız son yazı gider",
        group: "Örnek",
        requirements: ["u"],
        hazirlik: [
          BEKLE,
          "const giden = [];",
          "const ara = geciktir((y) => giden.push(y), 20);",
        ],
        bekle: [
          [
            "Üç harf, tek istek",
            "(ara('a'), ara('an'), ara('ank'), await bekle(60), giden)",
            ["ank"],
          ],
          [
            "Yeniden yazınca yeni istek",
            "(ara('iz'), await bekle(60), giden)",
            ["ank", "iz"],
          ],
        ],
      },
      {
        id: "sinir",
        title: "İptal ve ayrı kutular",
        group: "Sınır",
        requirements: ["u"],
        hazirlik: [
          BEKLE,
          "const giden = [];",
          "const bir = geciktir((...y) => giden.push(y.join('-')), 20);",
          "const iki = geciktir((y) => giden.push(y), 20);",
        ],
        bekle: [
          [
            "Çağrılmadan iptal",
            "(bir.iptal(), await bekle(40), giden.length)",
            0,
          ],
          [
            "Bekleyeni iptal",
            "(bir('x'), bir.iptal(), await bekle(40), giden.length)",
            0,
          ],
          [
            "İki kutu ayrı çalışır",
            "(bir('a', 'b'), iki('c'), await bekle(60), giden)",
            ["a-b", "c"],
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.kucuk-sinayici",
    ad: "Kendi sınama aracını yazmak",
    sure: "25–35 dakika",
    senaryo:
      "Küçük bir ekip kargo hesabını her değiştirdiğinde eski kuralları elle deniyor ve hep birini unutuyor. Denemeleri bir listeye yazıp tek seferde koşturan, hangisinin neden kaldığını söyleyen küçük bir araç yapacaksın.",
    hedefler: [
      "Beklenen ile geleni ayrı ayrı saklayıp karşılaştırmak",
      "Bir sınamadaki hatanın ötekileri durdurmasını önlemek",
      "Kalan sınamayı anlaşılır bir iletiyle bildirmek",
    ],
    dersler: [
      ["javascript.j04-callback", "Callback"],
      ["javascript.j07-json", "JSON"],
      ["javascript.j07-hata-yonetimi", "Hata yönetimi"],
      ["javascript.j11-birim-sinama", "Birim sınama"],
    ],
    ornekler: [
      {
        ad: "Biri geçer, biri kalır",
        giris:
          "kostur([['toplar', () => 1 + 1, 2], ['böler', () => 7 / 2, 3]])",
        cikis: "{ gecen: 1, kalan: ['böler: beklenen 3, gelen 3.5'] }",
      },
      {
        ad: "Hata fırlatan sınama",
        giris: "kostur([['okur', () => { throw new Error('dosya yok'); }, 1]])",
        cikis: "{ gecen: 0, kalan: ['okur: hata, dosya yok'] }",
      },
    ],
    adimlar: [
      {
        ad: "Listeyi dolaş",
        gorev:
          "Her sınama üç parçadır: ad, çalıştırılacak fonksiyon, beklenen değer. Fonksiyonu çağırıp sonucu karşılaştır.",
        ipuclari: ["for (const [ad, is, beklenen] of sinamalar)"],
      },
      {
        ad: "Dizileri de karşılaştır",
        gorev:
          "[1, 2] ile [1, 2] eşit sayılsın. === iki ayrı diziyi eşit bulmaz.",
        ipuclari: [
          "JSON.stringify ile iki değeri metne çevirip karşılaştırabilirsin.",
        ],
      },
      {
        ad: "Hatayı yakala",
        gorev:
          "Fonksiyon hata fırlatırsa sınama kalmış sayılsın, öteki sınamalar çalışmaya devam etsin.",
        ipuclari: [
          "try/catch döngünün içinde olmalı.",
          "İletiyi hata.message verir.",
        ],
      },
    ],
    baslangic: kod(`
function kostur(sinamalar) {
  let gecen = 0;
  const kalan = [];
  for (const [ad, is, beklenen] of sinamalar) {
    if (is() === beklenen) gecen++;
    else kalan.push(ad);
  }
  return { gecen, kalan };
}

console.log(kostur([
  ["toplar", () => 1 + 1, 2],
  ["böler", () => 7 / 2, 3],
]));`),
    hatalar: [
      {
        hata: "Aynı görünen diziler kalıyor",
        neden:
          "=== dizilerde içeriği değil, aynı dizi olup olmadığını sorar. İçeriği karşılaştırman gerekir.",
      },
      {
        hata: "Bir sınama hata verince araç duruyor",
        neden:
          "try döngünün dışında. Her tur kendi try/catch bölümüne sahip olmalı.",
      },
      {
        hata: "undefined dönen iş geçmiş görünüyor",
        neden:
          "Sonuç hiç denetlenmeden sayaç artırılmış. Yalnız eşitlik doğruysa artır.",
      },
    ],
    sinirlar: ["Boş liste", "Dizi ve nesne sonuçları", "Hata fırlatan iş"],
    cozum: kod(`
function kostur(sinamalar) {
  let gecen = 0;
  const kalan = [];
  for (const [ad, is, beklenen] of sinamalar) {
    try {
      const gelen = JSON.stringify(is());
      const istenen = JSON.stringify(beklenen);
      if (gelen === istenen) gecen++;
      else kalan.push(\`\${ad}: beklenen \${istenen}, gelen \${gelen}\`);
    } catch (hata) {
      kalan.push(\`\${ad}: hata, \${hata.message}\`);
    }
  }
  return { gecen, kalan };
}`),
    alternatif: {
      ad: "Önce her sınamanın iletisini üretmek",
      kod: kod(`
function neden([ad, is, beklenen]) {
  const yazi = (v) => JSON.stringify(v);
  try {
    const gelen = is();
    return yazi(gelen) === yazi(beklenen)
      ? null
      : \`\${ad}: beklenen \${yazi(beklenen)}, gelen \${yazi(gelen)}\`;
  } catch (hata) {
    return \`\${ad}: hata, \${hata.message}\`;
  }
}

function kostur(sinamalar) {
  const kalan = sinamalar.map(neden).filter((x) => x !== null);
  return { gecen: sinamalar.length - kalan.length, kalan };
}`),
      fark: "Tek sınamanın kararı ayrı bir fonksiyonda durur ve kendisi de sınanabilir. Sayaç tutulmaz; geçenler toplamdan bulunur. Araç büyüyecekse bu bölünme işini kolaylaştırır.",
    },
    oz: [
      "Bilerek yanlış bir beklenti yazıp aracın onu yakaladığını gördüm.",
      "Boş listeyle ve hata fırlatan işle denedim.",
      "JSON.stringify'ın undefined ve NaN değerlerinde neden yanıltabileceğini araştırdım.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Geçen ve kalan",
        group: "Örnek",
        requirements: ["u"],
        hazirlik: [
          "const s = kostur([['toplar', () => 1 + 1, 2], ['böler', () => 7 / 2, 3]]);",
        ],
        bekle: [
          ["Geçen sayısı", "s.gecen", 1],
          ["Kalanın iletisi", "s.kalan", ["böler: beklenen 3, gelen 3.5"]],
        ],
      },
      {
        id: "sinir",
        title: "Hata, dizi, boş liste",
        group: "Sınır",
        requirements: ["u"],
        hazirlik: [
          "const h = kostur([['okur', () => { throw new Error('dosya yok'); }, 1], ['sonraki', () => 5, 5]]);",
        ],
        bekle: [
          ["Hatanın iletisi", "h.kalan", ["okur: hata, dosya yok"]],
          ["Hatadan sonraki de çalışır", "h.gecen", 1],
          [
            "Dizi eşitliği",
            "kostur([['sirala', () => [1, 2], [1, 2]]]).gecen",
            1,
          ],
          [
            "Farklı dizi",
            "kostur([['sirala', () => [2, 1], [1, 2]]]).kalan",
            ["sirala: beklenen [1,2], gelen [2,1]"],
          ],
          ["Boş liste", "kostur([])", { gecen: 0, kalan: [] }],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.ayar-birlestirme",
    ad: "Oyunda kaybolan ses ayarı",
    sure: "15–25 dakika",
    senaryo:
      "Bir oyunda kullanıcı yalnız müzik sesini değiştirince efekt sesi de kayboluyor; sesi 0'a çekince ayar yeniden 50 oluyor. Kullanıcının seçtiklerini varsayılan ayarlarla doğru birleştireceksin ve varsayılanları bozmayacaksın.",
    hedefler: [
      "İç içe nesneleri yayma ile birleştirmek",
      "0 ve false değerlerini “yok” saymamak",
      "Verilen nesneyi değiştirmeden yeni nesne döndürmek",
    ],
    dersler: [
      ["javascript.j06-nesneler", "Nesneler"],
      ["javascript.j06-yayma-ve-toplama", "Yayma ve toplama"],
      ["javascript.j11-degismez-durum", "Değişmez durum"],
    ],
    ornekler: [
      {
        ad: "Yalnız müzik değişti",
        giris: "ayarla({ ses: { muzik: 20 } }).ses",
        cikis: "{ muzik: 20, efekt: 50 }",
      },
      {
        ad: "Ses kapatıldı",
        giris: "ayarla({ ses: { muzik: 0 } }).ses.muzik",
        cikis: "0",
      },
    ],
    adimlar: [
      {
        ad: "Üst düzeyi birleştir",
        gorev:
          "Varsayılanları yeni nesneye yay, üstüne kullanıcının seçtiklerini yay.",
        ipuclari: [
          "{ ...VARSAYILAN, ...secilen }",
          "Sonradan yayılan, aynı addaki öncekinin yerine geçer.",
        ],
      },
      {
        ad: "İç nesneyi de birleştir",
        gorev:
          "ses kendisi de bir nesne. Olduğu gibi yayılırsa eksik alanları kaybolur; onu ayrıca birleştir.",
        ipuclari: [
          "ses: { ...VARSAYILAN.ses, ...secilen.ses }",
          "secilen.ses hiç yoksa yayma hata vermez; undefined yayılınca hiçbir şey eklenmez.",
        ],
      },
      {
        ad: "Değer verilmeyeni ayır",
        gorev: "Hiç ayar seçilmediyse (ayarla()) varsayılanlar dönsün.",
        ipuclari: ["Parametreye varsayılan değer ver: secilen = {}"],
      },
    ],
    baslangic: kod(`
const VARSAYILAN = {
  zorluk: "orta",
  altyazi: true,
  ses: { muzik: 50, efekt: 50 },
};

function ayarla(secilen) {
  return { ...VARSAYILAN, ...secilen }; // efekt sesi kayboluyor
}

console.log(ayarla({ ses: { muzik: 20 } }));`),
    hatalar: [
      {
        hata: "efekt undefined oluyor",
        neden:
          "Yayma yalnız bir düzeyi kopyalar. Seçilen ses nesnesi varsayılanın yerine bütünüyle geçer.",
      },
      {
        hata: "Ses 0 seçilince 50 geri geliyor",
        neden:
          "secilen.ses.muzik || 50 yazılmış. || işleci 0'ı da yok sayar; yayma ya da ?? kullan.",
      },
      {
        hata: "İkinci oyuncuda ilk oyuncunun ayarları çıkıyor",
        neden:
          "Object.assign(VARSAYILAN, secilen) varsayılan nesneyi değiştirir. Hedef olarak yeni bir nesne ver.",
      },
    ],
    sinirlar: ["Hiç ayar verilmemesi", "0 ve false", "Varsayılanın korunması"],
    cozum: kod(`
const VARSAYILAN = {
  zorluk: "orta",
  altyazi: true,
  ses: { muzik: 50, efekt: 50 },
};

function ayarla(secilen = {}) {
  return {
    ...VARSAYILAN,
    ...secilen,
    ses: { ...VARSAYILAN.ses, ...secilen.ses },
  };
}`),
    alternatif: {
      ad: "Her düzeyde çalışan birleştirme",
      kod: kod(`
const VARSAYILAN = {
  zorluk: "orta",
  altyazi: true,
  ses: { muzik: 50, efekt: 50 },
};

const nesneMi = (v) =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function birlestir(temel, ek) {
  const sonuc = nesneMi(temel) ? { ...temel } : {};
  for (const [ad, deger] of Object.entries(ek))
    sonuc[ad] = nesneMi(deger) ? birlestir(sonuc[ad], deger) : deger;
  return sonuc;
}

const ayarla = (secilen = {}) =>
  birlestir({ ...VARSAYILAN, ses: { ...VARSAYILAN.ses } }, secilen);`),
      fark: "İç içe kaç düzey olursa olsun çalışır, ama iki düzeylik bu ayarda fazladan koddur. Ayar yapısı büyüyünce düşün; o zamana kadar ilk çözüm okunur kalır.",
    },
    oz: [
      "Yalnız bir ses değerini değiştirip ötekinin kaldığını gördüm.",
      "0 ve false değerlerini denedim.",
      "Çağrıdan sonra VARSAYILAN nesnesine bakıp değişmediğini doğruladım.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Seçilen ve varsayılan birlikte",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "Efekt sesi kalır",
            "ayarla({ ses: { muzik: 20 } }).ses",
            { muzik: 20, efekt: 50 },
          ],
          ["Zorluk değişir", "ayarla({ zorluk: 'zor' }).zorluk", "zor"],
          ["Ses hiç seçilmedi", "ayarla({ zorluk: 'zor' }).ses.efekt", 50],
        ],
      },
      {
        id: "sinir",
        title: "0, false, boş çağrı, değişmeyen varsayılan",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Ses 0", "ayarla({ ses: { muzik: 0 } }).ses.muzik", 0],
          ["Altyazı kapalı", "ayarla({ altyazi: false }).altyazi", false],
          ["Boş çağrı", "ayarla().zorluk", "orta"],
          [
            "Dönen nesne varsayılandan ayrı",
            "(ayarla({}).ses.muzik = 1, ayarla({}).ses.muzik)",
            50,
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.zaman-siniri",
    ad: "Hava durumu ekranı neden donuyor?",
    sure: "25–35 dakika",
    senaryo:
      "Duraktaki ekran hava durumunu bir sunucudan alıyor. Sunucu yanıt vermediğinde ekran dakikalarca “yükleniyor” yazısında kalıyor. Yanıt belirli sürede gelmezse son bilinen değeri gösterip yolcuyu bekletmeyeceksin.",
    hedefler: [
      "Bir işe süre sınırı koymak",
      "Yavaş yanıt ile hatalı yanıtı aynı yerde karşılamak",
      "Gösterilen değerin eski olduğunu belirtmek",
    ],
    dersler: [
      ["javascript.j09-async-await", "async ve await"],
      ["javascript.j09-promise", "Promise"],
      [
        "javascript.j09-zaman-asimi-ve-yeniden-deneme",
        "Zaman aşımı ve yeniden deneme",
      ],
    ],
    ornekler: [
      {
        ad: "Hızlı yanıt",
        giris: "await derece(() => Promise.resolve(18), 12, 50)",
        cikis: "{ deger: 18, eski: false }",
      },
      {
        ad: "Yanıt gelmiyor",
        giris: "await derece(() => new Promise(() => {}), 12, 50)",
        cikis: "{ deger: 12, eski: true }",
      },
    ],
    adimlar: [
      {
        ad: "Süreyi iş yap",
        gorev:
          "ms kadar sonra hatayla biten bir Promise üret. Bu, yarışın ikinci koşucusu olacak.",
        ipuclari: [
          "new Promise((_, red) => setTimeout(() => red(new Error('zaman aşımı')), ms))",
        ],
      },
      {
        ad: "Yarıştır",
        gorev: "İsteği ve süreyi yarıştır; ilk biten sonucu belirlesin.",
        ipuclari: ["Promise.race([istek(), sure])"],
      },
      {
        ad: "Tek yerde karşıla",
        gorev:
          "Süre dolsa da istek hata verse de son bilinen değeri eski: true ile döndür.",
        ipuclari: [
          "await ile beklenen Promise hatayla biterse try/catch onu yakalar.",
          "istek() çağrısını da try içinde yap; çağrının kendisi hata fırlatabilir.",
        ],
      },
    ],
    baslangic: kod(`
async function derece(istek, sonBilinen, ms) {
  const deger = await istek(); // yanıt gelmezse burada kalır
  return { deger, eski: false };
}

derece(() => Promise.resolve(18), 12, 50).then((s) => console.log(s));`),
    hatalar: [
      {
        hata: "Süre dolsa da ekran bekliyor",
        neden:
          "Önce await istek() yapılmış, süre sonra başlatılmış. İki iş aynı anda başlayıp yarışmalı.",
      },
      {
        hata: "Zaman aşımı ekranı çökertiyor",
        neden:
          "Promise.race hatayla bitince await hata fırlatır. try/catch içinde bekle.",
      },
      {
        hata: "Hızlı yanıtta da eski: true dönüyor",
        neden:
          "return satırı catch'ten sonra, ortak yerde yazılmış. Taze değer try içinde döndürülmeli.",
      },
    ],
    sinirlar: ["Hiç bitmeyen istek", "Hata veren istek", "0 derece"],
    cozum: kod(`
function sureDolsun(ms) {
  return new Promise((_, red) =>
    setTimeout(() => red(new Error("zaman aşımı")), ms),
  );
}

async function derece(istek, sonBilinen, ms) {
  try {
    const deger = await Promise.race([istek(), sureDolsun(ms)]);
    return { deger, eski: false };
  } catch {
    return { deger: sonBilinen, eski: true };
  }
}`),
    alternatif: {
      ad: "Süre dolunca hata yerine hazır yanıt vermek",
      kod: kod(`
async function derece(istek, sonBilinen, ms) {
  const yedek = { deger: sonBilinen, eski: true };
  const taze = async () => ({ deger: await istek(), eski: false });
  const sure = new Promise((tamam) => setTimeout(tamam, ms, yedek));
  return Promise.race([taze().catch(() => yedek), sure]);
}`),
      fark: "Zaman aşımı hata değil, beklenen bir sonuç sayılır ve try/catch gerekmez. Nedenini kayda yazmak istersen ilk çözüm daha uygundur; orada hatanın iletisi elindedir.",
    },
    oz: [
      "Hiç bitmeyen bir istekle denedim ve ekranın sürede yanıt verdiğini gördüm.",
      "0 derecenin “değer yok” sayılmadığını doğruladım.",
      "Süresi dolan isteğin aslında arkada sürdüğünü biliyorum; onu durdurmak için AbortController gerekir.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Hızlı ve yanıtsız sunucu",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "Hızlı yanıt",
            "await derece(() => Promise.resolve(18), 12, 40)",
            { deger: 18, eski: false },
          ],
          [
            "Yanıt gelmiyor",
            "await derece(() => new Promise(() => {}), 12, 20)",
            { deger: 12, eski: true },
          ],
        ],
      },
      {
        id: "sinir",
        title: "Hata, gecikme ve 0 derece",
        group: "Sınır",
        requirements: ["u"],
        hazirlik: [BEKLE],
        bekle: [
          [
            "İstek hata verdi",
            "await derece(() => Promise.reject(new Error('503')), 9, 40)",
            { deger: 9, eski: true },
          ],
          [
            "Çağrı hemen hata fırlattı",
            "await derece(() => { throw new Error('ağ'); }, 9, 40)",
            { deger: 9, eski: true },
          ],
          [
            "Sınırdan önce yetişti",
            "await derece(() => bekle(10).then(() => 7), 9, 80)",
            { deger: 7, eski: false },
          ],
          [
            "0 derece",
            "await derece(() => Promise.resolve(0), 5, 40)",
            { deger: 0, eski: false },
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.banka-sirasi",
    ad: "Banka şubesinde sıra: öncelikli müşteri",
    sure: "20–30 dakika",
    senaryo:
      "Şubedeki ekran sıradaki numarayı çağırıyor. Yeni kural: her iki olağan müşteriden sonra, bekleyen varsa bir öncelikli müşteri çağrılacak. Kuyruklardan biri boşalınca öteki beklemeden sürecek. Çağrı sırasını üreten fonksiyonu yazacaksın.",
    hedefler: [
      "Kaç tur süreceği bilinmeyen işi while ile yürütmek",
      "İki kuyruktan kurala göre almak",
      "Verilen listeleri boşaltmadan çalışmak",
    ],
    dersler: [
      ["javascript.j03-while", "while ve do...while"],
      ["javascript.j05-diziler", "Diziler"],
      ["javascript.j06-yayma-ve-toplama", "Yayma ve toplama"],
    ],
    ornekler: [
      {
        ad: "İki olağan, bir öncelikli",
        giris: "cagir(['A1', 'A2', 'A3', 'A4'], ['P1', 'P2'])",
        cikis: "['A1', 'A2', 'P1', 'A3', 'A4', 'P2']",
      },
      {
        ad: "Olağan kuyruk erken bitti",
        giris: "cagir(['A1'], ['P1', 'P2'])",
        cikis: "['A1', 'P1', 'P2']",
      },
    ],
    adimlar: [
      {
        ad: "Kuyrukları kopyala",
        gorev: "Verilen dizileri bozmamak için kopyalarıyla çalış.",
        ipuclari: ["const o = [...olagan];", "shift() ilk öğeyi alıp siler."],
      },
      {
        ad: "Biri doluyken sürdür",
        gorev: "İki kuyruk da boşalana kadar dön.",
        ipuclari: ["while (o.length > 0 || p.length > 0)"],
      },
      {
        ad: "Sırayı seç",
        gorev:
          "Art arda çağrılan olağan müşteri sayısını tut. İki olunca ya da olağan kalmayınca öncelikliyi çağır ve sayacı sıfırla.",
        ipuclari: ["Öncelikli yoksa sayaç kaç olursa olsun olağan çağrılır."],
      },
    ],
    baslangic: kod(`
function cagir(olagan, oncelikli) {
  const sira = [];
  while (olagan.length > 0) {
    sira.push(olagan.shift()); // verilen diziyi boşaltıyor
  }
  return sira;
}

console.log(cagir(["A1", "A2", "A3", "A4"], ["P1", "P2"]));`),
    hatalar: [
      {
        hata: "Program durdu: döngü bitmiyor",
        neden:
          "Koşul doğru ama turda hiçbir kuyruktan alınmıyor. Her tur kesinlikle bir müşteri çağırmalı.",
      },
      {
        hata: "Listede undefined görünüyor",
        neden:
          "Boş kuyrukta shift() undefined verir. Almadan önce o kuyrukta müşteri olduğunu denetle.",
      },
      {
        hata: "Olağan bitince öncelikliler çağrılmıyor",
        neden:
          "Döngü koşulu yalnız olağan kuyruğa bakıyor. İki kuyruktan biri doluyken sürmeli.",
      },
    ],
    sinirlar: [
      "İki kuyruk da boş",
      "Yalnız öncelikli var",
      "Yalnız olağan var",
    ],
    cozum: kod(`
function cagir(olagan, oncelikli) {
  const o = [...olagan];
  const p = [...oncelikli];
  const sira = [];
  let ardArda = 0;
  while (o.length > 0 || p.length > 0) {
    if (p.length > 0 && (ardArda === 2 || o.length === 0)) {
      sira.push(p.shift());
      ardArda = 0;
    } else {
      sira.push(o.shift());
      ardArda++;
    }
  }
  return sira;
}`),
    alternatif: {
      ad: "Kuyrukları dilim dilim birleştirmek",
      kod: kod(`
function cagir(olagan, oncelikli) {
  const sira = [];
  let i = 0;
  let j = 0;
  while (i < olagan.length || j < oncelikli.length) {
    sira.push(...olagan.slice(i, i + 2), ...oncelikli.slice(j, j + 1));
    i += 2;
    j += 1;
  }
  return sira;
}`),
      fark: "Kopya ve sayaç yerine iki sıra numarası ilerler; slice dizinin sonunu aşınca boş dizi verir. Kısa ve hızlıdır. Kural değişirse (ör. bekleme süresine göre öncelik) ilk çözümün tek tek karar vermesi daha kolay uyarlanır.",
    },
    oz: [
      "İki boş kuyrukla ve yalnız öncelikliyle denedim.",
      "Çağrıdan sonra verilen dizilerin değişmediğini gördüm.",
      "Döngünün her turda bir müşteri azalttığını, bu yüzden bittiğini açıklayabiliyorum.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Çağrı sırası",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "İki olağan, bir öncelikli",
            "cagir(['A1', 'A2', 'A3', 'A4'], ['P1', 'P2'])",
            ["A1", "A2", "P1", "A3", "A4", "P2"],
          ],
          [
            "Olağan erken bitti",
            "cagir(['A1'], ['P1', 'P2'])",
            ["A1", "P1", "P2"],
          ],
        ],
      },
      {
        id: "sinir",
        title: "Boş kuyruklar ve korunan veri",
        group: "Sınır",
        requirements: ["u"],
        hazirlik: ["const asil = ['A1', 'A2', 'A3'];", "cagir(asil, ['P1']);"],
        bekle: [
          ["İkisi de boş", "cagir([], [])", []],
          ["Yalnız öncelikli", "cagir([], ['P1', 'P2'])", ["P1", "P2"]],
          [
            "Yalnız olağan",
            "cagir(['A1', 'A2', 'A3'], [])",
            ["A1", "A2", "A3"],
          ],
          ["Verilen dizi değişmez", "asil", ["A1", "A2", "A3"]],
        ],
      },
    ],
  },
];
