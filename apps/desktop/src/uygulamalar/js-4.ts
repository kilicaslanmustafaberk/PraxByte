/** JavaScript uygulamalı çalışmaları, dördüncü bölüm (0.9.5): bilet ücreti, kumbara, kütüphane ve yorum duvarı. */
import { kod, type Uygulama } from "./tip.ts";

const YORUM_HTML =
  '<label for="metin">Yorumun</label>\n<input id="metin">\n<button id="ekle">Ekle</button>\n<p id="bilgi" role="status"></p>\n<ul id="yorumlar"></ul>';

export const JS_4: Uygulama[] = [
  {
    id: "javascript.uygulama.muze-bileti",
    ad: "Müze bileti ücreti",
    sure: "10–20 dakika",
    senaryo:
      "Şehir müzesinin gişesinde ücret kuralları bir kâğıtta yazıyor ve her görevli farklı uyguluyor. Kuralları tek bir fonksiyona yazacaksın: çocuk ücretsiz, öğrenci yarım, 65 yaş ve üstü 40 lira, diğerleri 120 lira.",
    hedefler: [
      "switch ile seçenekleri ayırmak",
      "Beklenmeyen değeri default ile karşılamak",
      "Şablon metniyle fiş yazmak",
    ],
    dersler: [
      ["javascript.j03-switch", "switch"],
      ["javascript.j03-if-else", "if ve else"],
      ["javascript.j00-konsol", "Konsol ve console.log"],
    ],
    ornekler: [
      { ad: "Öğrenci", giris: "fis('öğrenci', 2)", cikis: "'2 × 60 = 120 TL'" },
      {
        ad: "Listede olmayan tür",
        giris: "fis('turist', 1)",
        cikis: "'Bilinmeyen bilet türü: turist'",
      },
    ],
    adimlar: [
      {
        ad: "Ücreti seç",
        gorev:
          "ucret fonksiyonunda türe göre ücreti döndür: çocuk 0, öğrenci 60, yaşlı 40, yetişkin 120.",
        ipuclari: [
          "case içinde return yazarsan break gerekmez.",
          "Metinler birebir aynı olmalı: 'öğrenci'.",
        ],
      },
      {
        ad: "Bilinmeyeni karşıla",
        gorev: "Listede olmayan tür için null döndür.",
        ipuclari: ["default bölümü hiçbir case uymayınca çalışır."],
      },
      {
        ad: "Fişi yaz",
        gorev:
          "fis fonksiyonu “2 × 60 = 120 TL” biçiminde metin döndürsün; ücretsiz bilette “Ücretsiz” yazsın.",
        ipuclari: [
          "0 da null da koşulda yanlış sayılır. İkisini === ile ayrı ayrı denetle.",
        ],
      },
    ],
    baslangic: kod(`
function ucret(tur) {
  switch (tur) {
    case 'yetişkin':
      return 120;
  }
}

function fis(tur, adet) {
  return ucret(tur) * adet;
}

console.log(fis('yetişkin', 2));`),
    hatalar: [
      {
        hata: "Çocuk bileti “Bilinmeyen bilet türü” oluyor",
        neden:
          "if (!birim) yazılmış. 0 da yanlış sayılır; birim === null ile sor.",
      },
      {
        hata: "Öğrenci tam ücret ödüyor",
        neden:
          "case'in sonunda return ya da break yok. Çalışma bir sonraki case'e geçer.",
      },
      {
        hata: "Fişte NaN yazıyor",
        neden:
          "Fonksiyon bilinmeyen türde değer döndürmemiş; undefined ile çarpmak NaN verir.",
      },
    ],
    sinirlar: ["Ücretsiz bilet", "Listede olmayan tür"],
    cozum: kod(`
function ucret(tur) {
  switch (tur) {
    case 'çocuk':
      return 0;
    case 'öğrenci':
      return 60;
    case 'yaşlı':
      return 40;
    case 'yetişkin':
      return 120;
    default:
      return null;
  }
}

function fis(tur, adet) {
  const birim = ucret(tur);
  if (birim === null) return \`Bilinmeyen bilet türü: \${tur}\`;
  if (birim === 0) return 'Ücretsiz';
  return \`\${adet} × \${birim} = \${adet * birim} TL\`;
}`),
    alternatif: {
      ad: "Ücretleri nesnede tutmak",
      kod: kod(`
const UCRETLER = { çocuk: 0, öğrenci: 60, yaşlı: 40, yetişkin: 120 };

const ucret = (tur) => (Object.hasOwn(UCRETLER, tur) ? UCRETLER[tur] : null);

function fis(tur, adet) {
  const birim = ucret(tur);
  if (birim === null) return 'Bilinmeyen bilet türü: ' + tur;
  return birim === 0 ? 'Ücretsiz' : adet + ' × ' + birim + ' = ' + adet * birim + ' TL';
}`),
      fark: "Ücretler veri olarak ayrı durur; yeni tür eklemek için koda dokunulmaz. Seçeneklerin her biri farklı bir iş yapıyorsa switch daha açıktır.",
    },
    oz: [
      "default bölümünü yazmasaydım ne dönerdi?",
      "Ücret değişince kaç yeri düzeltmem gerekir?",
      "Neden 0 ile null'ı ayrı tuttum?",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Ücretli biletler",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          ["İki öğrenci", "fis('öğrenci', 2)", "2 × 60 = 120 TL"],
          ["Bir yetişkin", "fis('yetişkin', 1)", "1 × 120 = 120 TL"],
          ["Üç yaşlı", "fis('yaşlı', 3)", "3 × 40 = 120 TL"],
        ],
      },
      {
        id: "sinir",
        title: "Ücretsiz ve bilinmeyen",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Çocuk", "fis('çocuk', 4)", "Ücretsiz"],
          ["Listede yok", "fis('turist', 1)", "Bilinmeyen bilet türü: turist"],
          ["Ücret değeri", "ucret('turist')", null],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.kumbara",
    ad: "Ortak kumbara",
    sure: "20–30 dakika",
    senaryo:
      "Sınıf, gezi parasını ortak bir kumbarada topluyor. Bakiye bir değişkende durduğu için yanlışlıkla değiştirilebiliyor. Bakiyeyi yalnız kendi metotlarıyla değişen bir sınıfa taşıyacaksın.",
    hedefler: [
      "Sınıf ve özel alan yazmak",
      "Geçersiz işlemi hatayla reddetmek",
      "Hareketleri dışarıya kopya olarak vermek",
    ],
    dersler: [
      ["javascript.j10-siniflar", "Sınıflar"],
      ["javascript.j07-hata-yonetimi", "Hata yönetimi"],
      ["javascript.j06-basvuru-ve-kopya", "Başvuru ve kopya"],
    ],
    ornekler: [
      {
        ad: "Yatır ve çek",
        giris: "const k = new Kumbara(); k.yatir(100); k.cek(30); k.bakiye",
        cikis: "70",
      },
      {
        ad: "Yetersiz bakiye",
        giris: "new Kumbara().cek(10)",
        cikis: "Error: Bakiye yetersiz",
      },
    ],
    adimlar: [
      {
        ad: "Alanı gizle",
        gorev:
          "Bakiyeyi #bakiye özel alanında tut ve yalnız okunabilen bakiye özelliğini yaz.",
        ipuclari: [
          "get bakiye() { … } dışarıdan k.bakiye diye okunur.",
          "set yazmazsan dışarıdan değiştirilemez.",
        ],
      },
      {
        ad: "İşlemleri denetle",
        gorev:
          "Sıfır, eksi ya da sayı olmayan tutarda “Tutar geçersiz”, bakiyeden fazla çekmede “Bakiye yetersiz” hatası fırlat.",
        ipuclari: [
          "Number.isFinite sayı olmayanı ve NaN'ı eler.",
          "Denetimi bakiyeyi değiştirmeden önce yap.",
        ],
      },
      {
        ad: "Hareketleri ver",
        gorev:
          "Her işlemi listeye ekle: yatırma artı, çekme eksi. hareketler() listenin kopyasını döndürsün.",
        ipuclari: ["[...dizi] yeni bir dizi oluşturur."],
      },
    ],
    baslangic: kod(`
class Kumbara {
  bakiye = 0;

  yatir(tutar) {
    this.bakiye += tutar;
  }

  cek(tutar) {
    this.bakiye -= tutar;
  }

  hareketler() {
    return [];
  }
}

const k = new Kumbara();
k.yatir(100);
k.cek(30);
console.log(k.bakiye);`),
    hatalar: [
      {
        hata: "Hata verildiği hâlde bakiye değişiyor",
        neden:
          "Bakiye denetimden önce güncellenmiş. Önce denetle, sonra değiştir.",
      },
      {
        hata: "Dışarıdaki kod hareketleri silebiliyor",
        neden:
          "Metot asıl diziyi döndürüyor. Başvuru paylaşılır; kopya döndür.",
      },
      {
        hata: "this.#bakiye yazım hatası veriyor",
        neden: "Özel alan sınıfın içinde önceden bildirilmelidir: #bakiye = 0;",
      },
    ],
    sinirlar: ["Bakiyenin tamamını çekmek", "Sıfır, eksi ve metin tutar"],
    cozum: kod(`
class Kumbara {
  #bakiye = 0;
  #hareketler = [];

  get bakiye() {
    return this.#bakiye;
  }

  #denetle(tutar) {
    if (!Number.isFinite(tutar) || tutar <= 0) throw new Error('Tutar geçersiz');
  }

  yatir(tutar) {
    this.#denetle(tutar);
    this.#bakiye += tutar;
    this.#hareketler.push(tutar);
  }

  cek(tutar) {
    this.#denetle(tutar);
    if (tutar > this.#bakiye) throw new Error('Bakiye yetersiz');
    this.#bakiye -= tutar;
    this.#hareketler.push(-tutar);
  }

  hareketler() {
    return [...this.#hareketler];
  }
}`),
    alternatif: {
      ad: "Bakiyeyi hareketlerden hesaplamak",
      kod: kod(`
class Kumbara {
  #hareketler = [];

  get bakiye() {
    return this.#hareketler.reduce((t, h) => t + h, 0);
  }

  #ekle(tutar, isaret) {
    if (!Number.isFinite(tutar) || tutar <= 0) throw new Error('Tutar geçersiz');
    if (isaret * tutar + this.bakiye < 0) throw new Error('Bakiye yetersiz');
    this.#hareketler.push(isaret * tutar);
  }

  yatir(tutar) {
    this.#ekle(tutar, 1);
  }

  cek(tutar) {
    this.#ekle(tutar, -1);
  }

  hareketler() {
    return [...this.#hareketler];
  }
}`),
      fark: "Tek kaynak hareket listesidir; bakiye ile liste hiçbir zaman ayrışmaz. Çok sayıda harekette her okumada yeniden toplamak yavaşlar.",
    },
    oz: [
      "k.bakiye = 1000 yazınca ne oluyor, neden?",
      "Hatayı fırlatmak yerine false döndürseydim çağıran neyi unutabilirdi?",
      "Hangi alanlar dışarıya açık kalmalı?",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Yatırma ve çekme",
        group: "Örnek",
        requirements: ["u"],
        hazirlik: [
          "const kb = new Kumbara(); kb.yatir(100); kb.cek(30); kb.cek(70);",
        ],
        bekle: [
          ["Bakiye biter", "kb.bakiye", 0],
          ["Hareketler", "kb.hareketler()", [100, -30, -70]],
        ],
      },
      {
        id: "gecersiz",
        title: "Geçersiz işlemler",
        group: "Sınır",
        requirements: ["u"],
        hazirlik: [
          "const kb = new Kumbara(); kb.yatir(50);",
          "const ileti = (f) => { try { f(); return 'hata yok'; } catch (e) { return e.message; } };",
          "const l = [ileti(() => kb.cek(51)), ileti(() => kb.yatir(0)), ileti(() => kb.yatir(-5)), ileti(() => kb.cek('10'))];",
        ],
        bekle: [
          [
            "İletiler",
            "l",
            [
              "Bakiye yetersiz",
              "Tutar geçersiz",
              "Tutar geçersiz",
              "Tutar geçersiz",
            ],
          ],
          ["Bakiye değişmedi", "kb.bakiye", 50],
          ["Hareket eklenmedi", "kb.hareketler()", [50]],
        ],
      },
      {
        id: "koruma",
        title: "Dışarıdan değiştirme",
        group: "Koruma",
        requirements: ["u"],
        hazirlik: [
          "const kb = new Kumbara(); kb.yatir(50);",
          "try { kb.bakiye = 999; } catch {}",
          "kb.hareketler().push(1000);",
        ],
        bekle: [
          ["Bakiye korunur", "kb.bakiye", 50],
          ["Liste korunur", "kb.hareketler()", [50]],
        ],
      },
    ],
  },
  {
    id: "javascript.uygulama.kutuphane-turleri",
    ad: "Kütüphanede farklı ödünç süreleri",
    sure: "25–35 dakika",
    senaryo:
      "Okul kütüphanesinde kitap 14 gün, dergi 3 gün verilir; sözlük ise dışarı çıkmaz. Her yeni tür için büyüyen if zincirini sınıflara ayıracaksın.",
    hedefler: [
      "Ortak davranışı üst sınıfa koymak",
      "Farklı davranışı alt sınıfta yeniden yazmak",
      "Türü sormadan aynı metodu çağırmak",
    ],
    dersler: [
      ["javascript.j10-kalitim", "Kalıtım ve prototip"],
      ["javascript.j10-siniflar", "Sınıflar"],
      ["javascript.j05-map-filter-reduce", "map, filter ve reduce"],
    ],
    ornekler: [
      {
        ad: "Kitap",
        giris: "new Kitap('Deniz Feneri').bilgi()",
        cikis: "'Deniz Feneri: 14 gün'",
      },
      {
        ad: "Sözlük",
        giris: "new Sozluk('Türkçe Sözlük').bilgi()",
        cikis: "'Türkçe Sözlük: yalnız kütüphanede'",
      },
    ],
    adimlar: [
      {
        ad: "Üst sınıfı kur",
        gorev:
          "Yayin sınıfı adı saklasın; sure() 14, bilgi() ise “ad: 14 gün” döndürsün.",
        ipuclari: ["bilgi() içinde süreyi this.sure() ile al."],
      },
      {
        ad: "Türleri türet",
        gorev:
          "Kitap, Dergi ve Sozluk sınıflarını Yayin'den türet. Dergide süre 3, sözlükte 0 olsun.",
        ipuclari: [
          "class Dergi extends Yayin { … }",
          "Değişmeyen metodu yeniden yazma; üst sınıftan gelir.",
        ],
      },
      {
        ad: "Gecikme ücreti",
        gorev:
          "gecikme(gun), süreyi aşan her gün için 2 lira döndürsün; süre aşılmadıysa 0.",
        ipuclari: ["Math.max(0, …) eksi sonucu sıfıra çeker."],
      },
    ],
    baslangic: kod(`
class Yayin {
  constructor(ad) {
    this.ad = ad;
  }

  bilgi() {
    return this.ad;
  }
}

class Kitap extends Yayin {}

console.log(new Kitap('Deniz Feneri').bilgi());`),
    hatalar: [
      {
        hata: "Must call super constructor iletisi",
        neden:
          "Alt sınıfta constructor yazılmış ama super(ad) çağrılmamış. Ek alan yoksa constructor'ı hiç yazma.",
      },
      {
        hata: "Dergi de 14 gün gösteriyor",
        neden:
          "bilgi() içinde 14 sabit yazılmış. this.sure() alt sınıfın yazdığı metodu çağırır.",
      },
      {
        hata: "Gecikme eksi çıkıyor",
        neden:
          "Erken getirilen yayında fark eksidir; sıfırın altına inmesini önle.",
      },
    ],
    sinirlar: ["Tam son gün getirmek", "Dışarı verilmeyen yayın"],
    cozum: kod(`
class Yayin {
  constructor(ad) {
    this.ad = ad;
  }

  sure() {
    return 14;
  }

  bilgi() {
    return \`\${this.ad}: \${this.sure()} gün\`;
  }

  gecikme(gun) {
    return Math.max(0, gun - this.sure()) * 2;
  }
}

class Kitap extends Yayin {}

class Dergi extends Yayin {
  sure() {
    return 3;
  }
}

class Sozluk extends Yayin {
  sure() {
    return 0;
  }

  bilgi() {
    return \`\${this.ad}: yalnız kütüphanede\`;
  }
}`),
    alternatif: {
      ad: "Süreyi alan olarak vermek",
      kod: kod(`
class Yayin {
  gun = 14;

  constructor(ad) {
    this.ad = ad;
  }

  sure() {
    return this.gun;
  }

  bilgi() {
    return this.gun ? this.ad + ': ' + this.gun + ' gün' : this.ad + ': yalnız kütüphanede';
  }

  gecikme(gun) {
    return Math.max(0, gun - this.gun) * 2;
  }
}

class Kitap extends Yayin {}
class Dergi extends Yayin {
  gun = 3;
}
class Sozluk extends Yayin {
  gun = 0;
}`),
      fark: "Türler yalnız bir sayıyla ayrılıyorsa alan yeterlidir ve kod kısalır. Davranış da değişecekse metodu yeniden yazmak daha uygundur.",
    },
    oz: [
      "Yeni bir tür (DVD, 7 gün) eklemek için hangi satırlara dokunurum?",
      "bilgi() hangi sure() metodunu çağıracağını nasıl biliyor?",
      "Kalıtım yerine türü bir alanda tutsaydım kod nerede büyürdü?",
    ],
    sinamalar: [
      {
        id: "ornek",
        title: "Üç tür",
        group: "Örnek",
        requirements: ["u"],
        bekle: [
          [
            "Bilgiler",
            "[new Kitap('Deniz Feneri'), new Dergi('Bilim'), new Sozluk('Türkçe Sözlük')].map((y) => y.bilgi())",
            [
              "Deniz Feneri: 14 gün",
              "Bilim: 3 gün",
              "Türkçe Sözlük: yalnız kütüphanede",
            ],
          ],
          ["Kitap bir Yayin", "new Kitap('a') instanceof Yayin", true],
        ],
      },
      {
        id: "gecikme",
        title: "Gecikme ücreti",
        group: "Sınır",
        requirements: ["u"],
        bekle: [
          ["Son gün", "new Kitap('a').gecikme(14)", 0],
          ["Erken", "new Dergi('a').gecikme(1)", 0],
          ["İki gün geç", "new Dergi('a').gecikme(5)", 4],
        ],
      },
      {
        id: "yeni-tur",
        title: "Sonradan eklenen tür",
        group: "Genişletme",
        requirements: ["u"],
        hazirlik: ["class Uzun extends Kitap {}"],
        bekle: [["Üst sınıftan gelir", "new Uzun('b').bilgi()", "b: 14 gün"]],
      },
    ],
  },
  {
    id: "javascript.uygulama.yorum-duvari",
    ad: "Güvenli yorum duvarı",
    sure: "20–30 dakika",
    senaryo:
      "Mahalle sitesinin yorum bölümünde birisi yorumuna HTML yazdı ve sayfanın görünümü bozuldu. Kullanıcı metnini kod olarak değil, yazı olarak gösteren bir yorum duvarı kuracaksın.",
    hedefler: [
      "Kullanıcı metnini textContent ile göstermek",
      "Boş ve çok uzun yorumu reddetmek",
      "Kullanıcıya nedenini söylemek",
    ],
    dersler: [
      ["javascript.j11-guvenli-kod", "Güvenli kod"],
      ["javascript.j08-dom", "DOM"],
      ["javascript.j08-olaylar", "Olaylar"],
    ],
    ornekler: [
      {
        ad: "HTML içeren yorum",
        giris: "<b>Merhaba</b>",
        cikis: "Listede yazıldığı gibi görünür: <b>Merhaba</b>",
      },
      {
        ad: "Boş yorum",
        giris: "yalnız boşluk",
        cikis: "Bilgi satırı: Yorum boş olamaz.",
      },
    ],
    adimlar: [
      {
        ad: "Yazı olarak göster",
        gorev:
          "Her yorum için bir li oluştur ve metni textContent ile koy. innerHTML kullanma.",
        ipuclari: ["document.createElement('li') sonra append."],
      },
      {
        ad: "Girdiyi denetle",
        gorev:
          "Baştaki ve sondaki boşlukları at. Boşsa “Yorum boş olamaz.”, 100 karakterden uzunsa “En çok 100 karakter yazabilirsin.” yaz.",
        ipuclari: ["trim() boşlukları atar.", "Hatalı durumda return ile çık."],
      },
      {
        ad: "Sonucu bildir",
        gorev:
          "Yorum eklenince kutuyu boşalt ve bilgi satırına “Yorum eklendi.” yaz.",
        ipuclari: ["Kutunun içeriği value özelliğindedir."],
      },
    ],
    baslangic: kod(`
const metin = document.querySelector('#metin');
const bilgi = document.querySelector('#bilgi');
const yorumlar = document.querySelector('#yorumlar');

document.querySelector('#ekle').addEventListener('click', () => {
  yorumlar.innerHTML += '<li>' + metin.value + '</li>';
});`),
    hatalar: [
      {
        hata: "Yorum kalın yazıyla görünüyor",
        neden:
          "innerHTML metni HTML olarak okur. Aynı yoldan sayfaya zararlı kod da girebilir.",
      },
      {
        hata: "Boş satırlar ekleniyor",
        neden: "Yalnız boşluk içeren metin boş değildir. Önce trim() uygula.",
      },
      {
        hata: "Kutu boşalmıyor",
        neden: "Girdinin değeri textContent değil value özelliğindedir.",
      },
    ],
    sinirlar: ["Yalnız boşluk", "Tam 100 ve 101 karakter", "HTML içeren metin"],
    cozum: kod(`
const metin = document.querySelector('#metin');
const bilgi = document.querySelector('#bilgi');
const yorumlar = document.querySelector('#yorumlar');

function sorun(yorum) {
  if (yorum === '') return 'Yorum boş olamaz.';
  if (yorum.length > 100) return 'En çok 100 karakter yazabilirsin.';
  return null;
}

document.querySelector('#ekle').addEventListener('click', () => {
  const yorum = metin.value.trim();
  const neden = sorun(yorum);
  if (neden !== null) {
    bilgi.textContent = neden;
    return;
  }
  const satir = document.createElement('li');
  satir.textContent = yorum;
  yorumlar.append(satir);
  metin.value = '';
  bilgi.textContent = 'Yorum eklendi.';
});`),
    alternatif: {
      ad: "Yorumları dizide tutmak",
      kod: kod(`
const sec = (s) => document.querySelector(s);
const liste = [];

function ciz(ileti) {
  sec('#bilgi').textContent = ileti;
  sec('#yorumlar').replaceChildren(
    ...liste.map((y) => {
      const satir = document.createElement('li');
      satir.textContent = y;
      return satir;
    }),
  );
}

sec('#ekle').addEventListener('click', () => {
  const yorum = sec('#metin').value.trim();
  if (!yorum) return ciz('Yorum boş olamaz.');
  if (yorum.length > 100) return ciz('En çok 100 karakter yazabilirsin.');
  liste.push(yorum);
  sec('#metin').value = '';
  ciz('Yorum eklendi.');
});`),
      fark: "Veri ile görünüm ayrılır; silme ya da sıralama eklemek kolaylaşır. Uzun listede her seferinde bütün satırları yeniden çizer.",
    },
    oz: [
      "Yorumu yazan kişi <img> etiketi yazsaydı eski kodda ne olurdu?",
      "Tarayıcıdaki denetim, sunucudaki denetimin yerini tutar mı?",
      "Hata iletisi kullanıcıya ne yapacağını söylüyor mu?",
    ],
    sinamalar: [
      {
        id: "guvenli",
        title: "HTML yazı olarak görünür",
        group: "Güvenlik",
        html: YORUM_HTML,
        requirements: ["u"],
        hazirlik: [
          "const gonder = (m) => { document.querySelector('#metin').value = m; document.querySelector('#ekle').click(); };",
          "gonder('  <b>Merhaba</b> '); gonder('İkinci');",
        ],
        bekle: [
          [
            "Yazılar",
            "[...document.querySelectorAll('#yorumlar li')].map((l) => l.textContent)",
            ["<b>Merhaba</b>", "İkinci"],
          ],
          [
            "Kalın öğe oluşmadı",
            "document.querySelectorAll('#yorumlar b').length",
            0,
          ],
          [
            "Bilgi",
            "document.querySelector('#bilgi').textContent",
            "Yorum eklendi.",
          ],
          ["Kutu boşaldı", "document.querySelector('#metin').value", ""],
        ],
      },
      {
        id: "sinir",
        title: "Boş ve uzun yorum",
        group: "Sınır",
        html: YORUM_HTML,
        requirements: ["u"],
        hazirlik: [
          "const gonder = (m) => { document.querySelector('#metin').value = m; document.querySelector('#ekle').click(); return [document.querySelector('#bilgi').textContent, document.querySelectorAll('#yorumlar li').length]; };",
          "const bos = gonder('   '); const uzun = gonder('a'.repeat(101)); const tam = gonder('a'.repeat(100));",
        ],
        bekle: [
          ["Yalnız boşluk", "bos", ["Yorum boş olamaz.", 0]],
          ["101 karakter", "uzun", ["En çok 100 karakter yazabilirsin.", 0]],
          ["100 karakter", "tam", ["Yorum eklendi.", 1]],
        ],
      },
    ],
  },
];
