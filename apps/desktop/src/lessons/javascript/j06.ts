/** J06 Nesneler: özellikler, başvuru ve kopya, parçalama, yayma. */
import { EK } from "./j06-ek.ts";
import { bolum, ders, dersler, int, js, pick, rehber } from "./ortak.ts";

export const LESSONS = dersler(
  ders("j06-nesneler", {
    neden:
      "Bir öğrencinin adı, numarası ve notu birlikte anlam taşır. Nesne, birbirine ait değerleri adlarıyla bir arada tutar.",
    nerede:
      "Kullanıcı bilgisi, ürün kaydı, ayarlar ve sunucudan gelen her veri.",
    hedefler: [
      "Nesne oluşturur, özellik okur ve değiştirir.",
      "Nokta ve köşeli ayraç kullanımını ayırır; ?. ile güvenli okur.",
    ],
    on: ["j05-diziler", "j04-fonksiyonlar"],
    sure: 35,
    zorluk: 2,
    giris: [
      bolum(
        "Ad ve değer çiftleri",
        "Süslü ayraç içinde ad: değer çiftleri virgülle ayrılır. Özelliğe noktayla ulaşırsın. Olmayan bir ada değer verirsen özellik eklenir.",
        `
        const ogrenci = { ad: 'Ada', no: 101 };
        console.log(ogrenci.ad);
        ogrenci.no = 102;
        ogrenci.sinif = 'A';
        console.log(ogrenci);
        `,
        `
        Ada
        { ad: 'Ada', no: 102, sinif: 'A' }
        `,
      ),
      bolum(
        "Ad bir değişkendeyse köşeli ayraç",
        "Noktadan sonra yazdığın ad olduğu gibi aranır. Adı çalışma sırasında belirlemek istiyorsan köşeli ayraç kullan.",
        `
        const fiyat = { defter: 45, kalem: 15 };
        const secilen = 'kalem';
        console.log(fiyat[secilen]);
        console.log(fiyat.secilen);
        `,
        `
        15
        undefined
        `,
      ),
      bolum(
        "Metot: nesnenin fonksiyonu",
        "Özelliğin değeri fonksiyon olabilir; buna metot denir. Metodun içinde this, noktanın solundaki nesnedir.",
        `
        const hesap = {
          bakiye: 100,
          yatir(tutar) {
            this.bakiye += tutar;
          },
        };
        hesap.yatir(50);
        console.log(hesap.bakiye);
        `,
        "150",
      ),
    ],
    ayrinti: [
      bolum(
        "Olmayan özellik ve ?.",
        "Olmayan özellik undefined verir. undefined üzerinden bir adım daha gidersen hata oluşur. ?. soldaki değer null ya da undefined ise durur ve undefined verir.",
        `
        const kisi = { ad: 'Ece' };
        console.log(kisi.adres);
        console.log(kisi.adres?.sehir);
        console.log(kisi.adres?.sehir ?? 'Şehir yok');
        console.log(kisi.adres.sehir);
        `,
        `
        undefined
        undefined
        Şehir yok
        `,
        { hata: "TypeError" },
      ),
      bolum(
        "Özellikleri gezmek",
        "Object.keys adları, Object.values değerleri, Object.entries çiftleri dizi olarak verir. Böylece dizi metotlarını nesnede de kullanırsın.",
        `
        const stok = { defter: 12, kalem: 0 };
        console.log(Object.keys(stok));
        for (const [ad, adet] of Object.entries(stok)) {
          console.log(ad, adet > 0 ? 'var' : 'yok');
        }
        `,
        `
        [ 'defter', 'kalem' ]
        defter var
        kalem yok
        `,
      ),
      bolum(
        "Özellik var mı, nasıl silinir?",
        "'ad' in nesne özelliğin varlığını sorar; değeri undefined olsa bile. delete özelliği kaldırır.",
        `
        const a = { x: undefined, y: 1 };
        console.log('x' in a, 'z' in a);
        delete a.y;
        console.log(a);
        `,
        `
        true false
        { x: undefined }
        `,
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta struct alanları derlemeden önce bellidir ve sonradan eklenemez. JavaScript nesnesi çalışırken büyüyebilir; yazım hatası yeni bir özellik oluşturur ve sessiz kalır: ogrenci.nott = 5.",
      ),
    ],
    terimler: [
      ["nesne", "object", "Ad ve değer çiftleri topluluğu."],
      ["özellik", "property", "Nesnedeki bir ad ve değeri."],
      ["metot", "method", "Değeri fonksiyon olan özellik."],
      [
        "isteğe bağlı erişim",
        "optional chaining",
        "?. ile, değer yoksa hatasız durmak.",
      ],
    ],
    hatalar: [
      [
        "nesne.degisken yazıp değişkendeki adı beklemek",
        "Nokta “degisken” adlı özelliği arar.",
        "nesne[degisken] yaz.",
      ],
      [
        "Olmayan alt nesneyi okumak",
        "“Cannot read properties of undefined” hatası oluşur.",
        "?. kullan ya da önce varlığını denetle.",
      ],
      [
        "Metodu ok fonksiyonuyla yazmak",
        "Ok fonksiyonunda this nesneyi göstermez.",
        "ad() { … } biçimini kullan.",
      ],
    ],
    gercek: [
      "Sunucudan gelen ürün: { id: 7, ad: 'Çanta', stok: { magaza: 2, depo: 14 } }.",
      "Uygulama ayarları tek nesnede durur ve dosyaya birlikte yazılır.",
    ],
    kavram: [
      {
        s: "alan = 'yas' iken yaşı okuyan hangisi?",
        k: "const k = { yas: 20 };",
        d: "k[alan]",
        y: {
          "k.alan": "alan adlı özelliği arar; undefined gelir.",
          "k['alan']": "Tırnak içindeki ad değişken değildir.",
          "k.(alan)": "Geçerli bir yazım değildir.",
        },
        n: "Köşeli ayraç içindeki değişkenin değeri özellik adı olur.",
        i: "Ad bir değişkende duruyor.",
      },
      {
        s: "kisi.adres yokken kisi.adres?.sehir ne verir?",
        d: "undefined",
        y: {
          Hata: "?. tam da bu hatayı önler.",
          null: "?. null değil undefined verir.",
        },
        n: "Soldaki değer olmadığı için okuma durur.",
        i: "?. durunca hangi değeri verir?",
      },
      {
        s: "Metodun içindeki this neyi gösterir?",
        d: "Metodun çağrıldığı nesneyi",
        y: {
          "Fonksiyonun kendisini": "this fonksiyon değildir.",
          "Bütün nesneleri": "Her çağrıda tek bir nesnedir.",
        },
        n: "hesap.yatir(5) çağrısında this, hesap nesnesidir.",
        i: "Noktanın solunda ne var?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          const u = { ad: 'Kalem', adet: ${n} };
          u.adet += 1;
          u.renk = 'mavi';
          console.log(Object.keys(u).length, u.adet);
          `,
          c: `3 ${n + 1}`,
          n: "renk eklenince üç özellik olur.",
          i: "Başta kaç özellik vardı, kaç tane eklendi?",
        };
      },
      (r) => {
        const [k, v] = pick(r, [
          ["elma", 30],
          ["muz", 60],
        ] as [string, number][]);
        return {
          k: `
          const fiyat = { elma: 30, muz: 60 };
          const meyve = '${k}';
          console.log(fiyat[meyve]);
          console.log(fiyat.meyve);
          `,
          c: `
          ${v}
          undefined
          `,
          n: "Köşeli ayraç değişkenin değerini, nokta ise yazılan adı arar.",
          i: "meyve adında bir özellik var mı?",
          t: [
            [
              `${v}\n${v}`,
              "fiyat.meyve, meyve adlı özelliği arar; öyle bir özellik yok.",
            ],
          ],
        };
      },
      (r) => {
        const s = int(r, 1, 5);
        return {
          k: `
          const sayac = {
            n: ${s},
            artir() {
              this.n++;
              return this.n;
            },
          };
          sayac.artir();
          console.log(sayac.artir(), sayac.n);
          `,
          c: `${s + 2} ${s + 2}`,
          n: "Metot iki kez çağrıldı; ikisi de aynı nesneyi değiştirdi.",
          i: "artir kaç kez çağrılıyor?",
        };
      },
    ],
    bosluk: [
      {
        s: "Adres yoksa hata yerine undefined gelsin.",
        k: `
        const kisi = { ad: 'Can' };
        console.log(kisi.adres___sehir);
        `,
        a: [["?."]],
        c: "undefined",
        n: "?. soldaki değer yoksa durur.",
        i: "Soru işareti ve nokta.",
        t: [[0, ["."], "adres undefined olduğu için TypeError oluşur."]],
      },
      {
        s: "Metot nesnenin kendi adını kullansın.",
        k: `
        const kedi = {
          ad: 'Pamuk',
          ses() {
            return ___.ad + ': miyav';
          },
        };
        console.log(kedi.ses());
        `,
        a: [["this", "kedi"]],
        c: "Pamuk: miyav",
        n: "this, metodun çağrıldığı nesnedir.",
        i: "“Bu” anlamına gelen sözcük.",
      },
      {
        s: "Nesnenin değerlerinden toplam çıkar.",
        k: `
        const gider = { kira: 500, su: 40 };
        const toplam = Object.___(gider).reduce((a, b) => a + b, 0);
        console.log(toplam);
        `,
        a: [["values"]],
        c: "540",
        n: "Object.values yalnız değerleri dizi olarak verir.",
        i: "Adlar değil, değerler gerekiyor.",
        t: [[0, ["keys"], "keys adları verir; metinler birleşir."]],
      },
    ],
    kaynaklar: [
      rehber("Working_with_objects", "Working with objects"),
      js("Operators/Optional_chaining", "Optional chaining"),
    ],
  }),

  ders("j06-basvuru-ve-kopya", {
    neden:
      "“Kopyasını değiştirdim ama aslı da değişti.” Bu şaşkınlığın nedeni, adın nesnenin kendisini değil, ona giden yolu, yani başvuruyu tutmasıdır.",
    nerede:
      "Listeyi fonksiyona verirken, ayar kopyalarken, React durumunu güncellerken.",
    hedefler: [
      "Değerin kopyalandığı ve başvurunun paylaşıldığı durumları ayırır.",
      "Sığ ve derin kopya arasındaki farkı açıklar.",
    ],
    on: ["j06-nesneler"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Sayı kopyalanır, nesne paylaşılır",
        "Sayı ve metin gibi ilkel değerler atamada kopyalanır. Nesne ve dizilerde ise ad, nesnenin kendisini değil ona giden başvuruyu tutar. Atama başvuruyu kopyalar; iki ad aynı nesneyi gösterir.",
        `
        let a = 5;
        let b = a;
        b = 9;
        console.log(a);

        const x = { puan: 5 };
        const y = x;
        y.puan = 9;
        console.log(x.puan);
        `,
        `
        5
        9
        `,
      ),
      bolum(
        "Fonksiyona verilen nesne",
        "Parametre de aynı nesneyi gösterir. Fonksiyon nesnenin içini değiştirirse dışarıdaki de değişir. Parametreye yeni bir nesne atamak ise yalnız parametreyi etkiler.",
        `
        function zam(urun) {
          urun.fiyat += 10;
          urun = { fiyat: 0 };
        }
        const kalem = { fiyat: 15 };
        zam(kalem);
        console.log(kalem.fiyat);
        `,
        "25",
      ),
      bolum(
        "Kopya almak",
        "Yayma yazımı { ...nesne } ve [...dizi] yeni bir nesne ya da dizi kurar ve özellikleri tek tek aktarır.",
        `
        const asil = { ad: 'Ada', puan: 70 };
        const kopya = { ...asil };
        kopya.puan = 100;
        console.log(asil.puan, kopya.puan);
        `,
        "70 100",
      ),
    ],
    ayrinti: [
      bolum(
        "Sığ kopya",
        "Yayma yalnız ilk düzeyi kopyalar. İçerideki nesneler hâlâ paylaşılır.",
        `
        const asil = { ad: 'Ada', adres: { sehir: 'Van' } };
        const kopya = { ...asil };
        kopya.adres.sehir = 'Bursa';
        console.log(asil.adres.sehir);
        `,
        "Bursa",
      ),
      bolum(
        "Derin kopya",
        "structuredClone bütün düzeyleri kopyalar. Fonksiyonları kopyalayamaz; veri taşıyan nesneler içindir.",
        `
        const asil = { ad: 'Ada', adres: { sehir: 'Van' } };
        const kopya = structuredClone(asil);
        kopya.adres.sehir = 'Bursa';
        console.log(asil.adres.sehir, kopya.adres.sehir);
        `,
        "Van Bursa",
      ),
      bolum(
        "Dondurmak",
        "Object.freeze ilk düzeydeki özelliklerin değişmesini engeller. Sıradan kodda atama sessizce yok sayılır; modüllerde ve 'use strict' ile hata verir.",
        `
        const ayar = Object.freeze({ dil: 'tr' });
        ayar.dil = 'en';
        console.log(ayar.dil, Object.isFrozen(ayar));
        `,
        "tr true",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta Nesne b = a; bütün alanları kopyalar; paylaşmak için & ya da pointer yazarsın. JavaScript'te varsayılan davranış paylaşmaktır; kopyayı sen istersin.",
      ),
    ],
    terimler: [
      ["başvuru", "reference", "Nesnenin kendisi değil, ona ulaşma yolu."],
      ["sığ kopya", "shallow copy", "Yalnız ilk düzeyin kopyalanması."],
      ["derin kopya", "deep copy", "İç içe bütün nesnelerin kopyalanması."],
    ],
    hatalar: [
      [
        "const kopya = asil; yazıp kopya aldığını sanmak",
        "İki ad aynı nesneyi gösterir.",
        "{ ...asil } ya da structuredClone(asil) kullan.",
      ],
      [
        "İç içe nesnede yaymanın yettiğini sanmak",
        "İç nesne paylaşılır.",
        "İç nesneyi de yay ya da structuredClone kullan.",
      ],
    ],
    gercek: [
      "Metin düzenleyicide “geri al” geçmişi tutulurken her adımın kopyası alınmazsa bütün adımlar son hâli gösterir.",
      "React, durumun değiştiğini başvurunun değişmesinden anlar; bu yüzden yeni nesne üretilir.",
    ],
    kavram: [
      {
        s: "Ne yazılır?",
        k: `
        const a = [1];
        const b = a;
        b.push(2);
        console.log(a.length);
        `,
        d: "2",
        y: {
          "1": "b ayrı bir dizi değil; a ile aynı diziyi gösterir.",
          "Hata, çünkü a const": "Dizinin içi değişiyor, a adı değil.",
        },
        n: "İki ad aynı diziyi paylaşır.",
        i: "b = a diziyi kopyalar mı?",
      },
      {
        s: "İç içe nesnenin tamamen bağımsız kopyası için hangisi?",
        d: "structuredClone(n)",
        y: {
          "{ ...n }": "Yalnız ilk düzeyi kopyalar.",
          "const k = n": "Hiç kopyalamaz.",
        },
        n: "structuredClone bütün düzeyleri kopyalar.",
        i: "Sığ mı, derin mi?",
      },
      {
        s: "{ a: 1 } === { a: 1 } neden false?",
        d: "İki ayrı nesnedir; başvuruları farklıdır",
        y: {
          "Özellikler karşılaştırılamaz":
            "Tek tek karşılaştırılabilir; === bunu yapmaz.",
          "Değerleri farklı": "Değerler aynı.",
        },
        n: "=== nesnelerde aynı nesne olup olmadığına bakar.",
        i: "Kaç tane süslü ayraç çifti var?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          const a = { n: ${n} };
          const b = a;
          const c = { ...a };
          b.n = 50;
          c.n = 99;
          console.log(a.n, b.n, c.n);
          `,
          c: "50 50 99",
          n: "b aynı nesneyi, c ise kopyayı gösterir.",
          i: "Kaç ayrı nesne var?",
          t: [
            [
              `${n} 50 99`,
              "b ile a aynı nesnedir; b üzerinden yapılan değişiklik a'da da görünür.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          function sifirla(d) {
            d[0] = 0;
          }
          function yenile(d) {
            d = [7, 7];
          }
          const l = [${n}, ${n}];
          sifirla(l);
          yenile(l);
          console.log(l);
          `,
          c: `[ 0, ${n} ]`,
          n: "sifirla dizinin içini değiştirir. yenile yalnız kendi parametresini başka diziye bağlar.",
          i: "Hangisi dizinin içini, hangisi adı değiştiriyor?",
          t: [["[ 7, 7 ]", "Parametreye atama dışarıdaki adı etkilemez."]],
        };
      },
      {
        k: `
        const a = { ic: { x: 1 }, y: 1 };
        const b = { ...a };
        b.y = 2;
        b.ic.x = 2;
        console.log(a.y, a.ic.x);
        `,
        c: "1 2",
        n: "y kopyalandı; ic ise paylaşılan aynı nesnedir.",
        i: "Yayma kaç düzeyi kopyalar?",
        t: [["1 1", "Yayma iç nesneyi kopyalamaz."]],
      },
    ],
    bosluk: [
      {
        s: "Dizinin bağımsız kopyasını al.",
        k: `
        const a = [3, 1];
        const b = [___a];
        b.push(9);
        console.log(a.length, b.length);
        `,
        a: [["..."]],
        c: "2 3",
        n: "Yayma, öğeleri yeni diziye tek tek koyar.",
        i: "Üç nokta.",
      },
      {
        s: "Puanı değişmiş yeni bir nesne üret; asıl nesne kalsın.",
        k: `
        const eski = { ad: 'Ada', puan: 1 };
        const yeni = { ___, puan: 5 };
        console.log(eski.puan, yeni.ad, yeni.puan);
        `,
        a: [["...eski"]],
        c: "1 Ada 5",
        n: "Önce eski özellikler aktarılır, sonra puan üzerine yazılır.",
        i: "Eski nesneyi yay.",
        t: [
          [
            0,
            ["eski"],
            "Bu, eski adlı bir özellik oluşturur; yeni.ad undefined olur.",
          ],
        ],
      },
      {
        s: "İç nesne de kopyalansın.",
        k: `
        const a = { b: { c: 1 } };
        const k = ___(a);
        k.b.c = 2;
        console.log(a.b.c);
        `,
        a: [["structuredClone"]],
        c: "1",
        n: "structuredClone derin kopya üretir.",
        i: "“Yapılı kopya”.",
      },
    ],
    kaynaklar: [
      js("Operators/Spread_syntax", "Spread syntax"),
      {
        title: "MDN: Shallow copy",
        where: "Glossary",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Shallow_copy",
      },
    ],
  }),

  ders("j06-parcalama", {
    neden:
      "Nesneden üç değer almak için üç ayrı satır yazmak yerine tek satırda hepsini adlandırabilirsin.",
    nerede:
      "Fonksiyon parametrelerinde, sunucu yanıtlarında, içe aktarma satırlarında ve React bileşenlerinde.",
    hedefler: [
      "Nesne ve diziyi parçalayarak değişkenlere alır.",
      "Varsayılan değer ve yeni ad verir.",
    ],
    on: ["j06-nesneler"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "Nesneyi parçalamak",
        "Soldaki süslü ayraca almak istediğin özelliklerin adlarını yazarsın. Sıra önemli değildir; ad eşleşir.",
        `
        const urun = { ad: 'Defter', fiyat: 45, stok: 12 };
        const { ad, fiyat } = urun;
        console.log(ad, fiyat);
        `,
        "Defter 45",
      ),
      bolum(
        "Diziyi parçalamak",
        "Dizide ad yoktur; sıra eşleşir. İstemediğin öğenin yerini boş bırakabilirsin.",
        `
        const [birinci, , ucuncu] = ['Ada', 'Berk', 'Ceyda'];
        console.log(birinci, ucuncu);
        `,
        "Ada Ceyda",
      ),
      bolum(
        "Varsayılan değer ve yeni ad",
        "= özellik yoksa kullanılacak değeri, : ise değişkenin yeni adını verir.",
        `
        const ayar = { tema: 'koyu' };
        const { tema: gorunum, dil = 'tr' } = ayar;
        console.log(gorunum, dil);
        `,
        "koyu tr",
      ),
    ],
    ayrinti: [
      bolum(
        "Parametrede parçalama",
        "Çok parametreli fonksiyonda sırayı ezberlemek gerekmez. Sondaki = {} hiç değer verilmediğinde hata oluşmasını önler.",
        `
        function kutu({ en = 1, boy = 1 } = {}) {
          return en * boy;
        }
        console.log(kutu({ boy: 5, en: 2 }), kutu({ en: 4 }), kutu());
        `,
        "10 4 1",
      ),
      bolum(
        "İki değişkeni yer değiştirmek",
        "Geçici bir değişken gerekmez.",
        `
        let a = 1;
        let b = 2;
        [a, b] = [b, a];
        console.log(a, b);
        `,
        "2 1",
      ),
      bolum(
        "Döngüde ve iç içe",
        "for...of ile gelen her çifti ya da nesneyi yerinde parçalayabilirsin.",
        `
        const kisiler = [
          { ad: 'Ada', adres: { sehir: 'Van' } },
          { ad: 'Can', adres: { sehir: 'Muş' } },
        ];
        for (const { ad, adres: { sehir } } of kisiler) {
          console.log(ad, sehir);
        }
        `,
        `
        Ada Van
        Can Muş
        `,
      ),
      bolum(
        "C++ ile farkı",
        "C++17'nin auto [x, y] = cift; yazımı yalnız sıraya bakar. JavaScript'te dizide sıraya, nesnede ada bakılır.",
      ),
    ],
    terimler: [
      [
        "parçalama",
        "destructuring",
        "Dizi ya da nesnenin parçalarını doğrudan değişkenlere almak.",
      ],
    ],
    hatalar: [
      [
        "Nesneyi köşeli ayraçla parçalamak: const [ad] = kisi",
        "Köşeli ayraç sırayla gezilebilen değer ister; “is not iterable” hatası oluşur.",
        "const { ad } = kisi yaz.",
      ],
      [
        "Var olan değişkene { a } = nesne yazmak",
        "Satır başındaki süslü ayraç blok sayılır; yazım hatası olur.",
        "({ a } = nesne); biçiminde paranteze al.",
      ],
      [
        "null değeri parçalamak",
        "null'ın özelliği okunamaz; TypeError oluşur.",
        "const { ad } = kisi ?? {} yaz.",
      ],
    ],
    gercek: [
      "React'te const [sayi, setSayi] = useState(0) satırı dizi parçalamasıdır.",
      "Sunucu yanıtından yalnız gerekli alanlar alınır: const { id, ad } = await yanit.json().",
    ],
    kavram: [
      {
        s: "const { x: y } = { x: 5 }; sonrasında hangi değişken vardır?",
        d: "y, değeri 5",
        y: {
          "x, değeri 5": "x burada özelliğin adı; değişkenin adı y'dir.",
          "İkisi de": "Yalnız iki noktanın sağındaki ad tanımlanır.",
        },
        n: "Solda özellik, sağda yeni değişken adı yazılır.",
        i: "İki noktanın sağı neyi belirler?",
      },
      {
        s: "const [, b] = [1, 2, 3]; için b kaçtır?",
        d: "2",
        y: {
          "1": "İlk öğenin yeri boş bırakıldı.",
          "3": "Sıradaki yer ikinci öğedir.",
        },
        n: "Boş yer ilk öğeyi atlar.",
        i: "Virgülden önce ne var?",
      },
      {
        s: "Varsayılan değer ne zaman kullanılır?",
        k: "const { dil = 'tr' } = ayar;",
        d: "ayar.dil undefined ise",
        y: {
          "ayar.dil null ise":
            "null geçerli bir değer sayılır; varsayılan kullanılmaz.",
          "Her zaman": "Özellik varsa kendi değeri alınır.",
        },
        n: "Yalnız undefined varsayılanı devreye sokar.",
        i: "Varsayılan parametredeki kuralın aynısı.",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 1, 9);
        const b = int(r, 10, 19);
        return {
          k: `
          const [x, y = 5, z = 7] = [${a}, ${b}];
          console.log(x, y, z);
          `,
          c: `${a} ${b} 7`,
          n: "Yalnız üçüncü öğe olmadığı için varsayılan değer onda kullanılır.",
          i: "Dizide kaç öğe var?",
          t: [[`${a} 5 7`, "İkinci öğe var; varsayılan kullanılmaz."]],
        };
      },
      (r) => {
        const s = pick(r, ["Van", "Rize", "Ordu"]);
        return {
          k: `
          const k = { ad: 'Ece', sehir: '${s}' };
          const { sehir: yer, yas = 18 } = k;
          console.log(yer, yas);
          `,
          c: `${s} 18`,
          n: "sehir özelliği yer adıyla alınır; yas olmadığı için 18 kullanılır.",
          i: "İki nokta ad değiştirir, = varsayılan verir.",
        };
      },
      (r) => {
        const a = int(r, 1, 9);
        const b = int(r, 10, 19);
        return {
          k: `
          let a = ${a};
          let b = ${b};
          [a, b] = [b, a + b];
          console.log(a, b);
          `,
          c: `${b} ${a + b}`,
          n: "Sağ taraf önce hesaplanır, sonra dağıtılır.",
          i: "a + b hesaplanırken a'nın eski değeri kullanılır.",
          t: [
            [
              `${b} ${b + b}`,
              "Sağ taraf atamadan önce, eski değerlerle hesaplanır.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Üründen adı ve stoğu tek satırda al.",
        k: `
        const urun = { ad: 'Silgi', stok: 4 };
        const ___ ad, stok ___ = urun;
        console.log(ad, stok);
        `,
        a: [["{"], ["}"]],
        c: "Silgi 4",
        n: "Nesne parçalaması süslü ayraçla yazılır.",
        i: "Nesne oluştururken kullandığın ayraçlar.",
        t: [[0, ["["], "Köşeli ayraç dizi parçalamasıdır."]],
      },
      {
        s: "Ülke yoksa 'Türkiye' olsun.",
        k: `
        const adres = { sehir: 'Bolu' };
        const { sehir, ulke ___ 'Türkiye' } = adres;
        console.log(sehir, ulke);
        `,
        a: [["="]],
        c: "Bolu Türkiye",
        n: "Varsayılan değer = ile yazılır.",
        i: "Varsayılan parametrede kullandığın işaret.",
        t: [[0, [":"], ": yeni ad verir, varsayılan değer vermez."]],
      },
      {
        s: "Değişkenlerin değerlerini yer değiştir.",
        k: `
        let sol = 'A';
        let sag = 'B';
        [sol, sag] = [___, ___];
        console.log(sol, sag);
        `,
        a: [["sag"], ["sol"]],
        c: "B A",
        n: "Sağdaki dizi eski değerlerle kurulur, sonra sola dağıtılır.",
        i: "Sırayı ters yaz.",
      },
    ],
    kaynaklar: [js("Operators/Destructuring", "Destructuring")],
  }),

  ders("j06-yayma-ve-toplama", {
    neden:
      "Üç nokta iki ayrı iş yapar: bir diziyi öğelerine açar ya da ayrı değerleri bir dizide toplar. Hangisi olduğunu bulunduğu yer belirler.",
    nerede:
      "Liste birleştirirken, ayarları güncellerken, istediği kadar değer alan fonksiyonlarda.",
    hedefler: [
      "Yayma ve toplama kullanımını ayırır.",
      "Kopya üreterek dizi ve nesne günceller.",
    ],
    on: ["j06-basvuru-ve-kopya", "j06-parcalama"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "Yayma: açmak",
        "Değer verdiğin yerde ... öğeleri tek tek açar. Dizi birleştirmek ve bir diziyi ayrı ayrı değerler bekleyen fonksiyona vermek için kullanılır.",
        `
        const a = [3, 8];
        const b = [1, ...a, 9];
        console.log(b);
        console.log(Math.max(...b));
        `,
        `
        [ 1, 3, 8, 9 ]
        9
        `,
      ),
      bolum(
        "Toplama: bir araya getirmek",
        "Parametre listesinin sonundaki ... kalan bütün değerleri gerçek bir dizide toplar.",
        `
        function toplam(ilk, ...digerleri) {
          console.log(ilk, digerleri);
          return digerleri.reduce((a, b) => a + b, ilk);
        }
        console.log(toplam(1, 2, 3));
        `,
        `
        1 [ 2, 3 ]
        6
        `,
      ),
      bolum(
        "Nesneyi güncellemek",
        "Aynı ad iki kez gelirse sondaki kazanır. Bu yüzden önce eskiyi yay, sonra değişeni yaz.",
        `
        const varsayilan = { tema: 'açık', dil: 'tr' };
        const secim = { tema: 'koyu' };
        console.log({ ...varsayilan, ...secim });
        console.log({ ...secim, ...varsayilan });
        `,
        `
        { tema: 'koyu', dil: 'tr' }
        { tema: 'açık', dil: 'tr' }
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Parçalamada kalanlar",
        "Parçalamanın sonunda ... geri kalan öğeleri ya da özellikleri toplar. Bir özelliği çıkarılmış kopya üretmenin kısa yoludur.",
        `
        const [bas, ...kuyruk] = [1, 2, 3];
        const { parola, ...acik } = { ad: 'Ada', parola: '…', no: 7 };
        console.log(bas, kuyruk);
        console.log(acik);
        `,
        `
        1 [ 2, 3 ]
        { ad: 'Ada', no: 7 }
        `,
      ),
      bolum(
        "Metni açmak ve yinelenenleri atmak",
        "Metin de sırayla gezilebilir. Set yinelenen değer tutmaz; yaymayla yeniden diziye dönersin.",
        `
        console.log([...'çay']);
        console.log([...new Set([1, 2, 2, 3, 1])]);
        `,
        `
        [ 'ç', 'a', 'y' ]
        [ 1, 2, 3 ]
        `,
      ),
      bolum(
        "C++ ile farkı",
        "C++'ın Args... yazımı türleri derleme sırasında açar. JavaScript'teki ... çalışma sırasında, gerçek bir dizi üzerinde çalışır.",
      ),
    ],
    terimler: [
      ["yayma", "spread", "Diziyi ya da nesneyi öğelerine açmak."],
      [
        "toplama parametresi",
        "rest parameter",
        "Kalan değerleri dizide toplayan parametre.",
      ],
      ["küme", "Set", "Her değeri bir kez tutan koleksiyon."],
    ],
    hatalar: [
      [
        "Math.max(dizi) yazmak",
        "Tek bir dizi verilir; NaN döner.",
        "Math.max(...dizi) yaz.",
      ],
      [
        "Güncellemede sırayı ters yazmak: { puan: 5, ...eski }",
        "Eski puan sonradan gelir ve yenisini ezer.",
        "{ ...eski, puan: 5 } yaz.",
      ],
      [
        "Toplama parametresini ortaya koymak: (...a, b)",
        "Yalnız son parametre toplanabilir; yazım hatası oluşur.",
        "Toplama parametresini listenin sonuna al: (a, ...b).",
      ],
    ],
    gercek: [
      "Ayarlar ekranı, kullanıcı seçimlerini varsayılanların üstüne yayar.",
      "Sunucuya göndermeden önce gizli alanlar toplama ile ayrılır.",
    ],
    kavram: [
      {
        s: "function f(a, ...b) için f(1, 2, 3) çağrısında b nedir?",
        d: "[ 2, 3 ]",
        y: {
          "2": "b kalanların hepsini toplar.",
          "[ 1, 2, 3 ]": "İlk değer a'ya gitti.",
        },
        n: "Toplama parametresi kalan değerlerden dizi kurar.",
        i: "a'dan sonra ne kaldı?",
      },
      {
        s: "{ ...{ x: 1 }, x: 2 } sonucu nedir?",
        d: "{ x: 2 }",
        y: {
          "{ x: 1 }": "Sonra yazılan kazanır.",
          "{ x: 1, x: 2 }": "Nesnede bir ad bir kez bulunur.",
        },
        n: "Soldan sağa yazılır; son değer kalır.",
        i: "Hangisi daha sonra geliyor?",
      },
      {
        s: "Hangisi üç noktayı toplama için kullanır?",
        d: "const [ilk, ...kalan] = dizi",
        y: {
          "Math.min(...dizi)": "Burada dizi ayrı değerlere açılır.",
          "[...dizi, 5]": "Burada dizi yeni dizinin içine açılır.",
        },
        n: "Değer alınan tarafta toplar, değer verilen tarafta açar.",
        i: "Eşittirin hangi yanında?",
      },
    ],
    cikti: [
      (r) => {
        const l = [int(r, 1, 9), int(r, 10, 19), int(r, 20, 29)];
        return {
          k: `
          const a = [${l[0]}, ${l[1]}];
          const b = [...a, ${l[2]}];
          console.log(b.length, Math.max(...b), a.length);
          `,
          c: `3 ${l[2]} 2`,
          n: "Yayma yeni dizi kurar; a değişmez.",
          i: "a'ya bir şey ekleniyor mu?",
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          const eski = { ad: 'Ada', puan: ${n} };
          console.log({ ...eski, puan: 10 }.puan);
          console.log({ puan: 10, ...eski }.puan);
          `,
          c: `
          10
          ${n}
          `,
          n: "Aynı addan sonuncusu kalır.",
          i: "Her satırda puanı en son kim yazıyor?",
          t: [
            [
              "10\n10",
              "İkinci satırda eski nesne sonra geliyor ve puanı ezer.",
            ],
          ],
        };
      },
      {
        k: `
        const say = (...x) => x.length;
        console.log(say(), say(5, 6), say([5, 6]));
        `,
        c: "0 2 1",
        n: "Son çağrıda tek bir değer, yani bir dizi verildi.",
        i: "Her çağrıda kaç ayrı değer var?",
        t: [["0 2 2", "[5, 6] tek değerdir; açmak için ... gerekir."]],
      },
    ],
    bosluk: [
      {
        s: "Dizinin en küçüğünü bul.",
        k: "console.log(Math.min(___[7, 3, 9]));",
        a: [["..."]],
        c: "3",
        n: "Math.min ayrı ayrı değerler bekler.",
        i: "Diziyi öğelerine aç.",
      },
      {
        s: "İstediği kadar sayı alan fonksiyonu tamamla.",
        k: `
        const topla = (___) => sayilar.reduce((a, b) => a + b, 0);
        console.log(topla(1, 2, 3, 4));
        `,
        a: [["...sayilar"]],
        c: "10",
        n: "Toplama parametresi bütün değerleri sayilar dizisine koyar.",
        i: "Gövdede kullanılan ada bak ve önüne üç nokta koy.",
        t: [
          [
            0,
            ["sayilar"],
            "Tek parametre yalnız ilk değeri alır; 1.reduce hata verir.",
          ],
        ],
      },
      {
        s: "Yinelenen etiketleri at.",
        k: `
        const e = ['js', 'css', 'js'];
        console.log([...new ___(e)]);
        `,
        a: [["Set"]],
        c: "[ 'js', 'css' ]",
        n: "Set her değeri bir kez tutar.",
        i: "“Küme” sözcüğünün İngilizcesi.",
      },
    ],
    kaynaklar: [
      js("Operators/Spread_syntax", "Spread syntax"),
      js("Functions/rest_parameters", "Rest parameters"),
      js("Global_Objects/Set", "Set"),
    ],
  }),
  ...EK,
);
