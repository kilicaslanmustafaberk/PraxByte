/** J04 Fonksiyonlar: tanım, ok fonksiyonu, kapsam, hoisting, callback, closure. */
import { bolum, ders, dersler, int, js, mdn, rehber, tablo } from "./ortak.ts";

export const LESSONS = dersler(
  ders("j04-fonksiyonlar", {
    neden:
      "Aynı hesabı üç yerde yazarsan, kural değişince üçünü de bulup düzeltmen gerekir. Fonksiyon, bir işi bir kez yazıp adıyla çağırmanı sağlar.",
    nerede:
      "KDV hesabı, tarih biçimleme, form denetimi: tekrarlanan ya da adı olan her iş.",
    hedefler: [
      "Parametre alan ve değer döndüren fonksiyon yazar.",
      "return ile console.log arasındaki farkı açıklar.",
    ],
    on: ["j03-for"],
    sure: 35,
    zorluk: 2,
    giris: [
      bolum(
        "Tanımla ve çağır",
        "function sözcüğünden sonra ad, parantezde parametreler, süslü ayraçta yapılacak iş yazılır. Tanım tek başına bir şey çalıştırmaz; adın sonuna parantez koyunca çağırmış olursun.",
        `
        function selamla(ad) {
          console.log('Merhaba ' + ad);
        }
        selamla('Ada');
        selamla('Berk');
        `,
        `
        Merhaba Ada
        Merhaba Berk
        `,
      ),
      bolum(
        "return: sonucu geri vermek",
        "return değeri çağrının yerine koyar ve fonksiyonu bitirir. Böylece sonucu saklayabilir, başka hesapta kullanabilirsin.",
        `
        function kdvli(fiyat) {
          return fiyat * 1.2;
        }
        const toplam = kdvli(100) + kdvli(50);
        console.log(toplam);
        `,
        "180",
      ),
      bolum(
        "return yoksa sonuç undefined olur",
        "Ekrana yazmak ile değer döndürmek ayrı işlerdir. Aşağıdaki fonksiyon yazar ama geri bir şey vermez.",
        `
        function topla(a, b) {
          console.log(a + b);
        }
        const sonuc = topla(2, 3);
        console.log(sonuc);
        `,
        `
        5
        undefined
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Varsayılan parametre",
        "Çağrıda verilmeyen parametre undefined olur. = ile varsayılan değer yazabilirsin; yalnız değer verilmediğinde ya da undefined verildiğinde kullanılır.",
        `
        function kargo(tutar, sinir = 200) {
          return tutar >= sinir ? 0 : 40;
        }
        console.log(kargo(150));
        console.log(kargo(150, 100));
        `,
        `
        40
        0
        `,
      ),
      bolum(
        "Fazla ve eksik değerler",
        "Motor değer sayısını denetlemez. Fazlası atılır, eksiği undefined olur. Hata yerine NaN gibi tuhaf bir sonuç görürsün.",
        `
        function alan(en, boy) {
          return en * boy;
        }
        console.log(alan(3, 4, 5));
        console.log(alan(3));
        `,
        `
        12
        NaN
        `,
      ),
      bolum(
        "return satırını bölme",
        "return sözcüğünden hemen sonra satır sonu gelirse motor oraya noktalı virgül koyar ve fonksiyon undefined döndürür. Değeri aynı satırda başlat.",
        `
        function bozuk() {
          return
            42;
        }
        console.log(bozuk());
        `,
        "undefined",
      ),
      bolum(
        "C++ ile farkı",
        "Parametrelerin ve dönüş değerinin türünü yazmazsın. Aynı adla iki fonksiyon tanımlarsan C++'taki gibi aşırı yükleme olmaz; sonraki tanım öncekinin yerine geçer.",
        `
        function f(a) { return 'tek'; }
        function f(a, b) { return 'iki'; }
        console.log(f(1));
        `,
        "iki",
      ),
    ],
    terimler: [
      ["parametre", "parameter", "Fonksiyon tanımındaki ad."],
      ["argüman", "argument", "Çağrıda verilen değer."],
      ["dönüş değeri", "return value", "Çağrının yerine geçen sonuç."],
    ],
    hatalar: [
      [
        "return yazmayı unutmak",
        "Çağrı undefined verir; hesap NaN olur.",
        "Sonucu return ile döndür.",
      ],
      [
        "Fonksiyonu parantezsiz yazmak: console.log(kdvli)",
        "Çağrı yapılmaz; fonksiyonun kendisi yazılır.",
        "kdvli(100) biçiminde çağır.",
      ],
    ],
    gercek: [
      "Mağaza kodunda indirim kuralı tek fonksiyondadır; kampanya değişince yalnız o düzenlenir.",
      "Testler küçük fonksiyonları örnek değerlerle çağırıp dönen sonucu denetler.",
    ],
    kavram: [
      {
        s: "x değişkeninin değeri ne olur?",
        k: `
        function kare(n) {
          console.log(n * n);
        }
        const x = kare(4);
        `,
        d: "undefined",
        y: {
          "16": "16 ekrana yazılır ama geri döndürülmez.",
          "4": "Parametre kendiliğinden geri dönmez.",
        },
        n: "return olmayan fonksiyon undefined döndürür.",
        i: "Gövdede return var mı?",
      },
      {
        s: "function f(a, b = 10) için f(5) çağrısında b kaçtır?",
        d: "10",
        y: {
          undefined: "Varsayılan değer tam bu durumda kullanılır.",
          "5": "İlk değer a'ya gider.",
        },
        n: "Verilmeyen parametre varsayılan değerini alır.",
        i: "= 10 ne zaman devreye girer?",
      },
      {
        s: "Fonksiyonda return'den sonraki satır ne olur?",
        d: "Çalışmaz",
        y: {
          "Önce çalışır": "Satırlar sırayla işlenir.",
          "Çağrı bittikten sonra çalışır": "return fonksiyonu tamamen bitirir.",
        },
        n: "return değeri verir ve fonksiyondan çıkar.",
        i: "return iki iş yapar: değer verir ve …",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 2, 6);
        const b = int(r, 2, 6);
        return {
          k: `
          function alan(en, boy) {
            return en * boy;
          }
          console.log(alan(${a}, ${b}) + alan(1, ${b}));
          `,
          c: String(a * b + b),
          n: `İlk çağrı ${a * b}, ikincisi ${b} verir; toplam ${a * b + b}.`,
          i: "Her çağrının yerine dönen değeri yaz.",
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          function ikiKat(n) {
            console.log('hesap');
            return n * 2;
          }
          const x = ikiKat(${n});
          console.log(x);
          `,
          c: `
          hesap
          ${n * 2}
          `,
          n: "Çağrı sırasında 'hesap' yazılır; dönen değer sonra yazdırılır.",
          i: "console.log fonksiyonun içinde de var.",
          t: [
            [
              `${n * 2}\nhesap`,
              "Fonksiyonun gövdesi, sonucu yazdıran satırdan önce çalışır.",
            ],
          ],
        };
      },
      (r) => {
        const y = int(r, 10, 30);
        return {
          k: `
          function bilet(yas, fiyat = 100) {
            if (yas < 18) return fiyat / 2;
            return fiyat;
          }
          console.log(bilet(${y}));
          console.log(bilet(${y}, 60));
          `,
          c: y < 18 ? "50\n30" : "100\n60",
          n: "İkinci değer verilmeyince 100 kullanılır; 18 yaşından küçükse yarısı döner.",
          i: "İlk çağrıda fiyat verilmedi.",
        };
      },
    ],
    bosluk: [
      (r) => {
        const f = int(r, 10, 50) * 10;
        return {
          s: "Fonksiyon indirimli fiyatı geri versin.",
          k: `
          function indirimli(fiyat) {
            ___ fiyat * 0.5;
          }
          console.log(indirimli(${f}));
          `,
          a: [["return"]],
          c: String(f / 2),
          n: "return değeri çağrının yerine koyar.",
          i: "“Geri dön” anlamına gelen sözcük.",
          t: [
            [
              0,
              ["console.log"],
              "Bu yazım hatalıdır; ayrıca yazdırmak geri vermek değildir.",
            ],
          ],
        };
      },
      {
        s: "Selam verilmezse 'Merhaba' kullanılsın.",
        k: `
        function selam(ad, soz ___ 'Merhaba') {
          return soz + ' ' + ad;
        }
        console.log(selam('Ada'));
        console.log(selam('Ada', 'Günaydın'));
        `,
        a: [["="]],
        c: `
        Merhaba Ada
        Günaydın Ada
        `,
        n: "Varsayılan değer parametreden sonra = ile yazılır.",
        i: "Atama işareti.",
        t: [[0, ["||", "??"], "Bu işleçler parametre listesinde yazılamaz."]],
      },
      {
        s: "Fonksiyonu çağırıp sonucunu yazdır.",
        k: `
        function gun() {
          return 'Salı';
        }
        console.log(gun___);
        `,
        a: [["()"]],
        c: "Salı",
        n: "Parantez olmadan fonksiyonun kendisi yazılır; parantez çağrıyı yapar.",
        i: "Parametre yok ama çağrı işareti yine gerekir.",
      },
    ],
    kaynaklar: [
      rehber("Functions", "Functions"),
      js("Functions/Default_parameters", "Default parameters"),
    ],
  }),

  ders("j04-ok-fonksiyonlari", {
    neden:
      "Kısa bir işi başka bir fonksiyona verirken uzun tanım yazmak kalabalık yapar. Ok fonksiyonu aynı işi tek satıra indirir ve modern JavaScript kodunun her yerindedir.",
    nerede: "Dizi metotlarında, düğme olaylarında, zamanlayıcılarda.",
    hedefler: [
      "Ok fonksiyonunu tek ifadeli ve bloklu biçimiyle yazar.",
      "Bloklu biçimde return gerektiğini bilir.",
    ],
    on: ["j04-fonksiyonlar"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "Üç yazım, aynı iş",
        "Fonksiyon da bir değerdir; const ile ada bağlanabilir. Ok fonksiyonunda function sözcüğü yoktur, parametrelerle gövde arasına => konur.",
        `
        function topla1(a, b) { return a + b; }
        const topla2 = function (a, b) { return a + b; };
        const topla3 = (a, b) => a + b;
        console.log(topla1(2, 3), topla2(2, 3), topla3(2, 3));
        `,
        "5 5 5",
      ),
      bolum(
        "Tek ifade kendiliğinden döner",
        "Süslü ayraç yoksa okun sağındaki ifadenin değeri döndürülür. Süslü ayraç koyarsan blok yazmış olursun ve return gerekir.",
        `
        const kare = (n) => n * n;
        const kareBlok = (n) => {
          const sonuc = n * n;
          return sonuc;
        };
        const unutulan = (n) => { n * n; };
        console.log(kare(5), kareBlok(5), unutulan(5));
        `,
        "25 25 undefined",
      ),
    ],
    ayrinti: [
      bolum(
        "Parametre sayısı",
        "Parametre yoksa boş parantez yazılır. Tek parametrede parantez atılabilir; derslerde her zaman yazıyoruz, böylece ikinci parametre eklerken yazım değişmez.",
        `
        const selam = () => 'Merhaba';
        const iki = n => n * 2;
        console.log(selam(), iki(4));
        `,
        "Merhaba 8",
      ),
      bolum(
        "Nesne döndürmek",
        "Ok işaretinden sonraki süslü ayraç blok sayılır. Nesne döndüreceksen nesneyi paranteze al.",
        `
        const yanlis = (ad) => { ad: ad };
        const dogru = (ad) => ({ ad: ad });
        console.log(yanlis('Ada'));
        console.log(dogru('Ada'));
        `,
        `
        undefined
        { ad: 'Ada' }
        `,
      ),
      bolum(
        "this farkı",
        "Normal fonksiyonda this, fonksiyonun nasıl çağrıldığına bağlıdır. Ok fonksiyonunun kendi this değeri yoktur; yazıldığı yerdekini kullanır. Bu yüzden nesne metodu olarak ok fonksiyonu kullanma. Nesneler dersinde yeniden göreceksin.",
        `
        const kedi = {
          ad: 'Pamuk',
          normal() { return this.ad; },
          ok: () => this?.ad,
        };
        console.log(kedi.normal());
        console.log(kedi.ok());
        `,
        `
        Pamuk
        undefined
        `,
      ),
      bolum(
        "C++ ile farkı",
        "C++ lambda'sı [ ] içinde dışarıdan neyi alacağını ister: [&](int a) { return a + x; }. JavaScript'te yakalama listesi yoktur; ok fonksiyonu dışarıdaki adları kendiliğinden görür.",
      ),
    ],
    terimler: [
      ["ok fonksiyonu", "arrow function", "=> ile yazılan kısa fonksiyon."],
      [
        "fonksiyon ifadesi",
        "function expression",
        "Bir değere bağlanan ya da başka fonksiyona verilen fonksiyon.",
      ],
    ],
    hatalar: [
      [
        "(n) => { n * 2 } yazıp sonuç beklemek",
        "Süslü ayraçlı gövdede return gerekir; undefined döner.",
        "(n) => n * 2 ya da { return n * 2; } yaz.",
      ],
      [
        "=> yerine -> ya da => = yazmak",
        "-> C++ ve başka dillerin işaretidir; yazım hatası oluşur.",
        "Eşittir ve büyüktür işaretini bitişik yaz: =>",
      ],
    ],
    gercek: [
      "Bir düğmeye tıklanınca ne olacağını söylemek: dugme.addEventListener('click', () => sayac++).",
      "Fiyat listesini sıralamak: fiyatlar.sort((a, b) => a - b).",
    ],
    kavram: [
      {
        s: "Hangisi undefined döndürür?",
        d: "(n) => { n + 1 }",
        y: {
          "(n) => n + 1": "Tek ifade kendiliğinden döner.",
          "(n) => { return n + 1; }": "Blokta return var.",
          "(n) => (n + 1)": "Parantez ifadeyi değiştirmez; değer döner.",
        },
        n: "Süslü ayraç blok açar; return olmadan değer dönmez.",
        i: "Süslü ayraç ve return'ü birlikte ara.",
      },
      {
        s: "Nesne döndüren ok fonksiyonu hangisi?",
        d: "() => ({ x: 1 })",
        y: {
          "() => { x: 1 }": "Süslü ayraç blok sayılır; undefined döner.",
          "() -> { x: 1 }": "-> JavaScript'te yoktur.",
        },
        n: "Parantez, süslü ayracın blok değil nesne olduğunu gösterir.",
        i: "Motorun ayracı blok sanmasını ne önler?",
      },
      {
        s: "const f = () => 7; tanımından sonra f() ne verir?",
        d: "7",
        y: {
          undefined: "Tek ifade kendiliğinden döner.",
          "() => 7":
            "Bu, f yazınca görülen fonksiyonun kendisidir; f() çağrıdır.",
        },
        n: "Parametresiz fonksiyon çağrılınca 7 döndürür.",
        i: "Parantez çağrı demektir.",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          const uc = (n) => n * 3;
          const bir = (n) => { n + 1; };
          console.log(uc(${n}));
          console.log(bir(${n}));
          `,
          c: `
          ${n * 3}
          undefined
          `,
          n: "bir fonksiyonunda blok var ama return yok.",
          i: "Süslü ayraçlı olanda return ara.",
          t: [
            [
              `${n * 3}\n${n + 1}`,
              "Bloklu gövdede return yazılmadıkça değer dönmez.",
            ],
          ],
        };
      },
      (r) => {
        const a = int(r, 2, 5);
        const b = int(r, 2, 5);
        return {
          k: `
          const kat = (n) => n * ${a};
          const ekle = (n) => n + ${b};
          console.log(kat(ekle(1)));
          `,
          c: String((1 + b) * a),
          n: `Önce içteki çağrı ${1 + b} verir, sonra ${a} ile çarpılır.`,
          i: "İçteki çağrıdan başla.",
          t: [[String(a + b), "Önce ekle, sonra kat çalışır."]],
        };
      },
      {
        k: `
        const selam = (ad = 'Misafir') => \`Merhaba \${ad}\`;
        console.log(selam());
        console.log(selam('Ece'));
        `,
        c: `
        Merhaba Misafir
        Merhaba Ece
        `,
        n: "Varsayılan parametre ok fonksiyonunda da çalışır.",
        i: "İlk çağrıda değer verilmedi.",
      },
    ],
    bosluk: [
      (r) => {
        const n = int(r, 3, 9);
        return {
          s: "Karesini veren kısa fonksiyonu tamamla.",
          k: `
          const kare = (n) ___ n * n;
          console.log(kare(${n}));
          `,
          a: [["=>"]],
          c: String(n * n),
          n: "Parametrelerle gövde arasına => konur.",
          i: "Ok işareti.",
          t: [[0, ["->", "="], "JavaScript'te ok => biçiminde yazılır."]],
        };
      },
      {
        s: "Fonksiyon { ad: 'Ada' } nesnesini döndürsün.",
        k: `
        const kisi = (ad) => ___{ ad: ad }___;
        console.log(kisi('Ada'));
        `,
        a: [["("], [")"]],
        c: "{ ad: 'Ada' }",
        n: "Parantez olmadan süslü ayraç blok sayılırdı.",
        i: "Nesneyi neyin içine alman gerekir?",
      },
      {
        s: "Bloklu fonksiyonun sonucu döndürmesini sağla.",
        k: `
        const ortalama = (a, b) => {
          const toplam = a + b;
          ___ toplam / 2;
        };
        console.log(ortalama(60, 80));
        `,
        a: [["return"]],
        c: "70",
        n: "Süslü ayraç varsa return gerekir.",
        i: "Bloklu gövdede değer kendiliğinden dönmez.",
      },
    ],
    kaynaklar: [js("Functions/Arrow_functions", "Arrow function expressions")],
  }),

  ders("j04-kapsam", {
    neden:
      "Aynı ad iki yerde farklı değer taşıyabilir. Bir adın nerede geçerli olduğunu bilmek, “tanımlı değil” hatasını ve yanlışlıkla değişen değerleri açıklar.",
    nerede: "Birkaç fonksiyonu olan her programda.",
    hedefler: [
      "Genel, fonksiyon ve blok kapsamını ayırır.",
      "Gölgelemeyi tanır.",
    ],
    on: ["j04-ok-fonksiyonlari"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Ad, tanımlandığı blokta yaşar",
        "let ve const ile tanımlanan ad, içinde bulunduğu süslü ayraçların dışından görünmez. İçerideki kod dışarıdakini görebilir; tersi olmaz.",
        `
        const vergi = 0.2;
        function hesapla(fiyat) {
          const tutar = fiyat * vergi;
          return tutar;
        }
        console.log(hesapla(100));
        console.log(typeof tutar);
        `,
        `
        20
        undefined
        `,
      ),
      bolum(
        "Arama içten dışa yapılır",
        "Motor bir adı önce bulunduğu blokta arar, bulamazsa bir dıştakine bakar. İçeride aynı ad yeniden tanımlanırsa dıştaki gölgelenir ama değişmez.",
        `
        const ad = 'dış';
        if (true) {
          const ad = 'iç';
          console.log(ad);
        }
        console.log(ad);
        `,
        `
        iç
        dış
        `,
      ),
      bolum(
        "Tanım mı, atama mı?",
        "Başında let varsa yeni bir ad oluşur. Yoksa dışarıdaki adın değeri değişir. Tek sözcük sonucu değiştirir.",
        `
        let sayac = 0;
        function artir() {
          sayac = sayac + 1;
        }
        function etkisiz() {
          let sayac = 100;
        }
        artir();
        etkisiz();
        console.log(sayac);
        `,
        "1",
      ),
    ],
    ayrinti: [
      bolum(
        "Döngü değişkeni",
        "let ile yazılan döngü değişkeni yalnız döngüde yaşar. var ile yazılan ise döngüden sonra da durur.",
        `
        for (let i = 0; i < 3; i++) {}
        for (var j = 0; j < 3; j++) {}
        console.log(typeof i, j);
        `,
        "undefined 3",
      ),
      bolum(
        "Genel değişkenleri azalt",
        "En dışta tanımlanan ad her fonksiyondan değiştirilebilir; kimin değiştirdiğini bulmak zorlaşır. Değeri parametre olarak ver, sonucu return ile al. Örnekteki [...sepet, urun], eski öğelerin ardına yenisini koyup yeni bir dizi kurar.",
        `
        function ekle(sepet, urun) {
          return [...sepet, urun];
        }
        const ilk = ['defter'];
        const yeni = ekle(ilk, 'kalem');
        console.log(ilk.length, yeni.length);
        `,
        "1 2",
      ),
      bolum(
        "C++ ile farkı",
        "Blok kapsamı aynıdır. C++'ta blok bitince yerel nesne yok edilir. JavaScript'te iç fonksiyon değeri hâlâ kullanıyorsa değer yaşamayı sürdürür; bunu closure dersinde göreceksin.",
      ),
    ],
    terimler: [
      ["kapsam", "scope", "Bir adın görülebildiği bölge."],
      ["gölgeleme", "shadowing", "İçteki adın dıştaki aynı adı örtmesi."],
      [
        "genel değişken",
        "global variable",
        "Bütün fonksiyonların gördüğü en dıştaki ad.",
      ],
    ],
    hatalar: [
      [
        "Fonksiyon içindeki değişkeni dışarıda kullanmak",
        "Ad yalnız o blokta vardır; “is not defined” hatası oluşur.",
        "Değeri return ile döndür.",
      ],
      [
        "İçeride yanlışlıkla let yazmak",
        "Dıştaki değişmez; yeni bir yerel ad oluşur.",
        "Var olanı değiştireceksen yalnız ad = değer yaz.",
      ],
    ],
    gercek: [
      "Büyük projelerde her dosya kendi kapsamına sahiptir; aynı ad iki dosyada çakışmaz.",
      "Alışveriş sepetinin toplamını hem kampanya hem kargo kodu değiştirirse sonuç çalışma sırasına bağlı olur; bu yüzden değer parametreyle taşınır.",
    ],
    kavram: [
      {
        s: "Son satır ne yapar?",
        k: `
        function f() {
          const gizli = 5;
        }
        f();
        console.log(gizli);
        `,
        d: "gizli is not defined hatası verir",
        y: {
          "5 yazar": "gizli yalnız f'nin içinde vardır.",
          "undefined yazar": "Tanımsız adı okumak undefined değil hata verir.",
        },
        n: "const fonksiyonun kapsamında kalır.",
        i: "gizli hangi süslü ayraçların içinde?",
      },
      {
        s: "İçeride let puan = 5; yazılırsa dıştaki puan'a ne olur?",
        d: "Değişmez, yalnız içeride gölgelenir",
        y: {
          "5 olur": "let yeni bir ad oluşturur; atama yapmaz.",
          Silinir: "Dıştaki ad bloktan sonra yine görünür.",
        },
        n: "İçteki tanım yalnız o blokta geçerlidir.",
        i: "let yeni ad mı oluşturur, var olanı mı değiştirir?",
      },
      {
        s: "İç blok, dış bloktaki const değeri okuyabilir mi?",
        d: "Evet",
        y: {
          Hayır: "Arama içten dışa yapılır; dıştaki adlar görünür.",
          "Yalnız var ise": "let ve const da içeriden görülür.",
        },
        n: "İçerideki kod dıştaki adları görür.",
        i: "Arama hangi yöne gider?",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 1, 9);
        const b = int(r, 10, 19);
        return {
          k: `
          let x = ${a};
          {
            let x = ${b};
            x++;
            console.log(x);
          }
          console.log(x);
          `,
          c: `
          ${b + 1}
          ${a}
          `,
          n: "Blok içindeki x ayrı bir addır; dıştaki değişmez.",
          i: "Kaç tane let x var?",
          t: [
            [`${b + 1}\n${b + 1}`, "Blok bitince dıştaki x yeniden görünür."],
          ],
        };
      },
      (r) => {
        const a = int(r, 1, 9);
        const b = int(r, 10, 19);
        return {
          k: `
          let x = ${a};
          function degistir() {
            x = ${b};
          }
          console.log(x);
          degistir();
          console.log(x);
          `,
          c: `
          ${a}
          ${b}
          `,
          n: "Fonksiyonda let olmadığı için dıştaki x değişir; ama yalnız çağrıldıktan sonra.",
          i: "Fonksiyonun içinde let var mı? Ne zaman çağrılıyor?",
          t: [
            [
              `${b}\n${b}`,
              "Fonksiyon tanımlandığında değil, çağrıldığında çalışır.",
            ],
            [`${a}\n${a}`, "let olmadığı için dıştaki x değişir."],
          ],
        };
      },
      {
        k: `
        const kat = 2;
        function hesap(kat) {
          return 10 * kat;
        }
        console.log(hesap(5), kat);
        `,
        c: "50 2",
        n: "Parametre de yerel bir addır ve dıştaki kat'ı gölgeler.",
        i: "Parametrenin adı dıştakiyle aynı.",
        t: [["20 2", "İçeride kat, parametreyle gelen 5'tir."]],
      },
    ],
    bosluk: [
      {
        s: "Fonksiyon dıştaki sayacı artırsın; yeni ad oluşturmasın.",
        k: `
        let ziyaret = 0;
        function gir() {
          ___ += 1;
        }
        gir();
        gir();
        console.log(ziyaret);
        `,
        a: [["ziyaret"]],
        c: "2",
        n: "let yazılmadığı için dıştaki ziyaret değişir.",
        i: "Var olan adı aynen yaz.",
        t: [
          [
            0,
            ["let ziyaret"],
            "let ile += birlikte yazılamaz; ayrıca yeni ad oluşurdu.",
          ],
        ],
      },
      {
        s: "İçeride hesaplanan değeri dışarı ver.",
        k: `
        function toplam() {
          const sonuc = 7 + 8;
          ___;
        }
        console.log(toplam());
        `,
        a: [["return sonuc"]],
        c: "15",
        n: "Yerel değişken dışarıdan görünmez; değeri return ile çıkar.",
        i: "return ve değişkenin adı.",
      },
      {
        s: "Döngü değişkeni döngünün dışına taşmasın.",
        k: `
        for (___ i = 0; i < 2; i++) {
          console.log(i);
        }
        console.log(typeof i);
        `,
        a: [["let"]],
        c: `
        0
        1
        undefined
        `,
        n: "let döngü değişkenini döngünün kapsamında tutar.",
        i: "var ile yazılsaydı son satır number olurdu.",
        t: [
          [0, ["var"], "var döngünün dışına taşar; typeof number verir."],
          [0, ["const"], "i++ const adı değiştiremez."],
        ],
      },
    ],
    kaynaklar: [
      mdn("Glossary/Scope", "Scope"),
      js("Statements/block", "Block statement"),
    ],
  }),

  ders("j04-hoisting", {
    neden:
      "Bazı adlar tanımlandığı satırdan önce kullanılabilir, bazıları hata verir. Bu farkı bilmek “Cannot access before initialization” iletisini anlaşılır yapar.",
    nerede: "Eski kodu okurken ve fonksiyonları dosyanın sonuna yazarken.",
    hedefler: [
      "function, var, let ve const'un öne alma davranışını ayırır.",
      "Geçici ölü bölge hatasını okur.",
    ],
    on: ["j04-kapsam"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "Fonksiyon tanımı önceden hazırdır",
        "Motor kodu çalıştırmadan önce tanımları tarar. function ile yazılan tanımlar baştan hazır olur; bu yüzden çağrı tanımdan önce gelebilir.",
        `
        console.log(kare(6));

        function kare(n) {
          return n * n;
        }
        `,
        "36",
      ),
      bolum(
        "let ve const hazır değildir",
        "Motor adın var olduğunu bilir ama tanım satırına gelene kadar kullandırmaz. Bu aralığa geçici ölü bölge denir. Ok fonksiyonları const ile yazıldığı için aynı kurala uyar.",
        `
        console.log(puan);
        let puan = 10;
        `,
        "",
        { hata: "ReferenceError" },
      ),
      bolum(
        "var undefined verir",
        "var ile yazılan adın yalnız kendisi öne alınır, değeri alınmaz. Hata görmezsin; sessizce undefined okursun. var'dan kaçınmanın bir nedeni de budur.",
        `
        console.log(sehir);
        var sehir = 'Van';
        console.log(sehir);
        `,
        `
        undefined
        Van
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Karşılaştırma",
        "Tablodaki davranış, adın tanım satırından önce kullanılması içindir.",
        undefined,
        undefined,
        tablo(
          ["Yazım", "Tanımdan önce"],
          ["function f() {}", "Çağrılabilir"],
          ["var x = 1", "undefined okunur"],
          ["let x = 1 / const x = 1", "ReferenceError"],
          ["const f = () => {}", "ReferenceError"],
        ),
      ),
      bolum(
        "Önemli olan satır sırası değil, çalışma sırasıdır",
        "Fonksiyonun gövdesinde sonradan tanımlanan bir ad kullanılabilir; yeter ki çağrı tanımdan sonra yapılsın.",
        `
        function goster() {
          console.log(mesaj);
        }
        const mesaj = 'Hazır';
        goster();
        `,
        "Hazır",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta fonksiyonu çağırmadan önce en az bildirimini yazman gerekir. JavaScript'te aynı dosyadaki function tanımı için buna gerek yoktur.",
      ),
    ],
    terimler: [
      [
        "öne alma",
        "hoisting",
        "Tanımların, kod çalışmadan önce kapsama kaydedilmesi.",
      ],
      [
        "geçici ölü bölge",
        "temporal dead zone",
        "let ya da const adın kapsamda olduğu ama henüz kullanılamadığı aralık.",
      ],
    ],
    hatalar: [
      [
        "Ok fonksiyonunu tanımından önce çağırmak",
        "const ile yazılan ad hazır değildir; ReferenceError oluşur.",
        "Çağrıyı tanımdan sonraya al ya da function kullan.",
      ],
      [
        "var ile undefined görünce değerin silindiğini sanmak",
        "Değer henüz atanmamıştır.",
        "let kullan; sorun hata iletisiyle görünür.",
      ],
    ],
    gercek: [
      "Birçok geliştirici dosyanın başına ana akışı, altına yardımcı function tanımlarını yazar; bu düzen öne alma sayesinde çalışır.",
    ],
    kavram: [
      {
        s: "Hangisi tanımından önce çağrılabilir?",
        d: "function topla() { … }",
        y: {
          "const topla = () => { … }":
            "const ad tanım satırına kadar kullanılamaz.",
          "let topla = function () { … }":
            "let ad tanım satırına kadar kullanılamaz.",
        },
        n: "function tanımı çalıştırmadan önce hazırlanır.",
        i: "Hangisi const ya da let ile başlamıyor?",
      },
      {
        s: "“Cannot access 'x' before initialization” ne anlatır?",
        d: "x, let ya da const satırına gelinmeden okundu",
        y: {
          "x hiç tanımlanmadı": "O durumda ileti “x is not defined” olur.",
          "x'in değeri null": "null bir değerdir; bu hatayı vermez.",
        },
        n: "Ad kapsamda var ama tanım satırı henüz çalışmadı.",
        i: "initialization: ilk değerin verilmesi.",
      },
      {
        s: "var x = 5; satırından önce console.log(x) ne yazar?",
        d: "undefined",
        y: {
          "5": "Yalnız ad öne alınır, değer alınmaz.",
          "Hata oluşur": "Hata let ve const'ta oluşur.",
        },
        n: "var adı baştan undefined ile hazırdır.",
        i: "Değer ne zaman atanıyor?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          console.log(uc(${n}));
          function uc(n) {
            return n * 3;
          }
          `,
          c: String(n * 3),
          n: "function tanımı baştan hazır olduğu için çağrı çalışır.",
          i: "Tanım function ile mi yazılmış?",
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          console.log(a);
          var a = ${n};
          console.log(a);
          `,
          c: `
          undefined
          ${n}
          `,
          n: "İlk satırda ad vardır ama değer henüz atanmamıştır.",
          i: "var ile yalnız ad öne alınır.",
          t: [[`${n}\n${n}`, "Değer, atama satırı çalışınca gelir."]],
        };
      },
      {
        k: `
        const yaz = () => console.log(renk);
        const renk = 'mavi';
        yaz();
        `,
        c: "mavi",
        n: "yaz çağrıldığında renk tanımlanmıştır.",
        i: "Çağrı hangi satırda?",
      },
    ],
    bosluk: [
      {
        s: "Çağrı tanımdan önce olduğu hâlde çalışsın.",
        k: `
        console.log(selam());
        ___ selam() {
          return 'Merhaba';
        }
        `,
        a: [["function"]],
        c: "Merhaba",
        n: "Yalnız function tanımları baştan hazırdır.",
        i: "Fonksiyon tanımının ilk sözcüğü.",
      },
      {
        s: "Ok fonksiyonunu doğru yerde çağır: tanımdan sonraki boşluğa çağrıyı yaz.",
        k: `
        const iki = (n) => n * 2;
        console.log(___);
        `,
        a: [["iki(8)", "iki(4) * 2", "iki(4)*2"]],
        c: "16",
        n: "Tanım satırı çalıştıktan sonra çağrı güvenlidir.",
        i: "Sonuç 16 olmalı.",
      },
      {
        s: "Hatayı gizlemeyen tanım sözcüğünü seç; sonuç aynı kalsın.",
        k: `
        ___ ad = 'Ece';
        ad = 'Ada';
        console.log(ad);
        `,
        a: [["let"]],
        c: "Ada",
        n: "let, tanımdan önce kullanmayı hata olarak bildirir ve yeniden atamaya izin verir.",
        i: "const yeniden atamaya izin vermez, var hatayı gizler.",
        t: [[0, ["const"], "İkinci satırda atama var; const hata verir."]],
      },
    ],
    kaynaklar: [
      mdn("Glossary/Hoisting", "Hoisting"),
      js(
        "Errors/Cant_access_lexical_declaration_before_init",
        "can't access lexical declaration before initialization",
      ),
    ],
  }),

  ders("j04-callback", {
    neden:
      "“Düğmeye basılınca şunu yap”, “liste bitince bunu çağır”: ne yapılacağını bir fonksiyon olarak verirsin. Bu fikir olayların, dizi metotlarının ve zamanlayıcıların temelidir.",
    nerede: "addEventListener, setTimeout, dizi metotları ve sıralama.",
    hedefler: [
      "Fonksiyonu değer olarak başka fonksiyona verir.",
      "f ile f() arasındaki farkı açıklar.",
    ],
    on: ["j04-kapsam"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Fonksiyonu değer olarak vermek",
        "Bir fonksiyonun adını parantezsiz yazınca fonksiyonun kendisini vermiş olursun. Alan taraf onu uygun zamanda çağırır. Verilen fonksiyona callback, yani geri çağrılan fonksiyon denir.",
        `
        function tekrarla(kez, is) {
          for (let i = 1; i <= kez; i++) {
            is(i);
          }
        }
        tekrarla(3, (n) => console.log('Tur', n));
        `,
        `
        Tur 1
        Tur 2
        Tur 3
        `,
      ),
      bolum(
        "f mi, f() mi?",
        "f fonksiyonun kendisidir. f() ise onu hemen çalıştırır ve sonucunu verir. Zamanlayıcıya f() yazarsan iş hemen yapılır, zamanlayıcının eline undefined geçer.",
        `
        const haber = () => console.log('Süre doldu');
        setTimeout(haber, 1000);
        console.log('Beklenirken bu satır çalışır');
        `,
        `
        Beklenirken bu satır çalışır
        Süre doldu
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Kuralı dışarıdan almak",
        "Aynı fonksiyon, verilen kurala göre farklı iş yapabilir. Dizi metotlarının filter'ı da böyle çalışır.",
        `
        function sec(liste, uygunMu) {
          const sonuc = [];
          for (const x of liste) {
            if (uygunMu(x)) sonuc.push(x);
          }
          return sonuc;
        }
        const notlar = [40, 75, 90, 55];
        console.log(sec(notlar, (n) => n >= 60));
        console.log(sec(notlar, (n) => n < 50));
        `,
        `
        [ 75, 90 ]
        [ 40 ]
        `,
      ),
      bolum(
        "Fazla değerler",
        "Çağıran taraf birden çok değer gönderebilir; callback istediğini alır. Dizi metotları öğe, sıra numarası ve diziyi gönderir. Hazır bir fonksiyonu doğrudan verirken bu bazen şaşırtır: parseInt ikinci değeri sayı tabanı sanır.",
        `
        console.log(['10', '10', '10'].map(parseInt));
        console.log(['10', '10', '10'].map((x) => parseInt(x, 10)));
        `,
        `
        [ 10, NaN, 2 ]
        [ 10, 10, 10 ]
        `,
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta fonksiyon göstericisi, std::function ya da lambda verilir ve türü bellidir. JavaScript'te her fonksiyon doğrudan değer olarak geçer; fonksiyon beklenen yere başka bir şey verilirse hata çağrı sırasında çıkar.",
      ),
    ],
    terimler: [
      [
        "geri çağırma fonksiyonu",
        "callback",
        "Başka bir fonksiyona verilen ve onun çağırdığı fonksiyon.",
      ],
      [
        "üst düzey fonksiyon",
        "higher-order function",
        "Fonksiyon alan ya da fonksiyon döndüren fonksiyon.",
      ],
    ],
    hatalar: [
      [
        "setTimeout(kaydet(), 1000) yazmak",
        "kaydet hemen çalışır; bir saniye sonra hiçbir şey olmaz.",
        "setTimeout(kaydet, 1000) ya da setTimeout(() => kaydet(5), 1000) yaz.",
      ],
      [
        "Callback içinde return unutmak",
        "Seçme kuralı undefined döndürür; hiçbir öğe seçilmez.",
        "Tek ifadeli ok fonksiyonu yaz ya da return ekle.",
      ],
    ],
    gercek: [
      "Harita uygulaması konum bulununca çalışacak fonksiyonu alır; konum birkaç saniye sonra gelir.",
      "Oyun motorları her karede çalışacak fonksiyonu callback olarak ister.",
    ],
    kavram: [
      {
        s: "Kaydet düğmesine basılınca kaydet fonksiyonu çalışsın. Hangisi doğru?",
        d: "dugme.addEventListener('click', kaydet)",
        y: {
          "dugme.addEventListener('click', kaydet())":
            "kaydet sayfa açılırken hemen çalışır; tıklamada çalışmaz.",
          "dugme.addEventListener('click', 'kaydet')":
            "Metin fonksiyon değildir.",
        },
        n: "Fonksiyonun kendisi verilir; çağrıyı tarayıcı yapar.",
        i: "Çağrıyı sen mi yapacaksın, tarayıcı mı?",
      },
      {
        s: "Callback nedir?",
        d: "Başka bir fonksiyona verilen ve onun çağırdığı fonksiyon",
        y: {
          "Kendini çağıran fonksiyon": "Bu özyinelemedir.",
          "Geriye değer döndürmeyen fonksiyon":
            "Callback değer de döndürebilir.",
        },
        n: "Adı “geri çağrılan” anlamından gelir.",
        i: "Çağıran kim?",
      },
      {
        s: "setTimeout(() => mesaj('Selam'), 500) neden ok fonksiyonu kullanır?",
        d: "Çağrıyı 500 ms sonraya bırakırken değer de verebilmek için",
        y: {
          "Daha hızlı çalıştığı için": "Hız farkı neden değildir.",
          "setTimeout yalnız ok fonksiyonu aldığı için": "Her fonksiyonu alır.",
        },
        n: "mesaj('Selam') doğrudan yazılsa hemen çalışırdı.",
        i: "mesaj('Selam') tek başına yazılsa ne olurdu?",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 2, 6);
        return {
          k: `
          const uygula = (n, is) => is(is(n));
          console.log(uygula(${a}, (x) => x + 10));
          `,
          c: String(a + 20),
          n: "is iki kez çağrılır; her çağrı 10 ekler.",
          i: "is(is(n)) içinde kaç çağrı var?",
          t: [[String(a + 10), "Fonksiyon iki kez uygulanıyor."]],
        };
      },
      {
        k: `
        setTimeout(() => console.log('sonra'), 0);
        console.log('önce');
        `,
        c: `
        önce
        sonra
        `,
        n: "Süre 0 olsa da callback, o anki kod bitince çalışır.",
        i: "Zamanlayıcı işi hemen yapmaz, sıraya koyar.",
        t: [
          ["sonra\nönce", "Zamanlayıcının işi, eldeki kod bitmeden başlamaz."],
        ],
      },
      (r) => {
        const s = int(r, 2, 5);
        return {
          k: `
          function herBiri(liste, is) {
            for (const x of liste) is(x);
          }
          let toplam = 0;
          herBiri([1, 2, 3], (x) => {
            toplam += x * ${s};
          });
          console.log(toplam);
          `,
          c: String(6 * s),
          n: `(1 + 2 + 3) × ${s} = ${6 * s}.`,
          i: "Callback her öğe için bir kez çalışır.",
        };
      },
    ],
    bosluk: [
      {
        s: "Zamanlayıcıya fonksiyonun kendisini ver.",
        k: `
        function zil() {
          console.log('Zil çaldı');
        }
        setTimeout(___, 200);
        console.log('Ders sürüyor');
        `,
        a: [["zil", "() => zil()", "()=>zil()"]],
        c: `
        Ders sürüyor
        Zil çaldı
        `,
        n: "Parantezsiz ad fonksiyonun kendisidir; zamanlayıcı onu sonra çağırır.",
        i: "Şimdi çağırma, yalnız adını ver.",
        t: [[0, ["zil()"], "Bu yazım zili hemen çalar."]],
      },
      {
        s: "Verilen kuralı her öğe için çağır.",
        k: `
        function kacTane(liste, kural) {
          let n = 0;
          for (const x of liste) {
            if (___) n++;
          }
          return n;
        }
        console.log(kacTane([4, 9, 12], (x) => x > 5));
        `,
        a: [["kural(x)", "kural(x) === true"]],
        c: "2",
        n: "kural bir fonksiyondur; öğeyi verip çağırırsın.",
        i: "Parametre olarak gelen fonksiyonu öğeyle çağır.",
        t: [
          [
            0,
            ["kural"],
            "Çağırmadan yazarsan fonksiyonun kendisi doğru sayılır; hepsi sayılır.",
          ],
        ],
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          s: "İki kat alan bir callback yaz.",
          k: `
          const uygula = (deger, is) => is(deger);
          console.log(uygula(${n}, (x) ___ x * 2));
          `,
          a: [["=>"]],
          c: String(n * 2),
          n: "Callback çoğu zaman yerinde, ok fonksiyonu olarak yazılır.",
          i: "Ok işareti.",
        };
      },
    ],
    kaynaklar: [
      mdn("Glossary/Callback_function", "Callback function"),
      mdn("Web/API/Window/setTimeout", "setTimeout"),
    ],
  }),

  ders("j04-closure", {
    neden:
      "Bir fonksiyon, yazıldığı yerdeki değişkenleri yanında taşır. Bu sayede dışarıdan bozulamayan bir sayaç ya da ayarı içinde saklayan bir fonksiyon yazabilirsin.",
    nerede:
      "Düğme olaylarında, React gibi kütüphanelerde, zamanlayıcılarda ve gizli durum tutmada.",
    hedefler: [
      "Closure'un hangi değişkenleri koruduğunu açıklar.",
      "Fonksiyon döndüren fonksiyon yazar.",
    ],
    on: ["j04-callback"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Değişkenini yanında taşıyan fonksiyon",
        "sayacYap bittiğinde n'nin de yok olmasını beklersin. Ama dönen fonksiyon n'yi hâlâ kullandığı için n yaşar. Fonksiyonun, yazıldığı yerdeki değişkenlerle birlikte durmasına closure denir.",
        `
        function sayacYap() {
          let n = 0;
          return () => {
            n++;
            return n;
          };
        }
        const say = sayacYap();
        console.log(say(), say(), say());
        `,
        "1 2 3",
      ),
      bolum(
        "Her çağrı yeni bir değişken kurar",
        "sayacYap iki kez çağrılırsa iki ayrı n oluşur. Sayaçlar birbirini etkilemez.",
        `
        const sayacYap = () => {
          let n = 0;
          return () => ++n;
        };
        const a = sayacYap();
        const b = sayacYap();
        a();
        a();
        console.log(a(), b());
        `,
        "3 1",
      ),
      bolum(
        "Ayarı içinde saklamak",
        "Fonksiyon üreten fonksiyonlar, bir değeri baştan verip sonra tekrar yazmamayı sağlar.",
        `
        const indirimYap = (oran) => (fiyat) => fiyat - fiyat * oran;
        const ogrenci = indirimYap(0.5);
        const uye = indirimYap(0.1);
        console.log(ogrenci(200), uye(200));
        `,
        "100 180",
      ),
    ],
    ayrinti: [
      bolum(
        "Değerin kopyası değil, kendisi",
        "Closure değişkenin o anki değerini değil, değişkenin kendisini tutar. Değişken sonradan değişirse fonksiyon yeni değeri görür.",
        `
        let ad = 'Ada';
        const yaz = () => console.log(ad);
        ad = 'Ece';
        yaz();
        `,
        "Ece",
      ),
      bolum(
        "Döngüde var tuzağı",
        "var ile bütün callback'ler aynı i'yi paylaşır; çalıştıklarında döngü bitmiş ve i 3 olmuştur. let her tur için ayrı bir i kurar.",
        `
        for (var i = 0; i < 3; i++) setTimeout(() => console.log('var', i), 0);
        for (let j = 0; j < 3; j++) setTimeout(() => console.log('let', j), 0);
        `,
        `
        var 3
        var 3
        var 3
        let 0
        let 1
        let 2
        `,
      ),
      bolum(
        "Gizli durum",
        "Dışarı yalnız izin verdiğin işlemleri verirsen bakiye doğrudan değiştirilemez.",
        `
        function hesapAc(bakiye) {
          return {
            yatir(t) { bakiye += t; },
            goster: () => bakiye,
          };
        }
        const h = hesapAc(100);
        h.yatir(50);
        console.log(h.goster(), h.bakiye);
        `,
        "150 undefined",
      ),
      bolum(
        "C++ ile farkı",
        "C++ lambda'sında yakalamayı sen seçersin; [&] ile yerel değişkeni başvuruyla alıp fonksiyondan döndürürsen değişken yok olduğu için tanımsız davranış oluşur. JavaScript'te motor değişkeni kullanıldığı sürece yaşatır.",
      ),
    ],
    terimler: [
      [
        "closure",
        "closure",
        "Fonksiyonun, yazıldığı kapsamdaki değişkenlerle birlikte saklanması.",
      ],
      [
        "fabrika fonksiyonu",
        "factory function",
        "Her çağrıda yeni bir nesne ya da fonksiyon üreten fonksiyon.",
      ],
    ],
    hatalar: [
      [
        "Closure'un eski değeri sakladığını sanmak",
        "Değişkenin kendisi tutulur; sonraki değişiklik görünür.",
        "Değeri dondurmak istersen yeni bir const'a kopyala.",
      ],
      [
        "Döngüde var ile callback oluşturmak",
        "Hepsi aynı değişkeni görür.",
        "let kullan.",
      ],
    ],
    gercek: [
      "Arama kutusunda yazma durunca istek gönderen fonksiyon, son zamanlayıcının numarasını closure içinde tutar.",
      "“Geri al” düğmesi, silinen öğeyi closure ile hatırlayabilir.",
    ],
    kavram: [
      {
        s: "İki ayrı sayacYap() çağrısından dönen fonksiyonlar neyi paylaşır?",
        d: "Hiçbir değişkeni; her birinin ayrı n'si vardır",
        y: {
          "Aynı n'yi": "Her çağrı yeni bir n oluşturur.",
          "Son değeri": "Değişkenler ayrıdır; değer aktarılmaz.",
        },
        n: "Fonksiyonun her çağrısı kendi yerel değişkenlerini kurar.",
        i: "let n = 0; satırı kaç kez çalışır?",
      },
      {
        s: "Ne yazılır?",
        k: `
        let x = 1;
        const f = () => x;
        x = 7;
        console.log(f());
        `,
        d: "7",
        y: {
          "1": "Closure değerin kopyasını değil değişkeni tutar.",
          undefined: "x f'nin yazıldığı kapsamda vardır.",
        },
        n: "f çağrıldığında x'in güncel değeri okunur.",
        i: "x ne zaman okunuyor?",
      },
      {
        s: "h.bakiye neden undefined?",
        k: `
        function ac(bakiye) {
          return { goster: () => bakiye };
        }
        const h = ac(10);
        `,
        d: "bakiye nesnenin özelliği değil, closure'daki değişkendir",
        y: {
          "bakiye silindi": "goster onu kullandığı için yaşar.",
          "Sayılar nesnede durmaz": "Durabilir; burada nesneye konmadı.",
        },
        n: "Dönen nesnede yalnız goster vardır; bakiyeye onun üstünden ulaşılır.",
        i: "return edilen nesnede hangi adlar var?",
      },
    ],
    cikti: [
      (r) => {
        const b = int(r, 2, 9);
        return {
          k: `
          function biriktir() {
            let toplam = 0;
            return (n) => (toplam += n);
          }
          const ekle = biriktir();
          ekle(${b});
          ekle(10);
          console.log(ekle(1));
          `,
          c: String(b + 11),
          n: "toplam çağrılar arasında korunur.",
          i: "toplam her çağrıda sıfırlanıyor mu?",
          t: [["1", "let toplam = 0 yalnız biriktir çağrılınca çalışır."]],
        };
      },
      (r) => {
        const a = int(r, 2, 5);
        const n = int(r, 3, 9);
        return {
          k: `
          const carp = (a) => (b) => a * b;
          const kat = carp(${a});
          console.log(kat(${n}), carp(10)(${n}));
          `,
          c: `${a * n} ${10 * n}`,
          n: `kat, a = ${a} değerini hatırlar. carp(10)(${n}) iki çağrıyı art arda yapar.`,
          i: "İlk çağrı a'yı, ikinci çağrı b'yi verir.",
        };
      },
      {
        k: `
        for (let i = 1; i <= 3; i++) {
          setTimeout(() => console.log(i), 0);
        }
        console.log('hazır');
        `,
        c: `
        hazır
        1
        2
        3
        `,
        n: "let her tur için ayrı i kurar; callback'ler sonra çalışır.",
        i: "Zamanlayıcılar döngü bitince çalışır.",
        t: [
          [
            "hazır\n4\n4\n4",
            "Bu sonuç var ile olurdu; let her turda ayrı bir i kurar.",
          ],
        ],
      },
    ],
    bosluk: [
      {
        s: "Sayaç değerini koruyan fonksiyonu döndür.",
        k: `
        function sayacYap() {
          let n = 0;
          ___ () => {
            n += 1;
            return n;
          };
        }
        const say = sayacYap();
        say();
        console.log(say());
        `,
        a: [["return"]],
        c: "2",
        n: "Dönen fonksiyon n'yi yanında taşır.",
        i: "İçteki fonksiyon dışarı verilmeli.",
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          s: "Önce oranı, sonra fiyatı alan fonksiyonu tamamla.",
          k: `
          const kat = (oran) => (sayi) => ___;
          const ucKat = kat(3);
          console.log(ucKat(${n}));
          `,
          a: [["oran * sayi", "sayi * oran"]],
          c: String(3 * n),
          n: "İçteki fonksiyon dıştaki parametreyi görür.",
          i: "İki parametreyi çarp.",
        };
      },
      {
        s: "Her tur kendi değişkenini tutsun.",
        k: `
        const isler = [];
        for (___ i = 0; i < 3; i++) {
          isler.push(() => i);
        }
        console.log(isler[0](), isler[2]());
        `,
        a: [["let"]],
        c: "0 2",
        n: "let her turda ayrı bir i kurar.",
        i: "var ile iki çağrı da 3 verirdi.",
        t: [[0, ["var"], "Bütün fonksiyonlar aynı i'yi görür; 3 3 yazılır."]],
      },
    ],
    kaynaklar: [rehber("Closures", "Closures")],
  }),
);
