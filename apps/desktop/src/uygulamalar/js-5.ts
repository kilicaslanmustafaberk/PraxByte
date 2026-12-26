/** JavaScript uygulamalı çalışmaları, beşinci bölüm (0.9.5): derinleştirme derslerinin çalışmaları. */
import { kod, type Uygulama } from "./tip.ts";

export const JS_5: Uygulama[] = [
  {
    id: "javascript.uygulama.kelime-sayimi",
    ad: "Şarkı sözünde kelime sayımı",
    sure: "15–25 dakika",
    senaryo:
      "Okul korosu, sözlerde en çok geçen kelimeleri bulup vurgu çalışması yapacak. Metindeki kelimeleri sayan ve en sık geçenleri sıralayan iki fonksiyon yazacaksın.",
    hedefler: [
      "Metni kelimelere ayıran bir kalıp yazmak",
      "Map ile saymak",
      "Eşit sayılarda sabit bir sıra vermek",
    ],
    dersler: [
      ["javascript.j07-duzenli-ifadeler", "Düzenli ifadeler"],
      ["javascript.j06-map-ve-set", "Map ve Set"],
      ["javascript.j05-siralama", "Sıralama"],
    ],
    ornekler: [
      {
        ad: "Büyük harf ve noktalama",
        giris: "say('Gel, gel güneş!').get('gel')",
        cikis: "2",
      },
      {
        ad: "En sık iki kelime",
        giris: "enSik('su ay su gün ay su', 2)",
        cikis: "['su', 'ay']",
      },
    ],
    adimlar: [
      {
        ad: "Kelimeleri ayır",
        gorev:
          "Metni küçük harfe çevirip harf öbeklerini bul. Türkçe harfler de kelimenin parçası sayılsın.",
        ipuclari: [
          "/\\p{L}+/gu bütün dillerin harflerini tanır.",
          "match hiçbir şey bulamazsa null döndürür; ?? [] ile boş diziye çevir.",
          "toLocaleLowerCase('tr') büyük I harfini doğru çevirir.",
        ],
      },
      {
        ad: "Say",
        gorev: "say fonksiyonu kelimeden sayıya giden bir Map döndürsün.",
        ipuclari: ["m.set(k, (m.get(k) ?? 0) + 1)"],
      },
      {
        ad: "Sırala",
        gorev:
          "enSik, en çok geçen n kelimeyi döndürsün; sayılar eşitse alfabede önce gelen önce yazılsın.",
        ipuclari: [
          "Sıralama fonksiyonunda önce sayı farkına, fark 0 ise localeCompare sonucuna bak.",
        ],
      },
    ],
    baslangic: kod(`
function say(metin) {
  const m = new Map();
  for (const k of metin.split(' ')) m.set(k, 1);
  return m;
}

function enSik(metin, n) {
  return [...say(metin).keys()].slice(0, n);
}

console.log(enSik('su ay su gün ay su', 2));`),
    hatalar: [
      {
        hata: "“güneş” kelimesi “g” ve “ne” diye bölünüyor",
        neden:
          "\\w yalnız İngilizce harfleri, rakamı ve alt çizgiyi tanır. \\p{L} ve u bayrağını kullan.",
      },
      {
        hata: "Boş metinde program duruyor",
        neden: "match null döndürdü; null üzerinde gezilemez.",
      },
    ],
    sinirlar: [
      "Boş metin",
      "Eşit sayıda geçen kelimeler",
      "Büyük harfle başlayan kelime",
    ],
    cozum: kod(`
function say(metin) {
  const m = new Map();
  for (const k of metin.toLocaleLowerCase('tr').match(/\\p{L}+/gu) ?? []) {
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

function enSik(metin, n) {
  return [...say(metin)]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))
    .slice(0, n)
    .map(([kelime]) => kelime);
}`),
    alternatif: {
      ad: "Harf olmayan yerden bölmek",
      kod: kod(`
function say(metin) {
  const m = new Map();
  const l = metin.toLocaleLowerCase('tr').split(/[^\\p{L}]+/u).filter(Boolean);
  l.forEach((k) => m.set(k, (m.get(k) || 0) + 1));
  return m;
}

function enSik(metin, n) {
  const m = say(metin);
  return [...m.keys()]
    .sort((a, b) => m.get(b) - m.get(a) || a.localeCompare(b, 'tr'))
    .slice(0, n);
}`),
      fark: "split aradakini atar; metin noktalamayla başlıyorsa boş parça kalır ve filter(Boolean) onu eler. match ise doğrudan aradığını toplar.",
    },
    oz: [
      "Türkçe harfli bir metinle denedim.",
      "Eşit sayıda geçen kelimelerin sırasını ben mi belirledim, rastlantı mı?",
      "Nesne yerine neden Map kullandığımı söyleyebiliyorum.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Sayım ve sıralama",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          ["Yinelenen kelime", "say('Gel, gel güneş!').get('gel')", 2],
          ["En sık iki", "enSik('su ay su gün ay su', 2)", ["su", "ay"]],
        ],
      },
      {
        id: "sinir",
        title: "Boş metin, eşitlik ve Türkçe harf",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Boş metin", "say('').size", 0],
          ["Eşitlikte alfabe", "enSik('üç çay ay', 3)", ["ay", "çay", "üç"]],
          [
            "Bölünmeyen kelime",
            "[...say('Güneş, IŞIK!').keys()]",
            ["güneş", "ışık"],
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.klasor-boyutu",
    ad: "Klasör boyutu",
    sure: "20–30 dakika",
    senaryo:
      "Paylaşılan ders klasörü doldu ve yerin nereye gittiği bilinmiyor. Klasörler iç içe olduğu için bir döngü yetmiyor. Toplam boyutu ve en büyük dosyanın yolunu bulan iki fonksiyon yazacaksın.",
    hedefler: [
      "Ağacı özyinelemeyle gezmek",
      "Durma koşulunu ve küçülen adımı ayırmak",
      "Yol bilgisini çağrıdan çağrıya taşımak",
    ],
    dersler: [
      ["javascript.j06-ozyineleme", "Özyineleme"],
      ["javascript.j05-map-filter-reduce", "map, filter ve reduce"],
      ["javascript.j06-nesneler", "Nesneler"],
    ],
    ornekler: [
      {
        ad: "İç içe klasör",
        giris:
          "boyut({ ad: 'ders', ic: [\n  { ad: 'a.txt', bayt: 5 },\n  { ad: 'foto', ic: [{ ad: 'b.png', bayt: 20 }] },\n] })",
        cikis: "25",
      },
      {
        ad: "En büyük dosya",
        giris: "enBuyuk(aynı ağaç)",
        cikis: "'ders/foto/b.png'",
      },
    ],
    adimlar: [
      {
        ad: "Durma koşulunu yaz",
        gorev: "Öğe bir dosyaysa bayt değerini hemen döndür.",
        ipuclari: ["ic özelliği olmayan öğe dosyadır."],
      },
      {
        ad: "İçine gir",
        gorev:
          "Klasörse içindeki her öğe için aynı fonksiyonu çağır ve sonuçları topla.",
        ipuclari: ["reduce((t, x) => t + boyut(x), 0) boş klasörde 0 verir."],
      },
      {
        ad: "Yolu taşı",
        gorev:
          "enBuyuk fonksiyonu en büyük dosyanın yolunu / ile birleştirip döndürsün. Hiç dosya yoksa null döndür.",
        ipuclari: [
          "Yardımcı fonksiyona o ana kadarki yolu ikinci parametre olarak ver.",
          "En iyi adayı dıştaki bir değişkende tutabilirsin.",
        ],
      },
    ],
    baslangic: kod(`
function boyut(oge) {
  let toplam = 0;
  for (const x of oge.ic) toplam += x.bayt;
  return toplam;
}

function enBuyuk(oge) {
  return oge.ad;
}

const ders = {
  ad: 'ders',
  ic: [
    { ad: 'a.txt', bayt: 5 },
    { ad: 'foto', ic: [{ ad: 'b.png', bayt: 20 }] },
  ],
};
console.log(boyut(ders), enBuyuk(ders));`),
    hatalar: [
      {
        hata: "Sonuç NaN",
        neden:
          "Klasörün bayt özelliği yoktur; undefined toplama girmiş. Klasör için fonksiyonu yeniden çağır.",
      },
      {
        hata: "Yolda yalnız dosyanın adı var",
        neden: "Üst klasörün yolu iç çağrıya verilmemiş.",
      },
    ],
    sinirlar: ["Boş klasör", "Tek dosya", "Üç kat iç içe klasör"],
    cozum: kod(`
function boyut(oge) {
  if (!oge.ic) return oge.bayt;
  return oge.ic.reduce((t, x) => t + boyut(x), 0);
}

function enBuyuk(oge) {
  let en = null;
  const gez = (x, ust) => {
    const yol = ust ? ust + '/' + x.ad : x.ad;
    if (x.ic) x.ic.forEach((c) => gez(c, yol));
    else if (!en || x.bayt > en.bayt) en = { yol, bayt: x.bayt };
  };
  gez(oge, '');
  return en && en.yol;
}`),
    alternatif: {
      ad: "Yığını kendin tutmak",
      kod: kod(`
function dosyalar(oge) {
  const l = [];
  const bekleyen = [{ x: oge, yol: oge.ad }];
  while (bekleyen.length) {
    const { x, yol } = bekleyen.shift();
    if (x.ic) bekleyen.unshift(...x.ic.map((c) => ({ x: c, yol: yol + '/' + c.ad })));
    else l.push({ yol, bayt: x.bayt });
  }
  return l;
}
const boyut = (oge) => dosyalar(oge).reduce((t, d) => t + d.bayt, 0);
function enBuyuk(oge) {
  let en = null;
  for (const d of dosyalar(oge)) if (!en || d.bayt > en.bayt) en = d;
  return en ? en.yol : null;
}`),
      fark: "Çağrı yığını yerine kendi dizini kullanır; binlerce kat derin ağaçta yığın taşmaz. Küçük ağaçlarda özyineleme daha kısa ve okunaklıdır.",
    },
    oz: [
      "Her çağrıda ağacın küçüldüğünü gösterebiliyorum.",
      "Boş klasörde ne döndüğünü denedim.",
      "Yol bilgisinin hangi çağrıda uzadığını izledim.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "İç içe klasör",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "Toplam",
            "boyut({ ad: 'd', ic: [{ ad: 'a', bayt: 5 }, { ad: 'f', ic: [{ ad: 'b', bayt: 20 }] }] })",
            25,
          ],
          [
            "Yol",
            "enBuyuk({ ad: 'd', ic: [{ ad: 'a', bayt: 5 }, { ad: 'f', ic: [{ ad: 'b', bayt: 20 }] }] })",
            "d/f/b",
          ],
        ],
      },
      {
        id: "sinir",
        title: "Boş, tek ve derin",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Boş klasör", "boyut({ ad: 'bos', ic: [] })", 0],
          ["Dosya yok", "enBuyuk({ ad: 'bos', ic: [] })", null],
          ["Tek dosya", "enBuyuk({ ad: 'x.txt', bayt: 1 })", "x.txt"],
          [
            "Üç kat",
            "boyut({ ad: 'a', ic: [{ ad: 'b', ic: [{ ad: 'c', ic: [{ ad: 'd', bayt: 7 }] }] }, { ad: 'e', bayt: 1 }] })",
            8,
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.geri-al",
    ad: "Geri alınabilen alışveriş listesi",
    sure: "25–35 dakika",
    senaryo:
      "Ev arkadaşlarının ortak listesinde yanlışlıkla silinen ürün geri gelmiyor. Her değişiklikte listeyi yerinde değiştirmek yerine yenisini üretip geçmişte tutacaksın; böylece geri alma ve yineleme çalışacak.",
    hedefler: [
      "Durumu yerinde değiştirmeden yenisini üretmek",
      "Geri alma ve yineleme için iki yığın tutmak",
      "Yeni işlemden sonra yinelemeyi temizlemek",
    ],
    dersler: [
      ["javascript.j11-degismez-durum", "Değişmez durum"],
      ["javascript.j04-closure", "Closure"],
      ["javascript.j06-basvuru-ve-kopya", "Başvuru ve kopya"],
    ],
    ornekler: [
      {
        ad: "Geri al",
        giris:
          "const l = listeKur(); l.ekle('süt'); l.ekle('un');\nl.sil('süt'); l.geriAl(); l.hepsi()",
        cikis: "['süt', 'un']",
      },
    ],
    adimlar: [
      {
        ad: "Yenisini üret",
        gorev:
          "ekle ve sil, var olan diziyi değiştirmesin; yeni diziyi gecmis içine koysun.",
        ipuclari: [
          "[...simdi, x] ekler, filter siler.",
          "push ve splice diziyi yerinde değiştirir; geçmişteki kayıt da bozulur.",
        ],
      },
      {
        ad: "Geri al",
        gorev:
          "geriAl son durumu ileri yığınına taşısın. Geri alacak bir şey yoksa false döndürsün.",
        ipuclari: ["İlk boş durum geçmişte hep kalmalı."],
      },
      {
        ad: "Yinele",
        gorev:
          "yinele geri alınanı geri getirsin. Araya yeni bir işlem girerse yinelenecek bir şey kalmasın.",
        ipuclari: ["Yeni işlemde ileri yığınını boşalt."],
      },
    ],
    baslangic: kod(`
function listeKur() {
  const l = [];
  return {
    ekle: (x) => { l.push(x); },
    sil: (x) => { l.splice(l.indexOf(x), 1); },
    geriAl: () => false,
    yinele: () => false,
    hepsi: () => l,
  };
}

const l = listeKur();
l.ekle('süt');
l.ekle('un');
l.sil('süt');
l.geriAl();
console.log(l.hepsi());`),
    hatalar: [
      {
        hata: "Geri alınca hiçbir şey değişmiyor",
        neden:
          "Geçmişteki bütün kayıtlar aynı diziyi gösteriyor. Her işlemde yeni dizi üret.",
      },
      {
        hata: "Listede olmayanı silince son ürün kayboluyor",
        neden: "indexOf -1 döndürür ve splice(-1, 1) sondakini siler.",
      },
    ],
    sinirlar: [
      "Boş geçmişte geri alma",
      "Geri aldıktan sonra yeni ürün ekleme",
      "Listede olmayanı silme",
    ],
    cozum: kod(`
function listeKur() {
  let gecmis = [[]];
  let ileri = [];
  const simdi = () => gecmis[gecmis.length - 1];
  const yaz = (yeni) => {
    gecmis = [...gecmis, yeni];
    ileri = [];
  };
  return {
    ekle: (x) => yaz([...simdi(), x]),
    sil: (x) => {
      if (simdi().includes(x)) yaz(simdi().filter((y) => y !== x));
    },
    geriAl: () => {
      if (gecmis.length === 1) return false;
      ileri = [...ileri, simdi()];
      gecmis = gecmis.slice(0, -1);
      return true;
    },
    yinele: () => {
      if (!ileri.length) return false;
      gecmis = [...gecmis, ileri[ileri.length - 1]];
      ileri = ileri.slice(0, -1);
      return true;
    },
    hepsi: () => [...simdi()],
  };
}`),
    alternatif: {
      ad: "Tek dizi ve konum",
      kod: kod(`
function listeKur() {
  const durumlar = [[]];
  let yer = 0;
  const yaz = (yeni) => {
    durumlar.length = yer + 1;
    durumlar.push(yeni);
    yer += 1;
  };
  const git = (n) => {
    if (n < 0 || n >= durumlar.length) return false;
    yer = n;
    return true;
  };
  return {
    ekle: (x) => yaz(durumlar[yer].concat(x)),
    sil: (x) => {
      if (durumlar[yer].includes(x)) yaz(durumlar[yer].filter((y) => y !== x));
    },
    geriAl: () => git(yer - 1),
    yinele: () => git(yer + 1),
    hepsi: () => durumlar[yer].slice(),
  };
}`),
      fark: "İki yığın yerine bir dizi ve bir konum var. Yeni işlem, konumdan sonrasını keser. Her iki yolda da durumların kendisi hiç değişmez.",
    },
    oz: [
      "hepsi sonucunu dışarıda değiştirince liste bozuluyor mu, denedim.",
      "Geri aldıktan sonra ekleme yapınca yinelemenin neden kapandığını açıklayabiliyorum.",
      "Geçmiş çok uzarsa ne yapardım?",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Geri alma ve yineleme",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "Silineni geri al",
            "(() => { const l = listeKur(); l.ekle('süt'); l.ekle('un'); l.sil('süt'); l.geriAl(); return l.hepsi(); })()",
            ["süt", "un"],
          ],
          [
            "Yinele",
            "(() => { const l = listeKur(); l.ekle('a'); l.ekle('b'); l.geriAl(); l.yinele(); return l.hepsi(); })()",
            ["a", "b"],
          ],
        ],
      },
      {
        id: "sinir",
        title: "Boş geçmiş, yeni işlem, dış değişiklik",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Geri alınacak yok", "listeKur().geriAl()", false],
          [
            "Yeni işlem yinelemeyi kapatır",
            "(() => { const l = listeKur(); l.ekle('a'); l.geriAl(); l.ekle('b'); return [l.yinele(), l.hepsi()]; })()",
            [false, ["b"]],
          ],
          [
            "Olmayanı silmek",
            "(() => { const l = listeKur(); l.ekle('a'); l.sil('z'); return l.hepsi(); })()",
            ["a"],
          ],
          [
            "Dışarıdaki değişiklik",
            "(() => { const l = listeKur(); l.ekle('a'); l.hepsi().push('x'); return l.hepsi(); })()",
            ["a"],
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.oturma-plani",
    ad: "Sinema oturma planı",
    sure: "20–30 dakika",
    senaryo:
      "Mahalle sinemasında yan yana boş koltuk gözle aranıyor. Salon, satırlardan oluşan bir tablo: 0 boş, 1 dolu. Yan yana n boş koltuğu bulan ve satan iki fonksiyon yazacaksın.",
    hedefler: [
      "İç içe diziyi satır ve sütunla gezmek",
      "Ardışık boşları saymak",
      "Yalnız değişen satırı kopyalamak",
    ],
    dersler: [
      ["javascript.j05-ic-ice-diziler", "İç içe diziler"],
      ["javascript.j11-degismez-durum", "Değişmez durum"],
      ["javascript.j03-for", "for ve for...of"],
    ],
    ornekler: [
      {
        ad: "Yan yana iki koltuk",
        giris: "bul([[0, 1, 0], [1, 0, 0]], 2)",
        cikis: "[1, 1]",
      },
      { ad: "Yer yok", giris: "bul([[0, 1, 0]], 2)", cikis: "null" },
    ],
    adimlar: [
      {
        ad: "Ardışık boşları say",
        gorev:
          "Her satırda boş koltukta sayacı artır, dolu koltukta sıfırla. Sayaç n olunca [satır, ilk sütun] döndür.",
        ipuclari: [
          "Sayaç her satırın başında 0 olmalı.",
          "İlk sütun: j - n + 1",
        ],
      },
      {
        ad: "Sat",
        gorev:
          "sat, bulunan koltukları 1 yapan yeni bir salon döndürsün; yer yoksa salonu olduğu gibi döndürsün.",
        ipuclari: ["map ile yalnız ilgili satırı yeniden üret."],
      },
    ],
    baslangic: kod(`
function bul(salon, n) {
  let bos = 0;
  for (let i = 0; i < salon.length; i++) {
    for (let j = 0; j < salon[i].length; j++) {
      if (salon[i][j] === 0) bos += 1;
      if (bos === n) return [i, j];
    }
  }
  return null;
}

function sat(salon, n) {
  return salon;
}

console.log(bul([[0, 1, 0], [1, 0, 0]], 2));`),
    hatalar: [
      {
        hata: "Biri bir satırın sonunda, öteki alt satırın başında olan koltuklar yan yana sayılıyor",
        neden: "Sayaç satır başında sıfırlanmamış.",
      },
      {
        hata: "Eski salon da değişiyor",
        neden:
          "[...salon] yalnız dış diziyi kopyalar. Değiştirdiğin satırın da kopyasını al.",
      },
    ],
    sinirlar: [
      "Yeterli yer yok",
      "Satır sonunda biten boşluk",
      "Eski salonun değişmemesi",
    ],
    cozum: kod(`
function bul(salon, n) {
  for (let i = 0; i < salon.length; i++) {
    let bos = 0;
    for (let j = 0; j < salon[i].length; j++) {
      bos = salon[i][j] === 0 ? bos + 1 : 0;
      if (bos === n) return [i, j - n + 1];
    }
  }
  return null;
}

function sat(salon, n) {
  const yer = bul(salon, n);
  if (!yer) return salon;
  const [satir, bas] = yer;
  return salon.map((s, i) =>
    i === satir ? s.map((k, j) => (j >= bas && j < bas + n ? 1 : k)) : s,
  );
}`),
    alternatif: {
      ad: "Satırı metne çevirip aramak",
      kod: kod(`
function bul(salon, n) {
  const aranan = '0'.repeat(n);
  for (const [i, s] of salon.entries()) {
    const j = s.join('').indexOf(aranan);
    if (j >= 0) return [i, j];
  }
  return null;
}

function sat(salon, n) {
  const yer = bul(salon, n);
  if (!yer) return salon;
  const yeni = salon.map((s) => [...s]);
  yeni[yer[0]].fill(1, yer[1], yer[1] + n);
  return yeni;
}`),
      fark: "Her koltuk tek karakterle yazılabildiği için metin araması yeterlidir. Koltuk numarası iki basamaklı olsaydı sütun yeri kayardı.",
    },
    oz: [
      "Satır başında sayacı sıfırlamazsam hangi örnek bozulur?",
      "Eski salonun değişmediğini nasıl gösterdim?",
      "n, satırdan uzunsa ne oluyor?",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Yer bulma",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          ["İkinci satırda", "bul([[0, 1, 0], [1, 0, 0]], 2)", [1, 1]],
          ["Yer yok", "bul([[0, 1, 0]], 2)", null],
        ],
      },
      {
        id: "sinir",
        title: "Satır sınırı ve değişmeyen salon",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Satırlar arası sayılmaz", "bul([[1, 0], [0, 1]], 2)", null],
          [
            "Satış",
            "sat([[1, 0, 0], [0, 0, 0]], 2)",
            [
              [1, 1, 1],
              [0, 0, 0],
            ],
          ],
          [
            "Eski salon",
            "(() => { const s = [[0, 0]]; sat(s, 1); return s; })()",
            [[0, 0]],
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.sayfa-sayfa",
    ad: "Sayfa sayfa gelen kayıtlar",
    sure: "20–30 dakika",
    senaryo:
      "Şehir arşivi sonuçları sayfa sayfa veriyor. Program ilk beş kaydı göstermek için bütün sayfaları çekiyor ve arşivi yoruyor. Kayıtları istendikçe veren bir üreteç ve onu sınırlayan bir yardımcı yazacaksın.",
    hedefler: [
      "Üreteçle değerleri istendikçe vermek",
      "Üreteçleri birbirine bağlamak",
      "Yapılan isteği sayarak kazancı göstermek",
    ],
    dersler: [
      ["javascript.j10-uretecler", "Yineleyiciler ve üreteçler"],
      ["javascript.j11-yavas-kodu-bulmak", "Yavaş kodu bulmak"],
      ["javascript.j04-closure", "Closure"],
    ],
    ornekler: [
      {
        ad: "İlk üç kayıt",
        giris:
          "const s = [['a', 'b'], ['c', 'd'], ['e']];\n[...ilk(kayitlar((n) => s[n]), 3)]",
        cikis: "['a', 'b', 'c']",
      },
    ],
    adimlar: [
      {
        ad: "Sayfaları gez",
        gorev:
          "kayitlar(getir) üreteci 0. sayfadan başlayıp kayıtları tek tek versin. getir, sayfa kalmayınca undefined döndürür.",
        ipuclari: [
          "yield* bir dizinin bütün öğelerini sırayla verir.",
          "Sonraki sayfayı ancak bu sayfa bitince iste.",
        ],
      },
      {
        ad: "Sınırla",
        gorev:
          "ilk(kaynak, n) en çok n değer versin ve n dolunca kaynaktan yeni değer istemesin.",
        ipuclari: [
          "Değeri verdikten hemen sonra say ve n olduysa return yaz.",
          "Denetimi bir sonraki turda yaparsan fazladan bir değer istenir.",
        ],
      },
    ],
    baslangic: kod(`
function* kayitlar(getir) {
  const hepsi = [];
  for (let n = 0; getir(n); n++) hepsi.push(...getir(n));
  yield* hepsi;
}

function* ilk(kaynak, n) {
  yield* [...kaynak].slice(0, n);
}

const s = [['a', 'b'], ['c', 'd'], ['e']];
console.log([...ilk(kayitlar((n) => s[n]), 3)]);`),
    hatalar: [
      {
        hata: "Sonuç doğru ama bütün sayfalar isteniyor",
        neden:
          "Kaynak [...kaynak] ile baştan sona toplanmış. for...of ile gezip gerektiğinde dur.",
      },
      {
        hata: "Her sayfa iki kez isteniyor",
        neden:
          "getir hem koşulda hem gövdede çağrılmış; sonucu değişkende tut.",
      },
    ],
    sinirlar: ["Hiç sayfa yok", "Boş ama son olmayan sayfa", "n = 0"],
    cozum: kod(`
function* kayitlar(getir) {
  for (let n = 0; ; n++) {
    const sayfa = getir(n);
    if (!sayfa) return;
    yield* sayfa;
  }
}

function* ilk(kaynak, n) {
  if (n <= 0) return;
  let verilen = 0;
  for (const x of kaynak) {
    yield x;
    verilen += 1;
    if (verilen === n) return;
  }
}`),
    alternatif: {
      ad: "Yineleyiciyi elle ilerletmek",
      kod: kod(`
function* kayitlar(getir) {
  let n = 0;
  let sayfa = getir(n);
  while (sayfa) {
    for (const x of sayfa) yield x;
    n += 1;
    sayfa = getir(n);
  }
}

function* ilk(kaynak, n) {
  const y = kaynak[Symbol.iterator]();
  for (let i = 0; i < n; i++) {
    const { value, done } = y.next();
    if (done) return;
    yield value;
  }
}`),
      fark: "next çağrısını görerek yazar; ne zaman yeni değer istendiği açıktır. for...of ise erken çıkışta kaynağı kendiliğinden kapatır.",
    },
    oz: [
      "Kaç sayfa istendiğini sayarak gösterdim.",
      "Boş bir sayfanın listeyi neden bitirmediğini biliyorum.",
      "Diziyle yapsaydım hangi durumda sorun çıkardı?",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Sıra ve sınır",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "İlk üç",
            "[...ilk(kayitlar((n) => [['a', 'b'], ['c', 'd'], ['e']][n]), 3)]",
            ["a", "b", "c"],
          ],
          [
            "Hepsi",
            "[...kayitlar((n) => [['a'], ['b', 'c']][n])]",
            ["a", "b", "c"],
          ],
        ],
      },
      {
        id: "istek",
        title: "Gereksiz istek yok",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          [
            "Üç kayıt için iki sayfa",
            "(() => { const i = []; const s = [[1, 2], [3, 4], [5]]; [...ilk(kayitlar((n) => { i.push(n); return s[n]; }), 3)]; return i; })()",
            [0, 1],
          ],
          [
            "Tam sayfa sonunda durma",
            "(() => { const i = []; const s = [[1, 2], [3, 4]]; [...ilk(kayitlar((n) => { i.push(n); return s[n]; }), 2)]; return i; })()",
            [0],
          ],
          ["Boş ara sayfa", "[...kayitlar((n) => [[1], [], [2]][n])]", [1, 2]],
          ["n = 0", "[...ilk(kayitlar((n) => [[1]][n]), 0)]", []],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.teslim-tarihi",
    ad: "Ödünç kitabın teslim tarihi",
    sure: "15–25 dakika",
    senaryo:
      "Kütüphane 14 günlük süreyi parmakla sayıyor ve ay sonlarında yanılıyor. Tarih metnini denetleyen ve teslim gününü bulan iki fonksiyon yazacaksın.",
    hedefler: [
      "Tarih metninin biçimini ve gerçekten var olduğunu denetlemek",
      "Gün eklemeyi Date nesnesine bırakmak",
      "Saat dilimi yüzünden gün kaymasını önlemek",
    ],
    dersler: [
      ["javascript.j07-tarih-ve-saat", "Tarih ve saat"],
      ["javascript.j07-duzenli-ifadeler", "Düzenli ifadeler"],
      ["javascript.j04-fonksiyonlar", "Fonksiyonlar"],
    ],
    ornekler: [
      {
        ad: "Ay geçişi",
        giris: "teslim('2026-01-25', 14)",
        cikis: "'2026-02-08'",
      },
      { ad: "Olmayan gün", giris: "tarih('2026-02-30')", cikis: "null" },
    ],
    adimlar: [
      {
        ad: "Biçimi denetle",
        gorev:
          "tarih fonksiyonu yalnız YYYY-AA-GG yazımını kabul etsin; uymazsa null döndürsün.",
        ipuclari: [
          "/^(\\d{4})-(\\d{2})-(\\d{2})$/ üç parçayı ayırır.",
          "^ ve $ olmazsa metnin ortasındaki tarih de kabul edilir.",
        ],
      },
      {
        ad: "Var olduğunu denetle",
        gorev: "30 şubat gibi olmayan günler için de null döndür.",
        ipuclari: [
          "Date fazla günü sonraki aya taşırır. Kurduğun tarihin günü, yazılan günle aynı mı diye bak.",
        ],
      },
      {
        ad: "Gün ekle",
        gorev:
          "teslim, verilen gün kadar sonrasını aynı yazımla döndürsün; tarih geçersizse null döndürsün.",
        ipuclari: [
          "setUTCDate(getUTCDate() + gun) ay ve yıl geçişini kendisi yapar.",
          "toISOString().slice(0, 10) UTC gününü yazar.",
        ],
      },
    ],
    baslangic: kod(`
function tarih(metin) {
  const [y, a, g] = metin.split('-').map(Number);
  return new Date(Date.UTC(y, a, g));
}

function teslim(metin, gun) {
  const [y, a, g] = metin.split('-');
  return y + '-' + a + '-' + (Number(g) + gun);
}

console.log(teslim('2026-01-25', 14));`),
    hatalar: [
      {
        hata: "Bütün tarihler bir ay ileride",
        neden: "Ay 0'dan başlar; Date.UTC'ye ay - 1 verilmeli.",
      },
      {
        hata: "Bazı bilgisayarlarda gün bir eksik",
        neden:
          "Tarih yerel saatle kurulup UTC ile yazılmış. İki tarafta da UTC kullan.",
      },
    ],
    sinirlar: ["Artık yıl", "Yıl sonu", "Biçimi bozuk metin"],
    cozum: kod(`
function tarih(metin) {
  const m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(metin);
  if (!m) return null;
  const [y, a, g] = m.slice(1).map(Number);
  const t = new Date(Date.UTC(y, a - 1, g));
  return t.getUTCMonth() === a - 1 && t.getUTCDate() === g ? t : null;
}

function teslim(metin, gun) {
  const t = tarih(metin);
  if (!t) return null;
  t.setUTCDate(t.getUTCDate() + gun);
  return t.toISOString().slice(0, 10);
}`),
    alternatif: {
      ad: "Milisaniye eklemek",
      kod: kod(`
const GUN = 24 * 60 * 60 * 1000;

function tarih(metin) {
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(metin)) return null;
  const t = new Date(metin + 'T00:00:00Z');
  if (Number.isNaN(t.getTime())) return null;
  return t.toISOString().slice(0, 10) === metin ? t : null;
}

function teslim(metin, gun) {
  const t = tarih(metin);
  return t ? new Date(t.getTime() + gun * GUN).toISOString().slice(0, 10) : null;
}`),
      fark: "UTC'de her gün 24 saattir, bu yüzden milisaniye eklemek güvenlidir. Yerel saatte yaz saati geçişi olan günler 23 ya da 25 saat sürebilir.",
    },
    oz: [
      "29 şubatı artık yılda ve olmayan yılda denedim.",
      "Neden UTC kullandığımı söyleyebiliyorum.",
      "Geçersiz tarihte null yerine hata fırlatmak ne zaman daha iyi olurdu?",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Ay geçişi",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          ["Ocaktan şubata", "teslim('2026-01-25', 14)", "2026-02-08"],
          ["Aynı ay", "teslim('2026-03-01', 14)", "2026-03-15"],
        ],
      },
      {
        id: "sinir",
        title: "Artık yıl, yıl sonu, geçersiz metin",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Artık yıl", "teslim('2028-02-28', 1)", "2028-02-29"],
          ["Yıl sonu", "teslim('2026-12-25', 14)", "2027-01-08"],
          ["Olmayan gün", "tarih('2026-02-30')", null],
          ["Bozuk biçim", "teslim('25.01.2026', 14)", null],
        ],
      },
    ],
  },
];
