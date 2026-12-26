/** J10 Yapı: modüller, sınıflar, kalıtım ve prototip. */
import { EK } from "./j10-ek.ts";
import { bolum, ders, dersler, int, js, pick, rehber, tablo } from "./ortak.ts";

export const LESSONS = dersler(
  ders("j10-moduller", {
    neden:
      "Bin satırlık tek dosyada aradığını bulmak zordur ve adlar çakışır. Modül, kodu konusuna göre dosyalara böler ve dışarıya neyi açacağını sana bırakır.",
    nerede: "Birden çok dosyası olan her projede; kütüphane kullanırken.",
    hedefler: [
      "export ve import yazar.",
      "Adlı ve varsayılan dışa aktarmayı ayırır.",
    ],
    on: ["j04-kapsam", "j06-parcalama"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Dışa aktarmak ve almak",
        [
          "export yazılan ad başka dosyadan alınabilir. Yazılmayan ad dosyanın içinde kalır. import aldığın adları süslü ayraç içinde, dosya yolunu tırnak içinde ister.",
          "Bu laboratuvarda tek editörde birkaç dosya yazabilirsin: // === ad.js === satırı yeni dosya başlatır. Program ana.js dosyasından başlar.",
        ],
        `
        // === vergi.js ===
        const oran = 0.2;
        export function kdvli(fiyat) {
          return fiyat + fiyat * oran;
        }

        // === ana.js ===
        import { kdvli } from './vergi.js';
        console.log(kdvli(100));
        console.log(typeof oran);
        `,
        `
        120
        undefined
        `,
      ),
      bolum(
        "Varsayılan dışa aktarma",
        "Dosyanın tek ana parçası varsa export default kullanılabilir. Alırken süslü ayraç yazılmaz ve adı sen seçersin.",
        `
        // === selam.js ===
        export default function (ad) {
          return 'Merhaba ' + ad;
        }
        export const dil = 'tr';

        // === ana.js ===
        import selamla, { dil } from './selam.js';
        console.log(selamla('Ada'), dil);
        `,
        "Merhaba Ada tr",
      ),
    ],
    ayrinti: [
      bolum(
        "Yeni ad ve toplu alma",
        "as çakışan adı değiştirir. * as bütün dışa aktarmaları tek nesnede toplar.",
        `
        // === mat.js ===
        export const topla = (a, b) => a + b;
        export const cikar = (a, b) => a - b;

        // === ana.js ===
        import { topla as ekle } from './mat.js';
        import * as mat from './mat.js';
        console.log(ekle(2, 3), mat.cikar(9, 4));
        `,
        "5 5",
      ),
      bolum(
        "Modül bir kez çalışır",
        "Dosya kaç yerden alınırsa alınsın kodu bir kez çalışır ve değişkenleri paylaşılır. Alınan ad salt okunurdur; değiştirmek için modülün verdiği fonksiyonu çağırırsın.",
        `
        // === sayac.js ===
        console.log('sayac.js yüklendi');
        export let n = 0;
        export const artir = () => {
          n++;
        };

        // === ana.js ===
        import { n, artir } from './sayac.js';
        import * as ayni from './sayac.js';
        artir();
        console.log(n, ayni.n);
        `,
        `
        sayac.js yüklendi
        1 1
        `,
      ),
      bolum(
        "Tarayıcıda modül",
        'HTML\'de <script type="module" src="ana.js"> yazılır. Dosyalar bir sunucu üzerinden açılmalıdır; dosyaya çift tıklayınca açılan file:// adresinde tarayıcı import\'u engeller.',
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta #include dosyanın metnini kopyalar ve başlık dosyası ile kaynak ayrılır. import metin kopyalamaz; hazır dışa aktarmalara bağlanır. C++20 modülleri de benzer bir fikre dayanır.",
      ),
    ],
    terimler: [
      [
        "modül",
        "module",
        "Kendi kapsamı olan, dışarıya seçilen adları açan dosya.",
      ],
      ["dışa aktarma", "export", "Bir adı başka dosyalara açmak."],
      ["içe alma", "import", "Başka dosyanın açtığı adı kullanmak."],
    ],
    hatalar: [
      [
        "Adlı dışa aktarmayı süslü ayraçsız almak",
        "import x from … varsayılan dışa aktarmayı arar; SyntaxError oluşur.",
        "import { x } from … yaz.",
      ],
      [
        "Yolda ./ yazmamak: from 'vergi.js'",
        "Başında ./ olmayan ad paket adı sayılır; tarayıcı bulamaz.",
        "'./vergi.js' yaz.",
      ],
      [
        "Modül olmayan dosyada import kullanmak",
        "“Cannot use import statement outside a module” hatası oluşur.",
        "Dosyayı modül olarak yükle.",
      ],
    ],
    gercek: [
      "Bir alışveriş sitesinde sepet.js, odeme.js ve bicim.js ayrı dosyalardır; ana dosya onları birleştirir.",
      "Kütüphaneden yalnız gereken fonksiyon alınınca sayfa daha az kod indirir.",
    ],
    kavram: [
      {
        s: "export yazılmayan bir sabite başka dosyadan ulaşılabilir mi?",
        d: "Hayır",
        y: {
          "Evet, adını yazmak yeter": "Her modülün kapsamı ayrıdır.",
          "Yalnız const ise evet": "Tanım türü fark etmez; export gerekir.",
        },
        n: "Modül yalnız export edilenleri dışarı açar.",
        i: "Dosyanın kapsamını düşün.",
      },
      {
        s: "export default ile verilen değer nasıl alınır?",
        d: "import ad from './dosya.js'",
        y: {
          "import { ad } from './dosya.js'": "Bu adlı dışa aktarmayı alır.",
          "import './dosya.js' as ad": "Böyle bir yazım yoktur.",
        },
        n: "Varsayılan değer süslü ayraçsız alınır.",
        i: "Süslü ayraç adlı olanlar içindir.",
      },
      {
        s: "Aynı modül üç dosyadan alınırsa kodu kaç kez çalışır?",
        d: "1",
        y: {
          "3": "Sonuç saklanır ve paylaşılır.",
          "0": "En az bir kez çalışması gerekir.",
        },
        n: "Modül ilk alındığında çalışır.",
        i: "Değişkenleri paylaşıldığına göre …",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          // === sekil.js ===
          console.log('şekil');
          export const kare = (k) => k * k;

          // === ana.js ===
          import { kare } from './sekil.js';
          console.log('ana');
          console.log(kare(${n}));
          `,
          c: `
          şekil
          ana
          ${n * n}
          `,
          n: "Alınan modül, alan dosyadan önce çalışır.",
          i: "ana.js başlamadan önce ne hazır olmalı?",
          t: [[`ana\nşekil\n${n * n}`, "import edilen dosya önce çalışır."]],
        };
      },
      {
        k: `
        // === depo.js ===
        export const l = [];

        // === ekle.js ===
        import { l } from './depo.js';
        l.push('x');

        // === ana.js ===
        import './ekle.js';
        import { l } from './depo.js';
        console.log(l.length);
        `,
        c: "1",
        n: "İki dosya aynı diziyi paylaşır.",
        i: "depo.js kaç kez çalışır?",
        t: [["0", "Modül bir kez çalışır; dizi paylaşılır."]],
      },
      (r) => {
        const a = int(r, 1, 5);
        return {
          k: `
          // === ayar.js ===
          export default ${a};
          export const kat = 10;

          // === ana.js ===
          import taban, { kat as carpan } from './ayar.js';
          console.log(taban * carpan);
          `,
          c: String(a * 10),
          n: "Varsayılan değer taban, kat ise carpan adıyla alınır.",
          i: "as neyi değiştirir?",
        };
      },
    ],
    bosluk: [
      {
        s: "Fonksiyonu başka dosyaya aç.",
        k: `
        // === mat.js ===
        ___ const iki = (n) => n * 2;

        // === ana.js ===
        import { iki } from './mat.js';
        console.log(iki(6));
        `,
        a: [["export"]],
        c: "12",
        n: "export yazılan ad dışarıdan alınabilir.",
        i: "“Dışa ver”.",
        t: [[0, ["public"], "Bu, başka dillerin sözcüğüdür."]],
      },
      {
        s: "Adlı dışa aktarmayı al.",
        k: `
        // === renk.js ===
        export const ana = 'mavi';

        // === ana.js ===
        import ___ ana ___ from './renk.js';
        console.log(ana);
        `,
        a: [["{"], ["}"]],
        c: "mavi",
        n: "Adlı dışa aktarmalar süslü ayraçla alınır.",
        i: "Nesne parçalamaya benzer.",
      },
      {
        s: "Dosya yolunu doğru yaz.",
        k: `
        // === veri.js ===
        export const x = 3;

        // === ana.js ===
        import { x } from ___;
        console.log(x);
        `,
        a: [["'./veri.js'"]],
        c: "3",
        n: "Aynı klasördeki dosya ./ ile başlar ve uzantısı yazılır.",
        i: "Aynı klasör: ./",
        t: [
          [0, ["'veri.js'"], "./ olmadan paket adı sayılır."],
          [0, ["'./veri'"], "Tarayıcı uzantıyı kendisi eklemez."],
        ],
      },
    ],
    kaynaklar: [
      rehber("Modules", "JavaScript modules"),
      js("Statements/import", "import"),
    ],
  }),

  ders("j10-siniflar", {
    neden:
      "Aynı özellikleri ve metotları taşıyan yüz ürün için yüz nesne yazmak yerine, kalıbı bir kez tanımlarsın.",
    nerede:
      "Oyun karakterleri, banka hesapları, arayüz bileşenleri, veri modelleri.",
    hedefler: [
      "class, constructor ve metot yazar.",
      "Gizli alan (#) ve get kullanır.",
    ],
    on: ["j06-nesneler", "j04-closure"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Kalıp ve örnek",
        "class kalıbı tanımlar, new ondan bir nesne üretir. constructor nesne oluşurken bir kez çalışır ve this ile özellikleri kurar. Her örneğin özellikleri ayrıdır.",
        `
        class Urun {
          constructor(ad, fiyat) {
            this.ad = ad;
            this.fiyat = fiyat;
          }
          indir(oran) {
            this.fiyat -= this.fiyat * oran;
          }
        }
        const defter = new Urun('Defter', 40);
        const canta = new Urun('Çanta', 400);
        defter.indir(0.5);
        console.log(defter.fiyat, canta.fiyat);
        `,
        "20 400",
      ),
      bolum(
        "Gizli alan",
        "# ile başlayan alana yalnız sınıfın içinden ulaşılır. Böylece bakiye, kuralı denetleyen metotların dışında değiştirilemez. Gizli alan sınıfın başında bildirilir.",
        `
        class Hesap {
          #bakiye = 0;
          yatir(t) {
            if (t <= 0) throw new Error('Tutar pozitif olmalı');
            this.#bakiye += t;
          }
          get bakiye() {
            return this.#bakiye;
          }
        }
        const h = new Hesap();
        h.yatir(50);
        console.log(h.bakiye);
        try {
          h.yatir(-5);
        } catch (e) {
          console.log(e.message);
        }
        `,
        `
        50
        Tutar pozitif olmalı
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "get ve set",
        "get ile yazılan metot parantezsiz okunur; hesaplanan değerler için uygundur. set atama yapıldığında çalışır.",
        `
        class Dikdortgen {
          constructor(en, boy) {
            this.en = en;
            this.boy = boy;
          }
          get alan() {
            return this.en * this.boy;
          }
        }
        const d = new Dikdortgen(3, 4);
        d.en = 5;
        console.log(d.alan);
        `,
        "20",
      ),
      bolum(
        "static",
        "static üye örneğe değil sınıfın kendisine aittir ve sınıf adıyla çağrılır.",
        `
        class Sicaklik {
          static fahrenheit(c) {
            return c * 1.8 + 32;
          }
        }
        console.log(Sicaklik.fahrenheit(20));
        `,
        "68",
      ),
      bolum(
        "Metodu callback olarak vermek",
        "Metodu nesneden ayırınca this kaybolur. Çözüm, çağrıyı ok fonksiyonunun içinde yapmaktır.",
        `
        class Zil {
          ad = 'kapı';
          cal() {
            console.log(this?.ad);
          }
        }
        const z = new Zil();
        const f = z.cal;
        f();
        setTimeout(() => z.cal(), 0);
        `,
        `
        undefined
        kapı
        `,
      ),
      bolum(
        "C++ ile farkı",
        "Sınıfın iki dildeki karşılıkları tabloda.",
        undefined,
        undefined,
        tablo(
          ["Konu", "C++", "JavaScript"],
          ["Kurucu", "Sınıfın adıyla", "constructor"],
          ["Gizlilik", "private:", "#alan"],
          [
            "Nesne",
            "Urun d(…); yığında durabilir",
            "new Urun(…) her zaman başvuru verir",
          ],
          [
            "Yok edilme",
            "Yıkıcı çalışır",
            "Yıkıcı yoktur; çöp toplayıcı temizler",
          ],
        ),
      ),
    ],
    terimler: [
      ["sınıf", "class", "Aynı yapıdaki nesnelerin kalıbı."],
      ["örnek", "instance", "Sınıftan new ile üretilen nesne."],
      ["kurucu", "constructor", "Nesne oluşurken çalışan metot."],
      [
        "gizli alan",
        "private field",
        "# ile yazılan, yalnız sınıf içinden erişilen alan.",
      ],
    ],
    hatalar: [
      [
        "new yazmamak: Urun('Defter')",
        "“Class constructor … cannot be invoked without 'new'” hatası oluşur.",
        "new Urun('Defter') yaz.",
      ],
      [
        "Metotta this yazmamak: fiyat -= 5",
        "fiyat adında bir değişken aranır; ReferenceError oluşur.",
        "this.fiyat yaz.",
      ],
      [
        "Metotların arasına virgül koymak",
        "Sınıf gövdesi nesne yazımı değildir; yazım hatası oluşur.",
        "Virgülleri sil.",
      ],
    ],
    gercek: [
      "Oyunda her düşman, Dusman sınıfından üretilen ve kendi canını taşıyan bir nesnedir.",
      "Date, Map ve Error da sınıf gibi kullanılır: new Date().",
    ],
    kavram: [
      {
        s: "constructor ne zaman çalışır?",
        d: "new ile nesne oluşturulurken",
        y: {
          "Her metot çağrısında": "Yalnız oluşturma sırasında bir kez çalışır.",
          "Sınıf tanımlanınca": "Tanım nesne üretmez.",
        },
        n: "new, boş nesneyi kurup constructor'ı çağırır.",
        i: "“Kurucu”.",
      },
      {
        s: "Sınıfın dışında h.#bakiye yazılırsa ne olur?",
        d: "Program yazım hatasıyla hiç başlamaz",
        y: {
          "undefined gelir": "Bu, olmayan sıradan özellikte olur.",
          "Bakiye okunur": "# alanı dışarıya kapalıdır.",
        },
        n: "Gizli alana dışarıdan erişim dilin yazım kuralına aykırıdır.",
        i: "# neyi garanti eder?",
      },
      {
        s: "get alan() tanımlıysa alan nasıl okunur?",
        d: "d.alan",
        y: {
          "d.alan()": "get parantezsiz okunur; sayı fonksiyon gibi çağrılamaz.",
          "d.get('alan')": "Böyle bir metot yok.",
        },
        n: "get, metodu özellik gibi gösterir.",
        i: "Parantez var mı?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          class Sayac {
            constructor(bas) {
              this.n = bas;
            }
            artir() {
              this.n++;
              return this;
            }
          }
          const a = new Sayac(${n});
          const b = new Sayac(0);
          a.artir().artir();
          console.log(a.n, b.n);
          `,
          c: `${n + 2} 0`,
          n: "Her örneğin n'si ayrıdır. artir nesnenin kendisini döndürdüğü için art arda çağrılabilir.",
          i: "b hiç artırıldı mı?",
          t: [[`${n + 2} 2`, "Örnekler özellikleri paylaşmaz."]],
        };
      },
      (r) => {
        const a = int(r, 2, 6);
        return {
          k: `
          class Kare {
            constructor(k) {
              this.k = k;
            }
            get alan() {
              return this.k ** 2;
            }
          }
          const s = new Kare(${a});
          s.k = ${a + 1};
          console.log(s.alan);
          `,
          c: String((a + 1) ** 2),
          n: "get her okumada yeniden hesaplar.",
          i: "alan ne zaman hesaplanıyor?",
          t: [[String(a * a), "alan okunduğunda kenar değişmişti."]],
        };
      },
      {
        k: `
        class Kisi {
          static sayi = 0;
          constructor() {
            Kisi.sayi++;
          }
        }
        const x = new Kisi();
        new Kisi();
        console.log(Kisi.sayi, x.sayi);
        `,
        c: "2 undefined",
        n: "static üye sınıfa aittir; örnekte görünmez.",
        i: "sayi kimin özelliği?",
        t: [["2 2", "Örnek üzerinden static üyeye ulaşılamaz."]],
      },
    ],
    bosluk: [
      {
        s: "Kurucuyu tamamla.",
        k: `
        class Kedi {
          ___(ad) {
            ___.ad = ad;
          }
        }
        console.log(new Kedi('Pamuk').ad);
        `,
        a: [["constructor"], ["this"]],
        c: "Pamuk",
        n: "constructor yeni nesneyi this ile kurar.",
        i: "“Kurucu” ve “bu”.",
        t: [[0, ["Kedi"], "Sınıf adıyla kurucu yazmak C++ kuralıdır."]],
      },
      {
        s: "Alanı dışarıya kapat.",
        k: `
        class Kasa {
          ___sifre = '1234';
          dene(s) {
            return s === this.___sifre;
          }
        }
        const k = new Kasa();
        console.log(k.dene('1234'), k.sifre);
        `,
        a: [["#"], ["#"]],
        c: "true undefined",
        n: "# ile başlayan alan yalnız sınıf içinden okunur.",
        i: "Tek karakterlik işaret.",
      },
      {
        s: "Sınıftan nesne üret.",
        k: `
        class Top {
          renk = 'kırmızı';
        }
        const t = ___ Top();
        console.log(t.renk);
        `,
        a: [["new"]],
        c: "kırmızı",
        n: "new sınıftan bir örnek üretir.",
        i: "“Yeni”.",
      },
    ],
    kaynaklar: [
      js("Classes", "Classes"),
      js("Classes/Private_elements", "Private elements"),
    ],
  }),

  ders("j10-kalitim", {
    neden:
      "Kedi de köpek de hayvandır; ortak özellikleri iki kez yazmak yerine bir üst sınıfa koyarsın. JavaScript bunu prototip zinciriyle yapar; “bu metot nereden geldi?” sorusunun yanıtı oradadır.",
    nerede:
      "Özel hata türleri, arayüz bileşenleri, hazır dizilerin ve metinlerin metotları.",
    hedefler: [
      "extends ve super kullanır.",
      "Prototip zincirinde aramanın nasıl yapıldığını açıklar.",
    ],
    on: ["j10-siniflar"],
    sure: 35,
    zorluk: 4,
    giris: [
      bolum(
        "Üst sınıftan türetmek",
        "extends üst sınıfın metotlarını alt sınıfa taşır. Alt sınıfın constructor'ı varsa this'ten önce super(...) çağrılmalıdır. Aynı adlı metot üsttekinin yerine geçer; üsttekine super.ad() ile ulaşırsın.",
        `
        class Hayvan {
          constructor(ad) {
            this.ad = ad;
          }
          ses() {
            return this.ad + ' ses çıkarır';
          }
        }
        class Kedi extends Hayvan {
          ses() {
            return super.ses() + ': miyav';
          }
        }
        console.log(new Hayvan('Kuş').ses());
        console.log(new Kedi('Pamuk').ses());
        `,
        `
        Kuş ses çıkarır
        Pamuk ses çıkarır: miyav
        `,
      ),
      bolum(
        "Prototip zinciri",
        "Bir özellik nesnede yoksa motor nesnenin prototipine, orada da yoksa onun prototipine bakar. Zincirin sonunda bulunamazsa undefined gelir. class yazımı bu düzenin üstüne kurulmuştur.",
        `
        const temel = { selam: 'Merhaba' };
        const kisi = Object.create(temel);
        kisi.ad = 'Ada';
        console.log(kisi.selam, kisi.ad, kisi.yas);
        console.log(Object.hasOwn(kisi, 'ad'), Object.hasOwn(kisi, 'selam'));
        `,
        `
        Merhaba Ada undefined
        true false
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Metotlar paylaşılır",
        "Sınıfın metotları her nesneye kopyalanmaz; prototipte bir kez durur. Dizilerdeki map ve push da Array.prototype üzerindedir.",
        `
        class A {
          f() {}
        }
        const x = new A();
        const y = new A();
        console.log(x.f === y.f);
        console.log(Object.getPrototypeOf(x) === A.prototype);
        console.log(Object.hasOwn([], 'push'), 'push' in []);
        `,
        `
        true
        true
        false true
        `,
      ),
      bolum(
        "Kendi hata türün",
        "Error'dan türeyen sınıf, hangi sorunun oluştuğunu instanceof ile ayırmanı sağlar.",
        `
        class StokHatasi extends Error {
          constructor(urun) {
            super(urun + ' tükendi');
            this.name = 'StokHatasi';
          }
        }
        try {
          throw new StokHatasi('Defter');
        } catch (e) {
          console.log(e instanceof StokHatasi, e instanceof Error);
          console.log(e.name, e.message);
        }
        `,
        `
        true true
        StokHatasi Defter tükendi
        `,
      ),
      bolum(
        "Kalıtım mı, birleştirme mi?",
        "Derin kalıtım zincirleri değiştirmesi zor kod üretir. “Bir araba bir motordur” demiyorsan motoru özellik olarak koy. Ortak davranış için çoğu zaman sıradan bir fonksiyon yeter.",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta alt sınıfın sürümünün çağrılması için üst metot virtual olmalıdır. JavaScript'te arama her zaman çalışma sırasında yapılır; bütün metotlar sanal gibidir. Çoklu kalıtım yoktur.",
      ),
    ],
    terimler: [
      [
        "kalıtım",
        "inheritance",
        "Alt sınıfın üst sınıfın özelliklerini taşıması.",
      ],
      [
        "prototip",
        "prototype",
        "Nesnede bulunmayan özelliğin arandığı bağlı nesne.",
      ],
      ["ezme", "overriding", "Alt sınıfın aynı adlı metodu yeniden yazması."],
    ],
    hatalar: [
      [
        "Alt sınıf constructor'ında super çağırmamak",
        "this henüz kurulmamıştır; ReferenceError oluşur.",
        "İlk satıra super(…) yaz.",
      ],
      [
        "Array.prototype'a kendi metodunu eklemek",
        "Bütün dizileri ve kütüphaneleri etkiler; ad çakışabilir.",
        "Sıradan bir fonksiyon yaz.",
      ],
    ],
    gercek: [
      "Ödeme kodu, “bakiye yetersiz” ile “bağlantı yok” hatasını ayrı sınıflarla ayırıp farklı ileti gösterir.",
      "Tarayıcıdaki düğme öğesi HTMLElement, Element, Node zincirinden metot alır.",
    ],
    kavram: [
      {
        s: "d.push d nesnesinin kendisinde yoksa nerede bulunur? (d bir dizi)",
        d: "Array.prototype üzerinde",
        y: {
          "Hiçbir yerde": "Zincirde aranır ve bulunur.",
          "Object.prototype üzerinde":
            "Oraya daha sonra bakılır; push dizilere özgüdür.",
        },
        n: "Arama nesneden başlar, prototip zincirinde ilerler.",
        i: "Bütün dizilerin ortak nesnesi hangisi?",
      },
      {
        s: "Alt sınıfın constructor'ında ilk ne yapılmalı?",
        d: "super(...) çağrılmalı",
        y: {
          "this.ad = ad yazılmalı": "super'den önce this kullanılamaz.",
          "return yazılmalı": "Kurucuda değer döndürmek gerekmez.",
        },
        n: "Üst sınıfın kurucusu nesneyi hazırlar.",
        i: "Üst sınıfı kim kuracak?",
      },
      {
        s: "Kedi, Hayvan'dan türedi. new Kedi() instanceof Hayvan ne verir?",
        d: "true",
        y: {
          false: "instanceof zincirin tamamına bakar.",
          undefined: "instanceof her zaman mantıksal değer verir.",
        },
        n: "Kedi örneğinin zincirinde Hayvan.prototype vardır.",
        i: "Her kedi bir hayvan mıdır?",
      },
    ],
    cikti: [
      (r) => {
        const s = pick(r, ["hav", "vak", "me"]);
        return {
          k: `
          class A {
            ses() { return '...'; }
            konus() { return this.ses(); }
          }
          class B extends A {
            ses() { return '${s}'; }
          }
          console.log(new A().konus(), new B().konus());
          `,
          c: `... ${s}`,
          n: "konus A'da yazılı olsa da this B örneğidir; ses önce B'de bulunur.",
          i: "İkinci çağrıda this kim?",
          t: [["... ...", "Arama nesnenin kendi sınıfından başlar."]],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          class Sekil {
            constructor(ad) { this.ad = ad; }
          }
          class Kare extends Sekil {
            constructor(k) {
              super('kare');
              this.k = k;
            }
          }
          const s = new Kare(${n});
          console.log(s.ad, s.k, s instanceof Sekil);
          `,
          c: `kare ${n} true`,
          n: "super üst kurucuyu 'kare' ile çağırır, sonra k eklenir.",
          i: "super'e hangi değer verildi?",
        };
      },
      {
        k: `
        const ust = { x: 1, y: 2 };
        const alt = Object.create(ust);
        alt.x = 10;
        console.log(alt.x, alt.y, ust.x);
        `,
        c: "10 2 1",
        n: "Atama alt nesneye yazar; ust değişmez. y zincirden okunur.",
        i: "Okuma zincirde arar; yazma nereye yapılır?",
        t: [["10 2 10", "Atama prototipi değiştirmez."]],
      },
    ],
    bosluk: [
      {
        s: "Kopek, Hayvan'dan türesin.",
        k: `
        class Hayvan {
          bacak = 4;
        }
        class Kopek ___ Hayvan {}
        console.log(new Kopek().bacak);
        `,
        a: [["extends"]],
        c: "4",
        n: "extends üst sınıfı belirtir.",
        i: "“Genişletir”.",
        t: [[0, [":"], "İki nokta C++ yazımıdır."]],
      },
      {
        s: "Üst kurucuyu çağır.",
        k: `
        class A {
          constructor(n) { this.n = n; }
        }
        class B extends A {
          constructor(n) {
            ___(n * 2);
          }
        }
        console.log(new B(5).n);
        `,
        a: [["super"]],
        c: "10",
        n: "super üst sınıfın kurucusudur.",
        i: "“Üst” anlamına gelen sözcük.",
        t: [[0, ["A"], "Sınıf, new olmadan çağrılamaz."]],
      },
      {
        s: "Özelliğin nesnenin kendisinde olup olmadığını sor.",
        k: `
        const o = { a: 1 };
        console.log(Object.___(o, 'a'), Object.___(o, 'toString'));
        `,
        a: [["hasOwn"], ["hasOwn"]],
        c: "true false",
        n: "hasOwn zincire bakmaz; toString prototipten gelir.",
        i: "“Kendisinde var mı?”",
      },
    ],
    kaynaklar: [
      rehber(
        "Inheritance_and_the_prototype_chain",
        "Inheritance and the prototype chain",
      ),
      js("Classes/extends", "extends"),
    ],
  }),
  ...EK,
);
