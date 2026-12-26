/** JavaScript uygulamalı çalışmaları, altıncı bölüm (0.9.5): liste karşılaştırma ve bozuk satırlı kayıt okuma. */
import { kod, type Uygulama } from "./tip.ts";

export const JS_6: Uygulama[] = [
  {
    id: "javascript.uygulama.uye-karsilastirma",
    ad: "Kulüp: iki üye listesi arasındaki fark",
    sure: "20–30 dakika",
    senaryo:
      "Dağcılık kulübünün geçen ayki ve bu ayki üye listesi var. Kimin katıldığını, kimin ayrıldığını ve kimin kaldığını bulacaksın. Listeler elle yazılmış: baştaki boşluklar ve büyük harfler aynı kişiyi farklı göstermemeli.",
    hedefler: [
      "Karşılaştırmadan önce metinleri tek biçime getirmek",
      "Var mı sorusunu Set ile hızlı sormak",
      "Üç sonucu tek nesnede döndürmek",
    ],
    dersler: [
      ["javascript.j05-map-filter-reduce", "map, filter ve reduce"],
      ["javascript.j06-map-ve-set", "Map ve Set"],
      ["javascript.j07-metin-islemleri", "Metin işlemleri"],
    ],
    ornekler: [
      {
        ad: "Biri gitti, biri geldi",
        giris: "fark(['ada', 'bora'], ['ada', 'can'])",
        cikis: "{ gelen: ['can'], giden: ['bora'], kalan: ['ada'] }",
      },
      {
        ad: "Yazım farkı",
        giris: "fark([' Ada '], ['ada']).kalan",
        cikis: "['ada']",
      },
    ],
    adimlar: [
      {
        ad: "Tek biçime getir",
        gorev:
          "Her adı kırpıp küçük harfe çevir; boş satırları at ve yinelenenleri tekle.",
        ipuclari: [
          "trim() ve toLowerCase()",
          "new Set(liste) yinelenenleri kendiliğinden atar.",
        ],
      },
      {
        ad: "Farkları bul",
        gorev:
          "Yeni listede olup eskide olmayanlar gelen, eskide olup yenide olmayanlar gidendir.",
        ipuclari: [
          "[...yeni].filter((ad) => !eski.has(ad))",
          "Giden için aynı satırı iki listeyi değiştirerek yaz.",
        ],
      },
      {
        ad: "Sonucu topla",
        gorev: "gelen, giden ve kalan dizilerini bir nesnede döndür.",
        ipuclari: ["Kalan, iki kümede birden olanlardır."],
      },
    ],
    baslangic: kod(`
function fark(onceki, simdiki) {
  const gelen = simdiki.filter((ad) => !onceki.includes(ad));
  // giden ve kalan eksik; ' Ada ' ile 'ada' farklı sayılıyor
  return { gelen, giden: [], kalan: [] };
}

console.log(fark([' Ada ', 'bora'], ['ada', 'can']));`),
    hatalar: [
      {
        hata: "Aynı kişi hem gelen hem giden",
        neden:
          "Yalnız bir liste tek biçime getirilmiş. İki listeye de aynı işlem uygulanmalı.",
      },
      {
        hata: "Listede boş bir ad çıkıyor",
        neden:
          "Boş satır trim sonrası '' olur ve ad sayılır. filter(Boolean) boş metinleri atar.",
      },
      {
        hata: "Set'in filter metodu yok hatası",
        neden:
          "filter dizilerde vardır. Kümeyi önce [...kume] ile diziye çevir.",
      },
    ],
    sinirlar: ["İki liste de boş", "Aynı ad iki kez yazılmış", "Boş satır"],
    cozum: kod(`
function kume(liste) {
  return new Set(liste.map((ad) => ad.trim().toLowerCase()).filter(Boolean));
}

function fark(onceki, simdiki) {
  const eski = kume(onceki);
  const yeni = kume(simdiki);
  return {
    gelen: [...yeni].filter((ad) => !eski.has(ad)),
    giden: [...eski].filter((ad) => !yeni.has(ad)),
    kalan: [...yeni].filter((ad) => eski.has(ad)),
  };
}`),
    alternatif: {
      ad: "Her ad için nerede görüldüğünü saymak",
      kod: kod(`
function fark(onceki, simdiki) {
  const yer = new Map();
  const isle = (liste, isaret) => {
    for (const ham of liste) {
      const ad = ham.trim().toLowerCase();
      if (ad) yer.set(ad, (yer.get(ad) ?? 0) | isaret);
    }
  };
  isle(simdiki, 2);
  isle(onceki, 1);
  const sec = (k) => [...yer].filter(([, v]) => v === k).map(([ad]) => ad);
  return { gelen: sec(2), giden: sec(1), kalan: sec(3) };
}`),
      fark: "Her ad bir kez saklanır ve yeni bir liste daha eklenebilir. Bit işaretleri kısa yazılır ama okuyan için açıklama ister; iki listede kümeler daha açıktır.",
    },
    oz: [
      "Boş listeyle ve yinelenen adla denedim.",
      "İki listenin yerini değiştirince gelen ile gidenin yer değiştirdiğini gördüm.",
      "includes yerine Set kullanmanın uzun listede neden hızlı olduğunu söyleyebiliyorum.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Gelen, giden ve kalan",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          ["Gelen", "fark(['ada', 'bora'], ['ada', 'can']).gelen", ["can"]],
          ["Giden", "fark(['ada', 'bora'], ['ada', 'can']).giden", ["bora"]],
          ["Kalan", "fark(['ada', 'bora'], ['ada', 'can']).kalan", ["ada"]],
        ],
      },
      {
        id: "sinir",
        title: "Yazım farkı, yineleme, boş satır",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Boşluk ve harf", "fark([' Ada '], ['ada']).kalan", ["ada"]],
          ["Yinelenen ad", "fark([], ['can', 'Can', 'CAN ']).gelen", ["can"]],
          ["Boş satır", "fark(['', '  '], ['ada']).giden", []],
          ["Boş listeler", "fark([], []).kalan", []],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.bozuk-kayit",
    ad: "Hava istasyonu: bozuk satırlı kayıt dosyası",
    sure: "25–35 dakika",
    senaryo:
      "Bir okulun hava istasyonu her ölçümü ayrı satıra JSON olarak yazıyor. Elektrik kesildiğinde satır yarım kalıyor. Şimdiki program ilk bozuk satırda duruyor; sen sağlam ölçümleri kurtarıp bozuk satırların numarasını bildireceksin.",
    hedefler: [
      "Bir satırdaki hatanın bütün işi durdurmasını önlemek",
      "Çözülebilen verinin gerçekten beklenen biçimde olduğunu denetlemek",
      "Atılan veriyi sessizce geçmeyip bildirmek",
    ],
    dersler: [
      ["javascript.j07-json", "JSON"],
      ["javascript.j07-hata-yonetimi", "Hata yönetimi"],
      ["javascript.j11-guvenli-kod", "Güvenli kod"],
    ],
    ornekler: [
      {
        ad: "Ortadaki satır yarım",
        giris: 'oku(\'{"derece":21}\\n{"derece"\\n{"derece":19}\')',
        cikis: "{ dereceler: [21, 19], bozuk: [2] }",
      },
      {
        ad: "Sayı yerine metin",
        giris: 'oku(\'{"derece":"yok"}\').bozuk',
        cikis: "[1]",
      },
    ],
    adimlar: [
      {
        ad: "Satırlara ayır",
        gorev:
          "Metni satırlara böl; boş satırları atla ama satır numarasını doğru say.",
        ipuclari: [
          "split('\\n') ile böl, forEach'in ikinci değeri sıra numarasıdır.",
          "Boşları önce filter ile atarsan numaralar kayar.",
        ],
      },
      {
        ad: "Her satırı ayrı dene",
        gorev:
          "try bloğunu döngünün içine koy; çözülemeyen satırın numarasını bozuk dizisine ekle.",
        ipuclari: ["try döngünün dışında olursa ilk hata her şeyi bitirir."],
      },
      {
        ad: "Değeri denetle",
        gorev: "derece gerçek bir sayı değilse satırı yine bozuk say.",
        ipuclari: [
          "JSON.parse('null') hata vermez; null üzerinde .derece okumak hata verir.",
          "Number.isFinite metni ve NaN'ı eler.",
        ],
      },
    ],
    baslangic: kod(`
function oku(metin) {
  const dereceler = metin
    .split('\\n')
    .map((satir) => JSON.parse(satir).derece);
  return { dereceler, bozuk: [] };
}

console.log(oku('{"derece":21}\\n{"derece":19}'));`),
    hatalar: [
      {
        hata: "Bozuk satırdan sonrası okunmuyor",
        neden:
          "try bütün döngüyü sarıyor. Hata olunca catch'e geçilir ve döngüye dönülmez.",
      },
      {
        hata: "Bildirilen satır numarası bir eksik",
        neden: "Dizide sıra 0'dan başlar; dosyada satırlar 1'den sayılır.",
      },
      {
        hata: "Ortalamada NaN çıkıyor",
        neden:
          "Çözülen satırda derece yok ya da metin. JSON'un geçerli olması içeriğinin doğru olduğunu göstermez.",
      },
    ],
    sinirlar: ["Boş metin", "Arada boş satır", "null yazan satır", "0 derece"],
    cozum: kod(`
function oku(metin) {
  const dereceler = [];
  const bozuk = [];
  metin.split('\\n').forEach((satir, i) => {
    if (!satir.trim()) return;
    try {
      const { derece } = JSON.parse(satir);
      if (!Number.isFinite(derece)) throw new TypeError('derece sayı değil');
      dereceler.push(derece);
    } catch {
      bozuk.push(i + 1);
    }
  });
  return { dereceler, bozuk };
}`),
    alternatif: {
      ad: "Tek satırı ayrı fonksiyonda çözmek",
      kod: kod(`
function dereceOku(satir) {
  try {
    const kayit = JSON.parse(satir);
    return Number.isFinite(kayit?.derece) ? kayit.derece : null;
  } catch {
    return null;
  }
}

function oku(metin) {
  const sonuc = { dereceler: [], bozuk: [] };
  for (const [i, satir] of metin.split('\\n').entries()) {
    if (!satir.trim()) continue;
    const derece = dereceOku(satir);
    if (derece === null) sonuc.bozuk.push(i + 1);
    else sonuc.dereceler.push(derece);
  }
  return sonuc;
}`),
      fark: "Satır çözme kuralı tek başına sınanabilir. null, “okunamadı” anlamına gelir; 0 derece geçerli olduğu için !derece ile denetlenmez.",
    },
    oz: [
      "0 dereceyi geçerli saydığımı denedim.",
      "Boş satırdan sonraki bozuk satırın numarasını denetledim.",
      "Hangi durumda bozuk satırda durmak daha doğru olurdu, söyleyebiliyorum.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Sağlam ve bozuk satırlar",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "Ölçümler",
            'oku(\'{"derece":21}\\n{"derece"\\n{"derece":19}\').dereceler',
            [21, 19],
          ],
          [
            "Bozuk satır",
            'oku(\'{"derece":21}\\n{"derece"\\n{"derece":19}\').bozuk',
            [2],
          ],
        ],
      },
      {
        id: "sinir",
        title: "Boş satır, null, metin ve sıfır",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Boş metin", "oku('').dereceler", []],
          ["Boş satır numarayı kaydırmaz", "oku('\\n\\nx').bozuk", [3]],
          ["null satırı", "oku('null').bozuk", [1]],
          ["Metin değer", 'oku(\'{"derece":"21"}\').bozuk', [1]],
          ["Sıfır geçerli", "oku('{\"derece\":0}').dereceler", [0]],
        ],
      },
    ],
  },
];
