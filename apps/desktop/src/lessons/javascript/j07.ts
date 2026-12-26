/** J07 Metin ve veri: metin işlemleri, hata yönetimi, JSON. */
import { EK } from "./j07-ek.ts";
import { bolum, ders, dersler, int, js, pick, rehber } from "./ortak.ts";

export const LESSONS = dersler(
  ders("j07-metin-islemleri", {
    neden:
      "Kullanıcı adındaki fazladan boşluk, büyük harfle yazılmış e-posta, virgülle ayrılmış etiketler: programların işlediği verinin çoğu metindir.",
    nerede: "Arama kutusu, form temizleme, dosya adı ayırma, ileti oluşturma.",
    hedefler: [
      "Metni arar, keser, böler ve birleştirir.",
      "Türkçe büyük-küçük harf dönüşümünü doğru yapar.",
    ],
    on: ["j05-dizi-metotlari"],
    sure: 35,
    zorluk: 2,
    giris: [
      bolum(
        "Uzunluk, karakter, arama",
        "Metnin karakterleri de 0'dan numaralanır. includes, startsWith ve endsWith doğru ya da yanlış verir.",
        `
        const dosya = 'rapor.pdf';
        console.log(dosya.length, dosya[0], dosya.at(-1));
        console.log(dosya.endsWith('.pdf'), dosya.includes('por'));
        `,
        `
        9 r f
        true true
        `,
      ),
      bolum(
        "Metin yerinde değişmez",
        "Metin metotları yeni bir metin döndürür, asıl metne dokunmaz. Sonucu saklamazsan değişiklik kaybolur.",
        `
        let ad = '  ada ';
        ad.trim();
        console.log('[' + ad + ']');
        ad = ad.trim();
        console.log('[' + ad + ']');
        `,
        `
        [  ada ]
        [ada]
        `,
      ),
      bolum(
        "Bölmek ve birleştirmek",
        "split metni diziye, join diziyi metne çevirir. Arada dizi metotlarını kullanabilirsin.",
        `
        const satir = 'elma, armut,  muz';
        const meyveler = satir.split(',').map((m) => m.trim());
        console.log(meyveler);
        console.log(meyveler.join(' | '));
        `,
        `
        [ 'elma', 'armut', 'muz' ]
        elma | armut | muz
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Kesmek ve değiştirmek",
        "slice(bas, son) son numarasını almaz. replace ilk eşleşmeyi, replaceAll hepsini değiştirir. padStart metni belli uzunluğa tamamlar.",
        `
        const tarih = '2026-12-24';
        console.log(tarih.slice(0, 4));
        console.log(tarih.replaceAll('-', '.'));
        console.log(String(7).padStart(2, '0'));
        `,
        `
        2026
        2026.12.24
        07
        `,
      ),
      bolum(
        "Türkçe i ve ı",
        "toUpperCase dil bilmez ve i harfini I yapar. Türkçe metinde toLocaleUpperCase('tr') ve toLocaleLowerCase('tr') kullan. Karşılaştırmada iki yanı da aynı yolla küçült.",
        `
        console.log('istanbul'.toUpperCase());
        console.log('istanbul'.toLocaleUpperCase('tr'));
        console.log('IŞIK'.toLocaleLowerCase('tr'));
        `,
        `
        ISTANBUL
        İSTANBUL
        ışık
        `,
      ),
      bolum(
        "Basit bir arama",
        "Kullanıcının yazdığını ve aranan metni küçük harfe çevirip karşılaştırırsan büyük-küçük harf farkı ortadan kalkar.",
        `
        const urunler = ['İnce Defter', 'Kalem', 'Defter Kabı'];
        const ara = 'DEFTER';
        const k = ara.toLocaleLowerCase('tr');
        console.log(urunler.filter((u) => u.toLocaleLowerCase('tr').includes(k)));
        `,
        "[ 'İnce Defter', 'Defter Kabı' ]",
      ),
      bolum(
        "C++ ile farkı",
        "std::string yerinde değişir: s[0] = 'A' geçerlidir. JavaScript'te metnin karakterine atama etkisizdir. İki dilde de == (JavaScript'te ===) içeriği karşılaştırır.",
      ),
    ],
    terimler: [
      [
        "değişmez",
        "immutable",
        "Oluştuktan sonra içeriği değiştirilemeyen değer; metinler böyledir.",
      ],
      ["ayırıcı", "separator", "split ve join'in kullandığı ara metin."],
    ],
    hatalar: [
      [
        "ad.trim(); yazıp sonucu kullanmamak",
        "Asıl metin değişmez.",
        "ad = ad.trim(); yaz.",
      ],
      [
        "Türkçe metinde toUpperCase kullanmak",
        "i, I olur; “KIRMIZI” ile “kırmızı” eşleşmez.",
        "toLocaleUpperCase('tr') kullan.",
      ],
      [
        "replace ile hepsini değiştirmeyi beklemek",
        "Metin verilirse yalnız ilk eşleşme değişir.",
        "replaceAll kullan.",
      ],
    ],
    gercek: [
      "E-posta alanı kaydedilmeden önce trim ve küçük harfe çevirmeyle temizlenir.",
      "Dosya uzantısı: ad.split('.').at(-1).",
    ],
    kavram: [
      {
        s: "ad = ' ece' iken ad.trim(); satırından sonra ad nedir?",
        d: "' ece' (değişmez)",
        y: {
          "'ece'": "trim yeni metin döndürür; saklanmadı.",
          undefined: "ad değişkenine dokunulmadı.",
        },
        n: "Metin metotları asıl metni değiştirmez.",
        i: "Sonuç bir yere atanıyor mu?",
      },
      {
        s: "'a-b-c'.replace('-', '+') ne verir?",
        d: "a+b-c",
        y: {
          "a+b+c": "Hepsi için replaceAll gerekir.",
          "a-b-c": "İlk eşleşme değişir.",
        },
        n: "replace metinle çağrılınca yalnız ilkini değiştirir.",
        i: "Kaç eşleşme değişir?",
      },
      {
        s: "'izmir' sözcüğünü Türkçe kuralla büyük harfe çeviren hangisi?",
        d: "'izmir'.toLocaleUpperCase('tr')",
        y: {
          "'izmir'.toUpperCase()": "IZMIR verir.",
          "'izmir'.upper()": "JavaScript'te böyle bir metot yoktur.",
        },
        n: "'tr' verildiğinde i, İ olur.",
        i: "Dilin adını alan metot hangisi?",
      },
    ],
    cikti: [
      (r) => {
        const s = pick(r, ["kalem", "defter", "silgi"]);
        const b = int(r, 1, 2);
        return {
          k: `
          const s = '${s}';
          console.log(s.slice(${b}, ${b + 2}), s.length);
          `,
          c: `${s.slice(b, b + 2)} ${s.length}`,
          n: "Bitiş numarasındaki karakter alınmaz; asıl metin değişmez.",
          i: "Karakterleri 0'dan numaralandır.",
          t: [
            [
              `${s.slice(b, b + 3)} ${s.length}`,
              "Bitiş numarası dahil değildir.",
            ],
          ],
        };
      },
      (r) => {
        const y = int(r, 2020, 2030);
        const a = int(r, 1, 9);
        return {
          k: `
          const [yil, ay] = '${y}-0${a}-15'.split('-');
          console.log(Number(ay) + '/' + yil);
          `,
          c: `${a}/${y}`,
          n: "split üç metin verir; Number baştaki sıfırı atar.",
          i: "ay önce '0" + a + "' metnidir.",
          t: [
            [
              `0${a}/${y}`,
              "Number('0" + a + "') sayıya çevirir; baştaki sıfır kalmaz.",
            ],
          ],
        };
      },
      {
        k: `
        let s = 'Merhaba';
        s.toUpperCase();
        console.log(s);
        s = s.replace('a', 'e');
        console.log(s);
        `,
        c: `
        Merhaba
        Merheba
        `,
        n: "İlk satırın sonucu saklanmadı. replace yalnız ilk a'yı değiştirdi.",
        i: "Hangi satırda sonuç s'ye atanıyor?",
        t: [
          ["MERHABA\nMERHEBA", "toUpperCase asıl metni değiştirmez."],
          ["Merhaba\nMerhebe", "replace yalnız ilk eşleşmeyi değiştirir."],
        ],
      },
    ],
    bosluk: [
      {
        s: "Baştaki ve sondaki boşlukları at.",
        k: "console.log('  Ada '.___().length);",
        a: [["trim"]],
        c: "3",
        n: "trim iki uçtaki boşlukları siler.",
        i: "“Kırpmak”.",
      },
      {
        s: "Virgülle ayrılmış metni diziye çevir.",
        k: "console.log('a,b,c'.___(___));",
        a: [["split"], ["','"]],
        c: "[ 'a', 'b', 'c' ]",
        n: "split ayırıcıya göre böler.",
        i: "“Böl” ve ayırıcı.",
        t: [[0, ["join"], "join dizinin metodudur; ters yönde çalışır."]],
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          s: "Dakikayı iki basamaklı göster.",
          k: `
          const dakika = ${n};
          console.log('12:' + String(dakika).padStart(___, '0'));
          `,
          a: [["2"]],
          c: `12:0${n}`,
          n: "padStart(2, '0') metni iki karaktere tamamlar.",
          i: "Toplam kaç karakter olmalı?",
          t: [[0, ["1"], "Metin zaten bir karakter; sıfır eklenmez."]],
        };
      },
    ],
    kaynaklar: [
      js("Global_Objects/String", "String"),
      js("Global_Objects/String/toLocaleUpperCase", "toLocaleUpperCase"),
    ],
  }),

  ders("j07-hata-yonetimi", {
    neden:
      "Bozuk veri, yanlış girdi ve kesilen bağlantı olağandır. try ile catch, programın durmak yerine anlaşılır bir yol izlemesini sağlar.",
    nerede:
      "Dosya ve ağ işlerinde, kullanıcı verisini çözerken, kendi kurallarını denetlerken.",
    hedefler: [
      "try, catch ve finally akışını izler.",
      "throw new Error ile anlamlı hata bildirir.",
    ],
    on: ["j07-metin-islemleri", "j06-nesneler"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Hatayı yakalamak",
        "try içinde hata oluşursa kalan satırlar atlanır ve catch çalışır. Hata nesnesinin name ve message özellikleri ne olduğunu söyler. Program catch'ten sonra devam eder.",
        `
        try {
          console.log('başla');
          JSON.parse('{bozuk');
          console.log('buraya gelinmez');
        } catch (hata) {
          console.log('Veri okunamadı:', hata.name);
        }
        console.log('devam');
        `,
        `
        başla
        Veri okunamadı: SyntaxError
        devam
        `,
      ),
      bolum(
        "Kendi hatanı bildirmek",
        "throw fonksiyonu o noktada bitirir ve hatayı çağırana taşır. Yakalayan olmazsa program durur. Metin değil, new Error(...) fırlat; hatanın oluştuğu satır bilgisi onunla gelir.",
        `
        function cek(bakiye, tutar) {
          if (tutar > bakiye) {
            throw new Error('Bakiye yetersiz');
          }
          return bakiye - tutar;
        }
        try {
          console.log(cek(100, 30));
          console.log(cek(100, 500));
        } catch (e) {
          console.log('Hata:', e.message);
        }
        `,
        `
        70
        Hata: Bakiye yetersiz
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "finally her durumda çalışır",
        "Hata olsa da olmasa da, hatta return olsa bile finally çalışır. “Yükleniyor” yazısını kaldırmak gibi toparlama işleri içindir.",
        `
        function dene(hataOlsun) {
          try {
            if (hataOlsun) throw new Error('x');
            return 'tamam';
          } catch {
            return 'yakalandı';
          } finally {
            console.log('toparlandı');
          }
        }
        console.log(dene(false));
        console.log(dene(true));
        `,
        `
        toparlandı
        tamam
        toparlandı
        yakalandı
        `,
      ),
      bolum(
        "Hata türleri",
        "TypeError değerin o işe uygun olmadığını, ReferenceError adın bulunmadığını, RangeError değerin sınır dışında olduğunu anlatır. Yalnız beklediğin hatayı ele al, tanımadığını yeniden fırlat.",
        `
        function dene(is) {
          try {
            is();
          } catch (e) {
            if (e instanceof TypeError) console.log('Tür sorunu');
            else console.log(e.name);
          }
        }
        dene(() => null.ad);
        dene(() => yokBoyle);
        dene(() => (1.5).toFixed(200));
        `,
        `
        Tür sorunu
        ReferenceError
        RangeError
        `,
      ),
      bolum(
        "Boş catch bırakma",
        "Hatayı sessizce yutan catch sorunu gizler; aylar sonra yanlış veriyle ortaya çıkar. En azından kaydet ya da kullanıcıya ne yapabileceğini söyle.",
      ),
      bolum(
        "C++ ile farkı",
        "Yapı benzerdir; fakat C++'ta finally yoktur, toparlama yıkıcıya (RAII) bırakılır. C++'ta birden çok catch türle seçilir; JavaScript'te tek catch vardır ve türü instanceof ile sen sorarsın.",
      ),
    ],
    terimler: [
      ["istisna", "exception", "Olağan akışı kesip yukarı taşınan hata."],
      ["fırlatmak", "throw", "Hatayı bildirip çağırana göndermek."],
      ["yakalamak", "catch", "Fırlatılan hatayı ele almak."],
    ],
    hatalar: [
      [
        "throw 'Hata oldu' yazmak",
        "Metnin name, message ve yer bilgisi yoktur.",
        "throw new Error('Hata oldu') yaz.",
      ],
      [
        "Bütün programı tek try içine almak",
        "Hangi adımın bozulduğu anlaşılmaz.",
        "Yalnız hata bekleyen adımı sar.",
      ],
    ],
    gercek: [
      "Ödeme sayfası bağlantı kesilince “Tekrar dene” gösterir; hatayı yakalamasa sayfa donmuş görünürdü.",
      "Ayar dosyası bozuksa program varsayılan ayarla açılır ve durumu bildirir.",
    ],
    kavram: [
      {
        s: "try içinde hata oluşursa kalan try satırları ne olur?",
        d: "Atlanır, catch'e geçilir",
        y: {
          "catch'ten sonra çalışır":
            "Geri dönülmez; catch'ten sonrasına devam edilir.",
          "Hepsi çalışır, sonra catch gelir":
            "Hata oluştuğu anda blok bırakılır.",
        },
        n: "Hata try bloğunu o noktada bitirir.",
        i: "Hata akışı nereye götürür?",
      },
      {
        s: "Yakalanmayan throw ne yapar?",
        d: "Programı hatayla durdurur",
        y: {
          "Yalnız konsola yazar": "console.error yazar; throw akışı keser.",
          "Sonraki satıra geçer": "throw'dan sonraki satır çalışmaz.",
        },
        n: "Hata yakalayan bulunana kadar yukarı taşınır.",
        i: "Hiç catch yoksa?",
      },
      {
        s: "Hatalı da bitse “Yükleniyor” yazısının kalkması için nereye yazılır?",
        d: "finally bloğuna",
        y: {
          "try bloğunun sonuna": "Hata olursa oraya gelinmez.",
          "catch bloğuna": "Hata olmazsa çalışmaz.",
        },
        n: "finally iki durumda da çalışır.",
        i: "“Sonunda”.",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 1, 9);
        const neg = r() < 0.5;
        return {
          k: `
          function kok(n) {
            if (n < 0) throw new Error('eksi');
            return n * 2;
          }
          try {
            console.log('A');
            console.log(kok(${neg ? -n : n}));
            console.log('B');
          } catch (e) {
            console.log(e.message);
          }
          `,
          c: neg ? "A\neksi" : `A\n${n * 2}\nB`,
          n: neg
            ? "Hata fırlatılınca B satırına gelinmez."
            : "Hata yok; catch çalışmaz.",
          i: "Verilen değer eksi mi?",
          t: neg
            ? [["A\neksi\nB", "Hatadan sonra try içine geri dönülmez."]]
            : [],
        };
      },
      {
        k: `
        try {
          console.log(1);
        } catch {
          console.log(2);
        } finally {
          console.log(3);
        }
        console.log(4);
        `,
        c: `
        1
        3
        4
        `,
        n: "Hata olmadığı için catch atlanır; finally her zaman çalışır.",
        i: "Hata var mı?",
        t: [["1\n2\n3\n4", "catch yalnız hata olursa çalışır."]],
      },
      {
        k: `
        try {
          const x = undefined;
          x.ad;
        } catch (e) {
          console.log(e.name);
          console.log(e instanceof Error);
        }
        `,
        c: `
        TypeError
        true
        `,
        n: "undefined'ın özelliği okunamaz; bu TypeError'dır ve bütün hatalar Error ailesindendir.",
        i: "Ad var, ama değeri bu işe uygun değil.",
        t: [["ReferenceError\ntrue", "x tanımlı; sorun değerin türünde."]],
      },
    ],
    bosluk: [
      {
        s: "Kurala uymayan yaşı hata olarak bildir.",
        k: `
        function yasDenetle(y) {
          if (y < 0) ___ ___ Error('Yaş eksi olamaz');
          return y;
        }
        try {
          yasDenetle(-1);
        } catch (e) {
          console.log(e.message);
        }
        `,
        a: [["throw"], ["new"]],
        c: "Yaş eksi olamaz",
        n: "throw new Error(ileti) hatayı oluşturup fırlatır.",
        i: "“Fırlat” ve “yeni”.",
        t: [[0, ["return"], "return hatayı fırlatmaz; değer olarak döndürür."]],
      },
      {
        s: "Hata olursa yedek değeri kullan.",
        k: `
        let ayar;
        ___ {
          ayar = JSON.parse('bozuk');
        } ___ {
          ayar = { dil: 'tr' };
        }
        console.log(ayar.dil);
        `,
        a: [["try"], ["catch"]],
        c: "tr",
        n: "JSON.parse hata fırlatır; catch varsayılan ayarı koyar.",
        i: "“Dene” ve “yakala”.",
      },
      {
        s: "Hatanın iletisini yazdır.",
        k: `
        try {
          throw new Error('Dosya yok');
        } catch (hata) {
          console.log(hata.___);
        }
        `,
        a: [["message"]],
        c: "Dosya yok",
        n: "message, Error'a verdiğin metindir.",
        i: "“İleti” sözcüğünün İngilizcesi.",
        t: [[0, ["name"], "name hatanın türünü verir: Error."]],
      },
    ],
    kaynaklar: [
      js("Statements/try...catch", "try...catch"),
      js("Global_Objects/Error", "Error"),
    ],
  }),

  ders("j07-json", {
    neden:
      "Nesneyi dosyaya ya da ağa yazmak için metne çevirmen gerekir. JSON bunun ortak biçimidir; neredeyse her sunucu onu konuşur.",
    nerede: "Sunucu yanıtları, ayar dosyaları, tarayıcının yerel kaydı.",
    hedefler: [
      "JSON.stringify ve JSON.parse ile çevirir.",
      "JSON'un nesne yazımından farkını ve neyi taşıyamadığını bilir.",
    ],
    on: ["j07-hata-yonetimi"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Nesneden metne, metinden nesneye",
        "stringify metin üretir; parse metinden yeni bir nesne kurar. JSON metninde özellik adları her zaman çift tırnaklıdır.",
        `
        const urun = { ad: 'Defter', fiyat: 45 };
        const metin = JSON.stringify(urun);
        console.log(metin, typeof metin);
        const geri = JSON.parse(metin);
        console.log(geri.fiyat + 5);
        `,
        `
        {"ad":"Defter","fiyat":45} string
        50
        `,
      ),
      bolum(
        "Okunaklı yazmak",
        "Üçüncü parametre girinti sayısıdır.",
        `
        console.log(JSON.stringify({ dil: 'tr', boyut: 14 }, null, 2));
        `,
        `
        {
          "dil": "tr",
          "boyut": 14
        }
        `,
      ),
      bolum(
        "Bozuk metin hata fırlatır",
        "Dışarıdan gelen metin bozuk olabilir. parse çağrısını try içine al.",
        `
        function oku(metin) {
          try {
            return JSON.parse(metin);
          } catch {
            return null;
          }
        }
        console.log(oku('{"a": 1}'));
        console.log(oku("{'a': 1}"));
        `,
        `
        { a: 1 }
        null
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "JSON'un taşıyamadıkları",
        "undefined ve fonksiyon özellikleri atlanır. NaN null olur. Tarih metne çevrilir ve parse edince tarih değil metin olarak kalır.",
        `
        const n = { a: undefined, f() {}, s: NaN, t: new Date(0) };
        console.log(JSON.stringify(n));
        `,
        `{"s":null,"t":"1970-01-01T00:00:00.000Z"}`,
      ),
      bolum(
        "JSON ile nesne yazımı arasındaki fark",
        "JSON'da çift tırnak zorunludur, yorum ve sondaki virgül yoktur. Bu yüzden geçerli bir JavaScript nesnesi geçerli JSON olmayabilir.",
        `
        const dene = (m) => {
          try {
            JSON.parse(m);
            return 'geçerli';
          } catch {
            return 'geçersiz';
          }
        };
        console.log(dene('{"a": 1}'), dene('{a: 1}'), dene('{"a": 1,}'), dene('[1, true, null]'));
        `,
        "geçerli geçersiz geçersiz geçerli",
      ),
      bolum(
        "C++ ile farkı",
        "C++ standart kütüphanesinde JSON desteği yoktur; ek kütüphane gerekir. JavaScript'te JSON nesnesi dilin parçasıdır.",
      ),
    ],
    terimler: [
      [
        "JSON",
        "JavaScript Object Notation",
        "Veriyi metin olarak taşımanın yaygın biçimi.",
      ],
      [
        "metne çevirme",
        "serialization",
        "Nesneyi saklanabilir ya da gönderilebilir metne dönüştürmek.",
      ],
      ["çözümleme", "parsing", "Metni okuyup veri yapısına çevirmek."],
    ],
    hatalar: [
      [
        "Metnin özelliğini okumak: metin.fiyat",
        "JSON metni string'dir; undefined gelir.",
        "Önce JSON.parse(metin) yap.",
      ],
      [
        "Nesneyi '' + nesne ile metne çevirmek",
        "“[object Object]” yazılır.",
        "JSON.stringify kullan.",
      ],
      [
        "JSON'da tek tırnak kullanmak",
        "parse SyntaxError verir.",
        "Çift tırnak kullan; metni elle değil stringify ile üret.",
      ],
    ],
    gercek: [
      'Hava durumu sunucusu { "sehir": "Ankara", "derece": 7 } gibi bir metin gönderir.',
      "package.json dosyası projenin adını ve bağımlılıklarını JSON olarak tutar.",
    ],
    kavram: [
      {
        s: "Hangisi geçerli JSON'dur?",
        d: '{"ad": "Ada"}',
        y: {
          '{ad: "Ada"}': "Özellik adı çift tırnaklı olmalı.",
          "{'ad': 'Ada'}": "Tek tırnak kabul edilmez.",
          '{"ad": "Ada",}': "Sondaki virgül kabul edilmez.",
        },
        n: "Adlar ve metinler çift tırnakla yazılır, sonda virgül olmaz.",
        i: "Tırnak türüne ve virgüllere bak.",
      },
      {
        s: "JSON.stringify([1, 2]) sonucunun türü nedir?",
        d: "string",
        y: {
          object: "Dizi metne çevrildi.",
          array: "typeof'un array diye bir sonucu yoktur.",
        },
        n: "stringify her zaman metin üretir.",
        i: "“string-ify”.",
      },
      {
        s: "stringify edilince hangi özellik kaybolur?",
        d: "Değeri fonksiyon olan",
        y: {
          "Değeri null olan": "null JSON'da vardır.",
          "Değeri dizi olan": "Diziler taşınır.",
        },
        n: "JSON yalnız veri taşır.",
        i: "Hangisi veri değil davranıştır?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 1, 20);
        return {
          k: `
          const m = '{"adet": ${n}, "ad": "Kalem"}';
          const u = JSON.parse(m);
          console.log(m.adet, u.adet * 2);
          `,
          c: `undefined ${n * 2}`,
          n: "m bir metindir; adet özelliği yoktur. u ise nesnedir.",
          i: "m ile u'nun türleri aynı mı?",
          t: [[`${n} ${n * 2}`, "m metindir; özelliği okunamaz."]],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          const a = { x: ${n}, y: [1, 2], z: undefined };
          console.log(JSON.stringify(a));
          `,
          c: `{"x":${n},"y":[1,2]}`,
          n: "undefined değerli özellik atlanır; boşluk konmaz.",
          i: "undefined JSON'da var mı?",
        };
      },
      {
        k: `
        const a = { liste: [1] };
        const b = JSON.parse(JSON.stringify(a));
        b.liste.push(2);
        console.log(a.liste.length, b.liste.length);
        `,
        c: "1 2",
        n: "parse baştan yeni nesne kurar; b, a'dan tamamen bağımsızdır.",
        i: "b, a ile bir şey paylaşıyor mu?",
      },
    ],
    bosluk: [
      {
        s: "Nesneyi metne çevir.",
        k: "console.log(JSON.___({ a: 1 }));",
        a: [["stringify"]],
        c: '{"a":1}',
        n: "stringify metin üretir.",
        i: "“Metinleştir”.",
        t: [[0, ["parse"], "parse ters yönde çalışır."]],
      },
      {
        s: "Metinden sayıyı oku.",
        k: `
        const yanit = '{"derece": 7}';
        const veri = JSON.___(yanit);
        console.log(veri.derece);
        `,
        a: [["parse"]],
        c: "7",
        n: "parse metinden nesne kurar.",
        i: "“Çözümle”.",
        t: [
          [
            0,
            ["stringify"],
            "Metni yeniden metne çevirir; derece undefined olur.",
          ],
        ],
      },
      {
        s: "İki boşluk girintiyle yaz.",
        k: "console.log(JSON.stringify([1], null, ___));",
        a: [["2"]],
        c: `
        [
          1
        ]
        `,
        n: "Üçüncü parametre girintidir.",
        i: "Çıktıdaki girintiyi say.",
      },
    ],
    kaynaklar: [
      js("Global_Objects/JSON", "JSON"),
      rehber("Working_with_objects", "Working with objects"),
    ],
  }),
  ...EK,
);
