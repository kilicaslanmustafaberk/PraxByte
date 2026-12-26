/**
 * JavaScript uygulamalı çalışmaları, sekizinci bölüm (0.9.5): this, yanlış sayılan değerler, olay döngüsü ve oturum
 * kaydı. Bu dersler daha önce hiçbir çalışmada kullanılmıyordu.
 */
import { kod, type Uygulama } from "./tip.ts";

const DEPO =
  "const depoYap = () => { const m = new Map(); return { getItem: (a) => m.get(a) ?? null, setItem: (a, d) => void m.set(a, String(d)), removeItem: (a) => void m.delete(a) }; };";

export const JS_8: Uygulama[] = [
  {
    id: "javascript.uygulama.anket-sifir",
    ad: "Ankette kaybolan sıfır puanlar",
    sure: "15–25 dakika",
    senaryo:
      "Bir kafe, müşterilerden 0 ile 5 arasında puan istiyor. Puan vermeyenlerin yanıtı null ya da boş metin olarak geliyor. Rapor hep iyi görünüyor; çünkü eski kod en kötü puanı, yani 0’ı da “yanıt yok” sayıyor.",
    hedefler: [
      "Yanlış sayılan değerleri birbirinden ayırmak",
      "“Yok” ile “sıfır” için ayrı koşul yazmak",
      "Boş listede anlamlı bir sonuç döndürmek",
    ],
    dersler: [
      ["javascript.j02-esitlik", "== ve === farkı"],
      [
        "javascript.j02-dogru-ve-yanlis-sayilanlar",
        "Doğru ve yanlış sayılanlar",
      ],
      ["javascript.j05-map-filter-reduce", "map, filter ve reduce"],
    ],
    ornekler: [
      {
        ad: "İki sıfır, bir boş yanıt",
        giris: "[5, 0, null, 4, 0]",
        cikis: "{ yanit: 4, bos: 1, ortalama: 2.25 }",
      },
      {
        ad: "Kimse yanıtlamadı",
        giris: "[null, '']",
        cikis: "{ yanit: 0, bos: 2, ortalama: null }",
      },
    ],
    adimlar: [
      {
        ad: "Belirtiyi bul",
        gorev:
          "Başlangıç kodunu [5, 0, null, 4, 0] ile çalıştır. Yanıt sayısı kaç çıkıyor, kaç olmalı?",
        ipuclari: ["filter(Boolean) 0 değerini de atar."],
      },
      {
        ad: "Boş yanıtı tanımla",
        gorev:
          "Yalnız null, undefined ve boş metni “yanıt yok” sayan bir koşul yaz.",
        ipuclari: [
          "p == null hem null hem undefined için doğrudur.",
          "Boş metni p === '' ile ayrıca sor.",
        ],
      },
      {
        ad: "Boş listeyi düşün",
        gorev:
          "Hiç yanıt yoksa ortalama null olsun; 0 yazarsan herkes sıfır vermiş gibi görünür.",
        ipuclari: ["0 / 0 işleminin sonucu NaN'dır; bölmeden önce sor."],
      },
    ],
    baslangic: kod(`
function anketOzeti(puanlar) {
  const verilen = puanlar.filter(Boolean); // 0 puanlar da gidiyor
  const toplam = verilen.reduce((t, p) => t + p, 0);
  return {
    yanit: verilen.length,
    bos: puanlar.length - verilen.length,
    ortalama: toplam / verilen.length,
  };
}

console.log(anketOzeti([5, 0, null, 4, 0]));`),
    hatalar: [
      {
        hata: "p == false diye sormak",
        neden:
          "0 == false de '' == false de doğrudur; sıfırı yine boş yanıtla aynı yere koyarsın.",
      },
      {
        hata: "Boş ortalama için 0 döndürmek",
        neden:
          "Raporu okuyan, herkesin en kötü puanı verdiğini sanır. Bilinmeyen değer null ile söylenir.",
      },
      {
        hata: "p || 0 ile boşları sıfıra çevirmek",
        neden:
          "Yanıt vermeyenler ortalamayı düşürür. Boş yanıt sayılır ama ortalamaya katılmaz.",
      },
    ],
    sinirlar: [
      "Boş liste",
      "Bütün puanlar 0",
      "undefined ve boş metin de boş yanıttır",
    ],
    cozum: kod(`
function anketOzeti(puanlar) {
  const verilen = puanlar.filter((p) => p != null && p !== "");
  const toplam = verilen.reduce((t, p) => t + p, 0);
  return {
    yanit: verilen.length,
    bos: puanlar.length - verilen.length,
    ortalama: verilen.length ? toplam / verilen.length : null,
  };
}`),
    alternatif: {
      ad: "Geçerli değeri türüyle tanımak",
      kod: kod(`
function anketOzeti(puanlar) {
  let yanit = 0;
  let toplam = 0;
  for (const p of puanlar) {
    if (typeof p !== "number") continue;
    yanit++;
    toplam += p;
  }
  return {
    yanit,
    bos: puanlar.length - yanit,
    ortalama: yanit === 0 ? null : toplam / yanit,
  };
}`),
      fark: "Neyin boş olduğunu tek tek saymak yerine neyin geçerli olduğunu söyler; beklenmedik bir değer gelirse o da boş sayılır. Puanlar metin olarak ('4') gelseydi hepsi elenirdi, bu yüzden veriyi tanımadan kullanılmaz.",
    },
    oz: [
      "0, null, undefined ve '' değerlerinin koşulda nasıl sayıldığını söyleyebiliyorum.",
      "Yalnız sıfırlardan oluşan bir listede ortalamanın 0, boş listede null olduğunu gördüm.",
      "Kendi kodumda filter(Boolean) kullanırken sıfırın kaybolup kaybolmayacağını soruyorum.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Sıfır puan da yanıttır",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "İki sıfır, bir boş",
            "anketOzeti([5, 0, null, 4, 0])",
            { yanit: 4, bos: 1, ortalama: 2.25 },
          ],
          [
            "Hepsi sıfır",
            "anketOzeti([0, 0])",
            { yanit: 2, bos: 0, ortalama: 0 },
          ],
        ],
      },
      {
        id: "sinir",
        title: "Boş yanıtlar ve boş liste",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          [
            "Kimse yanıtlamadı",
            "anketOzeti([null, '', undefined])",
            { yanit: 0, bos: 3, ortalama: null },
          ],
          ["Boş liste", "anketOzeti([]).ortalama", null],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.isik-kumandasi",
    ad: "Akıllı lambanın çalışmayan düğmesi",
    sure: "20–30 dakika",
    senaryo:
      "Akıllı ev ekranında lambanın kendi düğmesi çalışıyor. Aynı işlev “uyku” listesine eklenince program “Cannot set properties of undefined” hatasıyla duruyor. Lambanın yöntemleri başka yere verildiğinde de kendi lambasını değiştirmeli.",
    hedefler: [
      "this değerinin çağrı biçimine göre belirlendiğini görmek",
      "Yöntemi nesnesinden kopmadan başka yere vermek",
      "Aynı kodla birbirinden bağımsız nesneler kurmak",
    ],
    dersler: [
      ["javascript.j04-ok-fonksiyonlari", "Ok fonksiyonları"],
      ["javascript.j04-closure", "Closure"],
      ["javascript.j06-this", "this nereyi gösterir?"],
    ],
    ornekler: [
      {
        ad: "Uyku listesi",
        giris:
          "const uyku = [salon.kapat, oda.kapat]; uyku.forEach((k) => k());",
        cikis: "İki lamba da kapanır",
      },
      {
        ad: "Ayrı lambalar",
        giris: "salon.ac();",
        cikis: "salon açık, oda kapalı",
      },
    ],
    adimlar: [
      {
        ad: "Hatayı oku",
        gorev:
          "salon.kapat() ile const k = salon.kapat; k() çağrılarını karşılaştır. İkincisinde noktanın solunda ne var?",
        ipuclari: [
          "Noktasız çağrıda this, lambayı göstermez; sıkı kipte undefined olur.",
        ],
      },
      {
        ad: "Bağı kur",
        gorev:
          "Yöntemler this yerine, lambaYap içinde duran değişkeni kullansın.",
        ipuclari: [
          "let acik = false; satırını lambaYap’ın içine yaz.",
          "Ok fonksiyonu bu değişkeni closure ile hatırlar.",
        ],
      },
      {
        ad: "Durumu göster",
        gorev:
          "durum() çağrısı “salon: açık” ya da “salon: kapalı” metnini versin.",
        ipuclari: ["acik ? 'açık' : 'kapalı'"],
      },
    ],
    baslangic: kod(`
"use strict";
function lambaYap(ad) {
  return {
    acik: false,
    ac() { this.acik = true; },
    kapat() { this.acik = false; },
    durum() { return ad + ": " + (this.acik ? "açık" : "kapalı"); },
  };
}

const salon = lambaYap("salon");
salon.ac();
console.log(salon.durum());
const kapat = salon.kapat;
// kapat(); // bu satırı aç: hata verir, çünkü this artık salon değil`),
    hatalar: [
      {
        hata: "Nesnedeki yöntemi this kullanan ok fonksiyonuna çevirmek",
        neden:
          "Ok fonksiyonunun kendi this değeri yoktur; yazıldığı yerdekini kullanır. O yer de lamba nesnesi değildir.",
      },
      {
        hata: "Durumu fonksiyonun dışında, tek değişkende tutmak",
        neden:
          "Bütün lambalar aynı değişkeni paylaşır; biri açılınca hepsi açılır.",
      },
      {
        hata: "Listeye salon.kapat() yazmak",
        neden:
          "Ayraç, işlevi o anda çalıştırır; listeye işlev yerine onun sonucu olan undefined girer.",
      },
    ],
    sinirlar: [
      "Yöntem değişkene alınıp çağrılmalı",
      "İki lamba birbirini etkilememeli",
      "Açık lambayı yeniden açmak hata olmamalı",
    ],
    cozum: kod(`
function lambaYap(ad) {
  let acik = false;
  return {
    ac: () => { acik = true; },
    kapat: () => { acik = false; },
    durum: () => ad + ": " + (acik ? "açık" : "kapalı"),
  };
}`),
    alternatif: {
      ad: "Sınıf içinde bağlı yöntemler",
      kod: kod(`
class Lamba {
  #acik = false;
  constructor(ad) {
    this.ad = ad;
  }
  ac = () => { this.#acik = true; };
  kapat = () => { this.#acik = false; };
  durum = () => this.ad + ": " + (this.#acik ? "açık" : "kapalı");
}
const lambaYap = (ad) => new Lamba(ad);`),
      fark: "Sınıf alanına yazılan ok fonksiyonu, nesne kurulurken oluşur ve this değerini o nesneden alır. Çok yöntemli büyük nesnelerde okunması kolaydır; burada tek değişken yettiği için ilk çözüm daha kısadır.",
    },
    oz: [
      "Aynı yöntemin noktalı ve noktasız çağrısında this değerini söyleyebiliyorum.",
      "İki lamba kurup birini açtım, ötekinin değişmediğini gördüm.",
      "salon.kapat ile salon.kapat() yazımının farkını açıklayabiliyorum.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Yöntem başka yere verilince de çalışır",
        group: "Örnek",
        requirements: ["u"],
        hazirlik: [
          "const salon = lambaYap('salon');",
          "const oda = lambaYap('oda');",
        ],
        bekle: [
          ["Başta kapalı", "salon.durum()", "salon: kapalı"],
          ["Açılınca", "(salon.ac(), salon.durum())", "salon: açık"],
          [
            "Uyku listesi",
            "(oda.ac(), [salon.kapat, oda.kapat].forEach((k) => k()), [salon.durum(), oda.durum()])",
            ["salon: kapalı", "oda: kapalı"],
          ],
        ],
      },
      {
        id: "sinir",
        title: "Lambalar birbirinden bağımsız",
        group: "Sınır",
        requirements: ["u"],
        hazirlik: [
          "const a = lambaYap('a');",
          "const b = lambaYap('b');",
          "const { ac, durum } = a;",
        ],
        bekle: [
          [
            "Yalnız a açılır",
            "(ac(), ac(), [durum(), b.durum()])",
            ["a: açık", "b: kapalı"],
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.form-adimlari",
    ad: "Üç adımlı başvuruda geri tuşu",
    sure: "25–35 dakika",
    senaryo:
      "Burs başvurusu üç adımdan oluşuyor. Öğrenci yanlışlıkla sayfayı yenileyince her şeyi baştan yazıyor. Yazdıkları sekme açık kaldığı sürece saklanacak; başvuru gönderilince ya da kayıt bozuksa ilk adımdan başlanacak.",
    hedefler: [
      "Birkaç alanı tek kayıtta metin olarak saklamak",
      "Bozuk ya da eksik kaydı güvenle karşılamak",
      "Oturum kaydının ne zaman silineceğine karar vermek",
    ],
    dersler: [
      ["javascript.j07-json", "JSON"],
      ["javascript.j07-hata-yonetimi", "Hata yönetimi"],
      ["javascript.j08-yerel-kayit", "LocalStorage"],
      ["javascript.j08-oturum-kaydi", "SessionStorage ve veri ömrü"],
    ],
    ornekler: [
      {
        ad: "Yenilenen sayfa",
        giris: "yaz({ ad: 'Ada' }); ileri(); sayfa yenilenir",
        cikis: "{ adim: 2, bilgi: { ad: 'Ada' } }",
      },
      {
        ad: "Bozuk kayıt",
        giris: "Depodaki metin: {adim:",
        cikis: "{ adim: 1, bilgi: {} }",
      },
    ],
    adimlar: [
      {
        ad: "Kaydı oku",
        gorev:
          "basvuruAc(depo), depodaki kaydı okusun; kayıt yoksa ya da bozuksa ilk adımla başlasın.",
        ipuclari: [
          "getItem, olmayan ad için null verir.",
          "JSON.parse bozuk metinde hata fırlatır; yalnız onu try içine al.",
        ],
      },
      {
        ad: "Her değişiklikte yaz",
        gorev:
          "yaz(alanlar) bilgileri eskilerin üstüne eklesin; ileri() ve geri() adımı 1 ile 3 arasında tutsun. Üçü de kaydı yenilesin.",
        ipuclari: [
          "bilgi = { ...bilgi, ...alanlar }",
          "Math.min(3, adim + 1) ve Math.max(1, adim - 1)",
        ],
      },
      {
        ad: "Gönderince sil",
        gorev: "gonder() bilgileri döndürsün ve depodaki kaydı silsin.",
        ipuclari: ["Önce döndüreceğin değeri bir değişkene al."],
      },
    ],
    baslangic: kod(`
const ANAHTAR = "basvuru";

// Tarayıcıda depo yerine sessionStorage verilir.
function basvuruAc(depo) {
  let adim = 1;
  let bilgi = {};
  return {
    durum: () => ({ adim, bilgi }),
    yaz(alanlar) { bilgi = alanlar; }, // eskileri siliyor, saklamıyor
    ileri() { adim++; },
    geri() { adim--; },
    gonder() { return bilgi; },
  };
}`),
    hatalar: [
      {
        hata: "Nesneyi doğrudan setItem ile yazmak",
        neden:
          "Depo yalnız metin saklar; nesne “[object Object]” olur ve bilgiler geri gelmez.",
      },
      {
        hata: "Bozuk kayıtta sayfanın hiç açılmaması",
        neden:
          "JSON.parse hatası yakalanmamış. Öğrencinin değiştiremediği bir kayıt yüzünden form kullanılamaz kalır.",
      },
      {
        hata: "Başvurular için localStorage kullanmak",
        neden:
          "Kayıt tarayıcı kapansa da kalır. Okuldaki ortak bilgisayarda sonraki öğrenci öncekinin bilgilerini görür.",
      },
    ],
    sinirlar: [
      "Kayıt hiç yok, bozuk ya da adımı 1–3 dışında",
      "İlk adımda geri, son adımda ileri",
      "Gönderildikten sonra yeniden açma",
    ],
    cozum: kod(`
const ANAHTAR = "basvuru";

function oku(depo) {
  try {
    const k = JSON.parse(depo.getItem(ANAHTAR));
    if (k && [1, 2, 3].includes(k.adim) && k.bilgi) return k;
  } catch {
    // Bozuk kayıt yok sayılır; ilk adımdan başlanır.
  }
  return { adim: 1, bilgi: {} };
}

function basvuruAc(depo) {
  let { adim, bilgi } = oku(depo);
  const sakla = () =>
    depo.setItem(ANAHTAR, JSON.stringify({ adim, bilgi }));
  return {
    durum: () => ({ adim, bilgi }),
    yaz(alanlar) {
      bilgi = { ...bilgi, ...alanlar };
      sakla();
    },
    ileri() {
      adim = Math.min(3, adim + 1);
      sakla();
    },
    geri() {
      adim = Math.max(1, adim - 1);
      sakla();
    },
    gonder() {
      const giden = bilgi;
      adim = 1;
      bilgi = {};
      depo.removeItem(ANAHTAR);
      return giden;
    },
  };
}`),
    alternatif: {
      ad: "Her çağrıda depodan okumak",
      kod: kod(`
const ANAHTAR = "basvuru";

function basvuruAc(depo) {
  const durum = () => {
    try {
      const k = JSON.parse(depo.getItem(ANAHTAR));
      if (k && [1, 2, 3].includes(k.adim) && k.bilgi) return k;
    } catch {
      // Bozuk kayıt yok sayılır.
    }
    return { adim: 1, bilgi: {} };
  };
  const degistir = (yeni) =>
    depo.setItem(ANAHTAR, JSON.stringify({ ...durum(), ...yeni }));
  return {
    durum,
    yaz: (alanlar) =>
      degistir({ bilgi: { ...durum().bilgi, ...alanlar } }),
    ileri: () => degistir({ adim: Math.min(3, durum().adim + 1) }),
    geri: () => degistir({ adim: Math.max(1, durum().adim - 1) }),
    gonder: () => {
      const { bilgi } = durum();
      depo.removeItem(ANAHTAR);
      return bilgi;
    },
  };
}`),
      fark: "Bellekte ikinci bir kopya olmadığı için kayıt ile ekran birbirinden ayrılamaz. Karşılığında her işlem metni yeniden çözer; birkaç alanlık formda bu fark hissedilmez.",
    },
    oz: [
      "sessionStorage ile localStorage arasındaki süre farkını bu iş üzerinden anlattım.",
      "Kaydı elle bozup formun yine açıldığını gördüm.",
      "Başvuru gönderilince eski bilgilerin silindiğini denedim.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Yenilenen sayfa kaldığı yerden açılır",
        group: "Örnek",
        requirements: ["u"],
        hazirlik: [
          DEPO,
          "const depo = depoYap();",
          "const f = basvuruAc(depo);",
        ],
        bekle: [
          ["Başlangıç", "f.durum()", { adim: 1, bilgi: {} }],
          [
            "Yaz, ilerle, yenile",
            "(f.yaz({ ad: 'Ada' }), f.ileri(), f.yaz({ okul: 'Lise' }), basvuruAc(depo).durum())",
            { adim: 2, bilgi: { ad: "Ada", okul: "Lise" } },
          ],
          [
            "Gönderince temizlenir",
            "[f.gonder(), basvuruAc(depo).durum()]",
            [
              { ad: "Ada", okul: "Lise" },
              { adim: 1, bilgi: {} },
            ],
          ],
        ],
      },
      {
        id: "sinir",
        title: "Bozuk kayıt ve uç adımlar",
        group: "Sınır",
        requirements: ["u"],
        hazirlik: [
          DEPO,
          "const eski = (metin) => { const d = depoYap(); d.setItem('basvuru', metin); return basvuruAc(d); };",
          "const g = basvuruAc(depoYap());",
        ],
        bekle: [
          ["Bozuk metin", "eski('{adim:').durum()", { adim: 1, bilgi: {} }],
          [
            "Olmayan adım",
            `eski('{"adim":9,"bilgi":{"ad":"x"}}').durum().adim`,
            1,
          ],
          ["İlk adımda geri", "(g.geri(), g.durum().adim)", 1],
          [
            "Son adımda ileri",
            "(g.ileri(), g.ileri(), g.ileri(), g.durum().adim)",
            3,
          ],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.donmayan-rapor",
    ad: "Rapor hazırlanırken donan ekran",
    sure: "30–40 dakika",
    senaryo:
      "Muhasebe ekranı on binlerce satırlık raporu hesaplarken düğmeler basılmıyor, “İptal” bile çalışmıyor. İşi küçük parçalara bölecek ve parçalar arasında tarayıcıya sıra bırakacaksın. Kullanıcı iptal ederse kalan satırlar hesaplanmayacak.",
    hedefler: [
      "Uzun süren eldeki kodun olayları neden beklettiğini görmek",
      "İşi parçalara bölüp zamanlayıcıyla sıra bırakmak",
      "Süren işi dışarıdan durdurabilmek",
    ],
    dersler: [
      ["javascript.j09-asenkron", "Asenkron kod ve zamanlayıcılar"],
      ["javascript.j09-async-await", "async ve await"],
      ["javascript.j09-olay-dongusu", "Olay döngüsü"],
    ],
    ornekler: [
      {
        ad: "Beş satır, ikişerli parça",
        giris: "parcaliIsle([1, 2, 3, 4, 5], (x) => x * 2, 2)",
        cikis: "[2, 4, 6, 8, 10]; arada iki kez sıra bırakılır",
      },
      {
        ad: "İlk parçadan sonra iptal",
        giris: "surdur, ilk parçadan sonra false döndürür",
        cikis: "[2, 4]",
      },
    ],
    adimlar: [
      {
        ad: "Donmayı gözle",
        gorev:
          "Başlangıç kodunda setTimeout ile kurulan “düğme” yazısının neden en sonda geldiğini açıkla.",
        ipuclari: [
          "Zamanlayıcıdaki iş, eldeki kod bitmeden çalışamaz.",
          "async yazmak tek başına kodu bölmez.",
        ],
      },
      {
        ad: "Parçala",
        gorev:
          "Her parca kadar satırdan sonra sırayı bırak; tarayıcı bekleyen olayları çalıştırsın.",
        ipuclari: [
          "const siraBirak = () => new Promise((r) => setTimeout(r, 0));",
          "Son parçadan sonra beklemeye gerek yoktur.",
        ],
      },
      {
        ad: "İptali sor",
        gorev:
          "Sıra geri gelince surdur() sonucuna bak; false ise o ana kadarki sonuçları döndür.",
        ipuclari: ["İptal düğmesi yalnız sıra bırakıldığında çalışabilir."],
      },
    ],
    baslangic: kod(`
async function parcaliIsle(liste, is, parca, surdur = () => true) {
  return liste.map(is); // bitene kadar başka hiçbir şey çalışmaz
}

setTimeout(() => console.log("düğme çalıştı"), 0);
parcaliIsle([1, 2, 3, 4, 5], (x) => {
  console.log("satır", x);
  return x * 2;
}, 2).then((s) => console.log("bitti", s));`),
    hatalar: [
      {
        hata: "Sıra bırakmak için await Promise.resolve() yazmak",
        neden:
          "Promise işleri, zamanlayıcılardan ve tıklamalardan önce çalışır. Ekran yine donuk kalır; setTimeout gerekir.",
      },
      {
        hata: "Her satırdan sonra beklemek",
        neden:
          "Tarayıcı art arda kurulan zamanlayıcıların arasına en az birkaç milisaniye koyar. Binlerce satırda iş gereksiz uzar.",
      },
      {
        hata: "İptali yalnız başta sormak",
        neden:
          "Kullanıcı iş sürerken iptal eder. Koşul, her sıra bırakmadan sonra yeniden sorulmalıdır.",
      },
    ],
    sinirlar: [
      "Boş liste",
      "Parça listeden büyük",
      "Hemen iptal: yalnız ilk parça hesaplanır",
    ],
    cozum: kod(`
const siraBirak = () => new Promise((r) => setTimeout(r, 0));

async function parcaliIsle(liste, is, parca, surdur = () => true) {
  const sonuc = [];
  for (let i = 0; i < liste.length; i += parca) {
    if (i > 0) {
      await siraBirak();
      if (!surdur()) break;
    }
    for (const x of liste.slice(i, i + parca)) sonuc.push(is(x));
  }
  return sonuc;
}`),
    alternatif: {
      ad: "Zamanlayıcıyla kendini çağıran adım",
      kod: kod(`
function parcaliIsle(liste, is, parca, surdur = () => true) {
  return new Promise((bitti) => {
    const sonuc = [];
    const adim = (bas) => {
      sonuc.push(...liste.slice(bas, bas + parca).map((x) => is(x)));
      const sonraki = bas + parca;
      if (sonraki >= liste.length) return bitti(sonuc);
      setTimeout(() => (surdur() ? adim(sonraki) : bitti(sonuc)), 0);
    };
    adim(0);
  });
}`),
      fark: "async kullanmadan aynı işi yapar; her adım bir sonrakini zamanlayıcıya bırakır. is içinde oluşan hata zamanlayıcıda kaybolur ve Promise hiç sonuçlanmaz; ilk çözümde ise await eden koda ulaşır.",
    },
    oz: [
      "Zamanlayıcı yerine Promise ile bekleyince neden donmanın sürdüğünü anlatabiliyorum.",
      "Parça boyunu değiştirip kaç kez sıra bırakıldığını saydım.",
      "İş sürerken iptal edilince kalan satırların hesaplanmadığını gördüm.",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Parçalar arasında başka işler çalışır",
        group: "Örnek",
        requirements: ["u"],
        hazirlik: [
          "const iz = [];",
          "const ikile = (x) => { iz.push(x); return x * 2; };",
        ],
        bekle: [
          [
            "Sonuç sırayla gelir",
            "await parcaliIsle([1, 2, 3, 4, 5], ikile, 2)",
            [2, 4, 6, 8, 10],
          ],
          [
            "Zamanlayıcı ilk parçadan sonra çalışır",
            "(iz.length = 0, setTimeout(() => iz.push('düğme'), 0), await parcaliIsle([1, 2, 3], ikile, 2), iz)",
            [1, 2, "düğme", 3],
          ],
        ],
      },
      {
        id: "sinir",
        title: "Boş liste, büyük parça ve iptal",
        group: "Sınır",
        requirements: ["u"],
        hazirlik: ["const ikile = (x) => x * 2;"],
        bekle: [
          ["Boş liste", "await parcaliIsle([], ikile, 3)", []],
          ["Büyük parça", "await parcaliIsle([1, 2], ikile, 50)", [2, 4]],
          [
            "Hemen iptal",
            "await parcaliIsle([1, 2, 3, 4, 5], ikile, 2, () => false)",
            [2, 4],
          ],
        ],
      },
    ],
  },
];
