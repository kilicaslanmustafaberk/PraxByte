/** J09 Asenkron: zamanlayıcılar, Promise, async/await, fetch, olay döngüsü. */
import { EK } from "./j09-ek.ts";
import {
  api,
  bolum,
  ders,
  dersler,
  int,
  js,
  mdn,
  pick,
  rehber,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("j09-asenkron", {
    neden:
      "Sunucudan yanıt gelmesi bir saniye sürebilir. O sırada sayfa donmamalı, düğmeler çalışmalıdır. Asenkron kod, beklerken başka iş yapabilmenin yoludur.",
    nerede: "Ağ istekleri, zamanlayıcılar, dosya okuma, animasyon.",
    hedefler: [
      "setTimeout ve setInterval kullanır, durdurur.",
      "Kodun yazılış sırası ile çalışma sırasını ayırır.",
    ],
    on: ["j04-callback", "j08-olaylar"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Yazılış sırası, çalışma sırası değildir",
        "setTimeout verilen süre dolunca çalışacak bir iş bırakır ve hemen geri döner. Program beklemez; sıradaki satıra geçer. Süre milisaniyedir: 1000 bir saniye eder.",
        `
        console.log('Çayı koy');
        setTimeout(() => console.log('Su kaynadı'), 1000);
        console.log('Masayı hazırla');
        `,
        `
        Çayı koy
        Masayı hazırla
        Su kaynadı
        `,
      ),
      bolum(
        "Yinelenen iş",
        "setInterval işi belli aralıkla tekrarlar ve bir numara döndürür. clearInterval bu numarayla durdurur. Durdurmazsan sayfa kapanana kadar sürer.",
        `
        let kalan = 3;
        const no = setInterval(() => {
          console.log(kalan);
          kalan--;
          if (kalan === 0) {
            clearInterval(no);
            console.log('Başla!');
          }
        }, 1000);
        `,
        `
        3
        2
        1
        Başla!
        `,
      ),
      bolum(
        "Süre bir alt sınırdır",
        "Zamanlayıcı “en erken” bu kadar sonra çalışır. O anda başka kod çalışıyorsa bitmesini bekler. Bu yüzden süre 0 olsa da iş, eldeki kod bittikten sonra yapılır.",
        `
        setTimeout(() => console.log('zamanlayıcı'), 0);
        let t = 0;
        for (let i = 0; i < 100000; i++) t += i;
        console.log('döngü bitti');
        `,
        `
        döngü bitti
        zamanlayıcı
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Vazgeçmek",
        "clearTimeout henüz çalışmamış işi iptal eder. Arama kutusunda her tuşta istek göndermek yerine, kullanıcı durunca bir kez göndermek için kullanılır.",
        `
        let bekleyen;
        function ara(metin) {
          clearTimeout(bekleyen);
          bekleyen = setTimeout(() => console.log('Aranıyor:', metin), 300);
        }
        ara('d');
        ara('de');
        ara('defter');
        `,
        "Aranıyor: defter",
      ),
      bolum(
        "Asenkron sonucu return ile alamazsın",
        "Fonksiyon zamanlayıcıyı kurup hemen biter. İçerideki return, dıştaki fonksiyonun sonucu olmaz. Sonucu callback ya da sonraki derste göreceğin Promise ile taşırsın.",
        `
        function getir() {
          let sonuc;
          setTimeout(() => {
            sonuc = 42;
          }, 100);
          return sonuc;
        }
        console.log(getir());
        `,
        "undefined",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta std::this_thread::sleep_for iş parçacığını durdurur; başka iş için ikinci iş parçacığı açarsın. JavaScript'te sayfa kodu tek iş parçacığında çalışır; beklemek durmak değil, işi sıraya bırakmaktır.",
      ),
    ],
    terimler: [
      [
        "asenkron",
        "asynchronous",
        "Sonucu daha sonra gelen, beklerken programı durdurmayan iş.",
      ],
      [
        "senkron",
        "synchronous",
        "Sırayla, biri bitmeden diğeri başlamayan iş.",
      ],
      [
        "zamanlayıcı",
        "timer",
        "İşi belli süre sonra ya da aralıkla çalıştıran araç.",
      ],
    ],
    hatalar: [
      [
        "setTimeout'tan sonraki satırın bekleyeceğini sanmak",
        "Sonraki satır hemen çalışır.",
        "Beklemesi gereken kodu callback'in içine koy.",
      ],
      [
        "setInterval'ı durdurmamak",
        "İş, sayfa kapanana kadar yinelenir.",
        "Numarayı sakla ve clearInterval çağır.",
      ],
    ],
    gercek: [
      "“Kod gönderildi, 60 saniye sonra yeniden iste” sayacı setInterval ile yapılır.",
      "Bildirim kutusu setTimeout ile birkaç saniye sonra kapanır.",
    ],
    kavram: [
      {
        s: "setTimeout(f, 0) ne zaman çalışır?",
        d: "O an çalışan kod bittikten sonra",
        y: {
          "Hemen, o satırda": "İş sıraya konur; eldeki kod önce biter.",
          "Hiç çalışmaz": "0 geçerli bir süredir.",
        },
        n: "Süre dolsa da sıra gelmeden çalışmaz.",
        i: "Sıradaki satırlar ne olacak?",
      },
      {
        s: "setInterval nasıl durdurulur?",
        d: "Döndürdüğü numarayla clearInterval çağrılarak",
        y: {
          "break ile": "break yalnız döngü ve switch içindir.",
          "return ile":
            "Yalnız o çalışmayı bitirir; sonraki tekrar yine gelir.",
        },
        n: "clearInterval(no) sonraki tekrarları iptal eder.",
        i: "setInterval ne döndürür?",
      },
      {
        s: "Tarayıcı ağ yanıtını beklerken neden donmaz?",
        d: "Bekleyen iş sıraya bırakılır, kod akışı sürer",
        y: {
          "Kod daha hızlı çalıştığı için": "Hızla ilgisi yok; beklenmez.",
          "Sayfa kapatılıp açıldığı için": "Sayfa açık kalır.",
        },
        n: "Yanıt gelince ilgili fonksiyon çağrılır.",
        i: "Beklemek ile durmak aynı mı?",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 1, 4) * 100;
        return {
          k: `
          setTimeout(() => console.log('A'), ${a + 200});
          setTimeout(() => console.log('B'), ${a});
          console.log('C');
          `,
          c: `
          C
          B
          A
          `,
          n: "Önce eldeki kod biter, sonra süresi kısa olan çalışır.",
          i: "Süreleri karşılaştır.",
          t: [
            ["A\nB\nC", "Yazılış sırası çalışma sırası değildir."],
            ["C\nA\nB", "B'nin süresi daha kısa."],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          k: `
          let i = 0;
          const no = setInterval(() => {
            i++;
            console.log(i);
            if (i === ${n}) clearInterval(no);
          }, 100);
          `,
          c: Array.from({ length: n }, (_, i) => i + 1).join("\n"),
          n: `i ${n} olunca zamanlayıcı durdurulur.`,
          i: "Durdurma koşuluna bak.",
        };
      },
      {
        k: `
        const no = setTimeout(() => console.log('bildirim'), 500);
        console.log('bekle');
        clearTimeout(no);
        console.log('vazgeçildi');
        `,
        c: `
        bekle
        vazgeçildi
        `,
        n: "İş çalışmadan iptal edildi.",
        i: "clearTimeout ne yapar?",
        t: [["bekle\nvazgeçildi\nbildirim", "İptal edilen iş hiç çalışmaz."]],
      },
    ],
    bosluk: [
      {
        s: "İletiyi yarım saniye sonra yazdır.",
        k: `
        setTimeout(() => console.log('Zil'), ___);
        setTimeout(() => console.log('Önce ben'), 400);
        `,
        a: [["500"]],
        c: `
        Önce ben
        Zil
        `,
        n: "Süre milisaniyedir: yarım saniye 500 ms.",
        i: "Bir saniye kaç milisaniye?",
        t: [[0, ["0.5"], "Birim saniye değil milisaniye; ileti hemen gelir."]],
      },
      {
        s: "Tekrarı üç kez sonra durdur.",
        k: `
        let n = 0;
        const no = setInterval(() => {
          n++;
          if (n === 3) {
            ___(no);
            console.log('durdu', n);
          }
        }, 50);
        `,
        a: [["clearInterval", "clearTimeout"]],
        c: "durdu 3",
        n: "clearInterval tekrarı durdurur.",
        i: "set yerine clear.",
      },
      {
        s: "Zamanlayıcıya fonksiyon ver; hemen çağırma.",
        k: `
        const yaz = (m) => console.log(m);
        setTimeout(___ yaz('sonra'), 10);
        console.log('önce');
        `,
        a: [["() =>", "()=>"]],
        c: `
        önce
        sonra
        `,
        n: "Ok fonksiyonu çağrıyı süre dolana kadar erteler.",
        i: "Çağrıyı bir fonksiyonun içine al.",
      },
    ],
    kaynaklar: [
      api("Window/setTimeout", "setTimeout"),
      api("Window/setInterval", "setInterval"),
      mdn(
        "Learn_web_development/Extensions/Async_JS/Introducing",
        "Introducing asynchronous JavaScript",
      ),
    ],
  }),

  ders("j09-promise", {
    neden:
      "Üç asenkron işi iç içe callback'lerle yazınca kod sağa doğru kayar ve hata yönetimi dağılır. Promise, “sonucu ileride gelecek değer”i tek nesneyle temsil eder.",
    nerede:
      "fetch, dosya okuma, izin isteme: modern asenkron araçların hepsi Promise döndürür.",
    hedefler: [
      "Promise'in üç durumunu açıklar.",
      "then, catch ve Promise.all kullanır.",
    ],
    on: ["j09-asenkron", "j07-hata-yonetimi"],
    sure: 35,
    zorluk: 4,
    giris: [
      bolum(
        "Üç durum",
        "Promise başta bekliyor durumundadır. İş başarıyla biterse resolve ile tamamlanır, bozulursa reject ile reddedilir. Bir kez sonuçlanınca değişmez. then sonucu, catch hatayı alır.",
        `
        const siparis = new Promise((resolve, reject) => {
          setTimeout(() => resolve('Kahve hazır'), 500);
        });
        siparis.then((sonuc) => console.log(sonuc));
        console.log('Sırada bekle');
        `,
        `
        Sırada bekle
        Kahve hazır
        `,
      ),
      bolum(
        "Zincirlemek",
        "then yeni bir Promise döndürür. İçinden döndürdüğün değer sonraki then'e geçer. Promise döndürürsen zincir onun bitmesini bekler. Zincirin sonundaki tek catch, üstteki adımların hepsini kapsar.",
        `
        const bekle = (ms, deger) => new Promise((r) => setTimeout(() => r(deger), ms));
        bekle(100, 5)
          .then((n) => n * 2)
          .then((n) => bekle(100, n + 1))
          .then((n) => console.log(n))
          .catch((e) => console.log('Hata:', e.message));
        `,
        "11",
      ),
      bolum(
        "Hata zinciri atlar",
        "Bir adım hata fırlatırsa aradaki then'ler atlanır ve ilk catch çalışır. catch'ten sonra zincir olağan biçimde sürer.",
        `
        Promise.resolve(1)
          .then(() => {
            throw new Error('Stok yok');
          })
          .then(() => console.log('atlanır'))
          .catch((e) => console.log(e.message))
          .then(() => console.log('devam'));
        `,
        `
        Stok yok
        devam
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Birlikte beklemek",
        "Promise.all bütün işleri aynı anda bekler ve sonuçları verdiğin sırayla dizi olarak verir. Biri reddedilirse hepsi reddedilmiş sayılır. Her sonucu ayrı görmek için allSettled kullanılır.",
        `
        const is = (ad, ms) => new Promise((r) => setTimeout(() => r(ad), ms));
        Promise.all([is('A', 300), is('B', 100)]).then((l) => console.log(l));
        Promise.allSettled([is('C', 10), Promise.reject(new Error('x'))]).then((l) =>
          console.log(l.map((s) => s.status)),
        );
        `,
        `
        [ 'fulfilled', 'rejected' ]
        [ 'A', 'B' ]
        `,
      ),
      bolum(
        "İlk biten",
        "Promise.race ilk sonuçlananı verir. Süre sınırı koymanın kısa yoludur.",
        `
        const is = new Promise((r) => setTimeout(() => r('yanıt'), 900));
        const sure = new Promise((_, red) =>
          setTimeout(() => red(new Error('Süre doldu')), 300),
        );
        Promise.race([is, sure]).then(console.log).catch((e) => console.log(e.message));
        `,
        "Süre doldu",
      ),
      bolum(
        "C++ ile farkı",
        "std::future sonucu get() ile alınır ve sonuç gelene kadar iş parçacığı bekler. Promise'te beklemek yoktur; sonuç gelince çağrılacak fonksiyonu verirsin.",
      ),
    ],
    terimler: [
      [
        "Promise",
        "promise",
        "Sonucu ileride gelecek bir işi temsil eden nesne.",
      ],
      ["tamamlandı", "fulfilled", "İşin başarıyla sonuçlanması."],
      ["reddedildi", "rejected", "İşin hatayla sonuçlanması."],
    ],
    hatalar: [
      [
        "then içinde yeni Promise'i return etmemek",
        "Zincir onu beklemez; sonraki then undefined alır.",
        "return bekle(…) yaz ya da tek ifadeli ok fonksiyonu kullan.",
      ],
      [
        "catch yazmamak",
        "Hata yakalanmamış olarak konsola düşer; kullanıcı bir şey görmez.",
        "Zincirin sonuna catch koy.",
      ],
    ],
    gercek: [
      "Ürün sayfası resmi, yorumları ve stok bilgisini Promise.all ile aynı anda ister; toplam süre en yavaş olan kadardır.",
      "Yavaş sunucuya karşı süre sınırı Promise.race ile konur.",
    ],
    kavram: [
      {
        s: "Sonuçlanmış Promise'in durumu sonradan değişir mi?",
        d: "Hayır, ilk sonuç kalıcıdır",
        y: {
          "Evet, resolve yeniden çağrılırsa": "Sonraki çağrılar yok sayılır.",
          "Evet, then çağrılınca": "then yalnız sonucu okur.",
        },
        n: "Promise bir kez tamamlanır ya da reddedilir.",
        i: "Söz bir kez tutulur.",
      },
      {
        s: "100 ms ve 300 ms süren iki iş Promise.all ile birlikte başlatılırsa yaklaşık ne kadar sürer?",
        d: "300 ms",
        y: {
          "400 ms": "Art arda değil, aynı anda beklenirler.",
          "100 ms": "all en yavaş olanı bekler; ilk biteni race verir.",
        },
        n: "Toplam süre en uzun iş kadardır.",
        i: "İşler sırayla mı, birlikte mi başlıyor?",
      },
      {
        s: "Zincirin ortasında hata fırlatılırsa ne olur?",
        d: "İlk catch'e kadar then'ler atlanır",
        y: {
          "Sıradaki then çalışır": "then yalnız başarılı sonucu alır.",
          "Bütün zincir baştan başlar": "Promise yeniden denemez.",
        },
        n: "Ret, bir catch bulunana kadar zincirde ilerler.",
        i: "try içindeki akışa benzer.",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          Promise.resolve(${n})
            .then((x) => x + 1)
            .then((x) => {
              x * 10;
            })
            .then((x) => console.log(x));
          `,
          c: "undefined",
          n: "İkinci then'de return yok; sonraki adım undefined alır.",
          i: "Süslü ayraçlı adımda return var mı?",
          t: [[String((n + 1) * 10), "Bloklu gövdede return yazılmadı."]],
        };
      },
      {
        k: `
        console.log('A');
        Promise.resolve('B').then((x) => console.log(x));
        console.log('C');
        `,
        c: `
        A
        C
        B
        `,
        n: "Hazır bir Promise'in then'i bile eldeki kod bitince çalışır.",
        i: "then hemen mi çalışır?",
        t: [["A\nB\nC", "then'deki iş sıraya konur; C satırı önce çalışır."]],
      },
      {
        k: `
        Promise.reject(new Error('olmadı'))
          .then(() => console.log('1'))
          .catch((e) => {
            console.log(e.message);
            return 'yedek';
          })
          .then((x) => console.log(x));
        `,
        c: `
        olmadı
        yedek
        `,
        n: "Ret yüzünden ilk then atlanır. catch'in döndürdüğü değer zinciri sürdürür.",
        i: "catch'ten sonra zincir sürer mi?",
      },
    ],
    bosluk: [
      {
        s: "Süre dolunca Promise'i tamamla.",
        k: `
        const bekle = (ms) => new Promise((resolve) => setTimeout(___, ms));
        bekle(50).then(() => console.log('tamam'));
        `,
        a: [["resolve", "() => resolve()", "()=>resolve()"]],
        c: "tamam",
        n: "Zamanlayıcı süre dolunca resolve'u çağırır.",
        i: "Promise'in verdiği fonksiyonu zamanlayıcıya ver.",
        t: [[0, ["reject"], "reject reddeder; yakalanmayan hata oluşur."]],
      },
      {
        s: "İki işi birlikte bekle.",
        k: `
        const a = Promise.resolve(1);
        const b = Promise.resolve(2);
        Promise.___([a, b]).then((l) => console.log(l));
        `,
        a: [["all"]],
        c: "[ 1, 2 ]",
        n: "Promise.all bütün sonuçları dizi olarak verir.",
        i: "“Hepsi”.",
        t: [[0, ["race"], "race yalnız ilk sonucu verir."]],
      },
      {
        s: "Hatayı yakala.",
        k: `
        Promise.reject(new Error('ağ yok')).___((e) => console.log(e.message));
        `,
        a: [["catch"]],
        c: "ağ yok",
        n: "catch reddedilen Promise'in hatasını alır.",
        i: "try'ın eşi.",
        t: [[0, ["then"], "then tek fonksiyonla yalnız başarıyı dinler."]],
      },
    ],
    kaynaklar: [
      js("Global_Objects/Promise", "Promise"),
      rehber("Using_promises", "Using promises"),
    ],
  }),

  ders("j09-async-await", {
    neden:
      "async ve await, asenkron kodu sırayla okunan düz satırlara çevirir. Arka planda yine Promise vardır; yalnız yazım kolaylaşır.",
    nerede: "Sunucudan veri alan hemen her modern kodda.",
    hedefler: [
      "async fonksiyon yazar, await ile sonucu bekler.",
      "try/catch ile hatayı yakalar; gereksiz sıralı beklemeyi fark eder.",
    ],
    on: ["j09-promise"],
    sure: 35,
    zorluk: 4,
    giris: [
      bolum(
        "await sonucu bekler",
        "await yalnız async fonksiyonun (ya da modülün) içinde yazılır. Promise sonuçlanana kadar o fonksiyon durur, programın geri kalanı durmaz.",
        `
        const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
        async function demle() {
          console.log('Su ısınıyor');
          await bekle(300);
          console.log('Çay hazır');
        }
        demle();
        console.log('Bu arada bardaklar geliyor');
        `,
        `
        Su ısınıyor
        Bu arada bardaklar geliyor
        Çay hazır
        `,
      ),
      bolum(
        "async fonksiyon hep Promise döndürür",
        "return ettiğin değer Promise'in sonucu olur. Bu yüzden çağıran da await kullanmalıdır; kullanmazsa eline değer değil Promise geçer.",
        `
        async function fiyat() {
          return 45;
        }
        async function basla() {
          const p = fiyat();
          console.log(p instanceof Promise);
          console.log(await p + 5);
        }
        basla();
        `,
        `
        true
        50
        `,
      ),
      bolum(
        "Hata için try ve catch",
        "Reddedilen Promise, await satırında hata fırlatır. Bildiğin try/catch ile yakalarsın.",
        `
        async function odeme(tutar) {
          if (tutar > 100) throw new Error('Limit aşıldı');
          return 'ödendi';
        }
        async function basla() {
          try {
            console.log(await odeme(50));
            console.log(await odeme(500));
          } catch (e) {
            console.log('Olmadı:', e.message);
          }
        }
        basla();
        `,
        `
        ödendi
        Olmadı: Limit aşıldı
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Sırayla mı, birlikte mi?",
        "İki await art arda yazılırsa ikinci iş ilki bitince başlar. İşler birbirine bağlı değilse önce ikisini başlat, sonra Promise.all ile bekle.",
        `
        const is = (ad, ms) =>
          new Promise((r) => {
            console.log(ad, 'başladı');
            setTimeout(() => r(ad), ms);
          });
        async function basla() {
          await is('1', 100);
          await is('2', 100);
          console.log(await Promise.all([is('3', 100), is('4', 100)]));
        }
        basla();
        `,
        `
        1 başladı
        2 başladı
        3 başladı
        4 başladı
        [ '3', '4' ]
        `,
        { not: "1 ve 2 toplam 200 ms, 3 ve 4 birlikte 100 ms sürer." },
      ),
      bolum(
        "Döngüde await",
        "for...of içinde await her turu bekler. forEach ise beklemez; verdiğin async fonksiyonların hepsini hemen başlatır.",
        `
        const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
        async function basla() {
          for (const n of [1, 2]) {
            await bekle(10);
            console.log(n);
          }
          console.log('bitti');
        }
        basla();
        `,
        `
        1
        2
        bitti
        `,
      ),
      bolum(
        "Modülde doğrudan await",
        "import ya da export içeren dosya bir modüldür ve en dış düzeyde await yazılabilir.",
        `
        export {};
        const sonuc = await Promise.resolve('hazır');
        console.log(sonuc);
        `,
        "hazır",
      ),
      bolum(
        "C++ ile farkı",
        "C++20'deki co_await benzer görünür, fakat kullanmak için uygun bir coroutine türü gerekir. JavaScript'te destek dilin içindedir ve her Promise ile çalışır.",
      ),
    ],
    terimler: [
      [
        "async fonksiyon",
        "async function",
        "İçinde await kullanılabilen, her zaman Promise döndüren fonksiyon.",
      ],
      [
        "await",
        "await",
        "Promise sonuçlanana kadar yalnız bulunduğu fonksiyonu bekletmek.",
      ],
    ],
    hatalar: [
      [
        "await yazmayı unutmak",
        "Değer yerine Promise gelir; hesap NaN, metin “[object Promise]” olur.",
        "Promise döndüren çağrının önüne await koy.",
      ],
      [
        "Bağımsız işleri art arda beklemek",
        "Toplam süre gereksiz uzar.",
        "Promise.all kullan.",
      ],
      [
        "forEach içinde await ile sırayı beklemek",
        "forEach döndürülen Promise'leri beklemez.",
        "for...of kullan.",
      ],
    ],
    gercek: [
      "Giriş düğmesi: kullanıcıyı doğrula, profilini getir, sayfayı göster; üç adım üç await satırıdır.",
      "Panel ekranı bağımsız kartların verisini Promise.all ile birlikte ister.",
    ],
    kavram: [
      {
        s: "async function f() { return 5; } için f() ne verir?",
        d: "5 ile sonuçlanan bir Promise",
        y: {
          "5": "Değere ulaşmak için await gerekir.",
          undefined: "return var.",
        },
        n: "async fonksiyonun dönüşü her zaman Promise'tir.",
        i: "async sözcüğü dönüşü nasıl değiştirir?",
      },
      {
        s: "await sırasında ne durur?",
        d: "Yalnız await'in bulunduğu async fonksiyon",
        y: {
          "Bütün sayfa": "Diğer kod ve olaylar çalışmayı sürdürür.",
          "Hiçbir şey": "Fonksiyonun sonraki satırları bekler.",
        },
        n: "Fonksiyon askıya alınır; motor başka işlere bakar.",
        i: "Düğmeler çalışmaya devam eder mi?",
      },
      {
        s: "Birbirinden bağımsız iki istek en kısa sürede nasıl alınır?",
        d: "await Promise.all([a(), b()])",
        y: {
          "await a(); await b();": "b, a bitmeden başlamaz.",
          "a(); b();": "Sonuçlar beklenmez ve kullanılamaz.",
        },
        n: "İkisi birlikte başlar, birlikte beklenir.",
        i: "İkisi aynı anda başlamalı.",
      },
    ],
    cikti: [
      {
        k: `
        async function f() {
          console.log('1');
          await null;
          console.log('2');
        }
        console.log('3');
        f();
        console.log('4');
        `,
        c: `
        3
        1
        4
        2
        `,
        n: "f çağrılınca await'e kadar hemen çalışır; kalan bölüm eldeki kod bitince sürer.",
        i: "await'e kadar olan bölüm ne zaman çalışır?",
        t: [
          ["3\n4\n1\n2", "async fonksiyon ilk await'e kadar hemen çalışır."],
          ["3\n1\n2\n4", "await fonksiyonu askıya alır; 4 önce yazılır."],
        ],
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          const getir = async () => ${n};
          async function basla() {
            const a = await getir();
            console.log(a + 1);
            console.log(typeof getir());
          }
          basla();
          `,
          c: `
          ${n + 1}
          object
          `,
          n: "await değeri çıkarır. await'siz çağrı bir Promise nesnesidir.",
          i: "Hangi çağrının önünde await yok?",
          t: [
            [
              `${n + 1}\nnumber`,
              "getir() await olmadan Promise verir; typeof object olur.",
            ],
          ],
        };
      },
      {
        k: `
        async function a() {
          throw new Error('kesildi');
        }
        async function basla() {
          try {
            await a();
            console.log('oldu');
          } catch (e) {
            console.log(e.message);
          } finally {
            console.log('son');
          }
        }
        basla();
        `,
        c: `
        kesildi
        son
        `,
        n: "await satırı hatayı fırlatır; catch ve finally çalışır.",
        i: "'oldu' satırına gelinir mi?",
      },
    ],
    bosluk: [
      {
        s: "Sonucu bekleyip yazdır.",
        k: `
        const getir = () => Promise.resolve('veri');
        ___ function basla() {
          const v = ___ getir();
          console.log(v);
        }
        basla();
        `,
        a: [["async"], ["await"]],
        c: "veri",
        n: "await yalnız async fonksiyonda kullanılır.",
        i: "İki sözcük birlikte gider.",
      },
      {
        s: "İki bağımsız işi birlikte bekle.",
        k: `
        const is = async (x) => x * 2;
        async function basla() {
          const [a, b] = await ___([is(1), is(5)]);
          console.log(a + b);
        }
        basla();
        `,
        a: [["Promise.all"]],
        c: "12",
        n: "Promise.all iki sonucu dizi olarak verir; parçalanarak alınır.",
        i: "Promise'in “hepsi” metodu.",
      },
      {
        s: "Her turu bekleyen döngüyü seç.",
        k: `
        const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
        async function basla() {
          for (const ms ___ [30, 10]) {
            await bekle(ms);
            console.log(ms);
          }
        }
        basla();
        `,
        a: [["of"]],
        c: `
        30
        10
        `,
        n: "for...of her turda await'i bekler; sıra korunur.",
        i: "Dizinin öğelerini veren sözcük.",
        t: [[0, ["in"], "in sıra numaralarını verir: 0 ve 1."]],
      },
    ],
    kaynaklar: [
      js("Statements/async_function", "async function"),
      js("Operators/await", "await"),
    ],
  }),

  ders("j09-fetch", {
    neden:
      "Uygulamaların çoğu verisini bir sunucudan alır. fetch, tarayıcının istek gönderme aracıdır; yanıtın gelmesi de, bozuk gelmesi de olağandır.",
    nerede: "Hava durumu, ürün listesi, giriş, mesaj gönderme.",
    hedefler: [
      "fetch ile JSON alır ve gönderir.",
      "Ağ hatası ile sunucu hatasını ayırır.",
    ],
    on: ["j09-async-await", "j07-json"],
    sure: 35,
    zorluk: 4,
    giris: [
      bolum(
        "Veri almak",
        [
          "fetch bir Response ile sonuçlanan Promise döndürür. Gövdeyi okumak da zaman alır; bu yüzden json() için de await gerekir.",
          "PraxByte çevrimdışı çalışır. Örneklerdeki ornek.praxbyte adresi uygulamanın içindeki örnek sunucudur; gerçek internete istek gitmez.",
        ],
        `
        async function basla() {
          const yanit = await fetch('https://ornek.praxbyte/hava.json');
          const veri = await yanit.json();
          console.log(veri.sehir, veri.derece);
        }
        basla();
        `,
        "Ankara 7",
      ),
      bolum(
        "Yanıt geldi ama başarılı mı?",
        "fetch yalnız ağa ulaşılamazsa hata fırlatır. Sunucu 404 ya da 500 gönderirse Promise yine tamamlanır. Bu yüzden yanit.ok değerini mutlaka denetle.",
        `
        async function getir(yol) {
          const yanit = await fetch('https://ornek.praxbyte/' + yol);
          if (!yanit.ok) throw new Error('Sunucu yanıtı: ' + yanit.status);
          return yanit.json();
        }
        async function basla() {
          try {
            console.log((await getir('urunler.json')).length);
            await getir('yok.json');
          } catch (e) {
            console.log(e.message);
          }
        }
        basla();
        `,
        `
        3
        Sunucu yanıtı: 404
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Veri göndermek",
        "İkinci parametre isteğin yöntemini, başlıklarını ve gövdesini taşır. Gövde metindir; nesneyi JSON.stringify ile çevirirsin. Örnek sunucu aldığı siparişi geri verir.",
        `
        async function basla() {
          const yanit = await fetch('https://ornek.praxbyte/siparis', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ urun: 'Defter', adet: 2 }),
          });
          console.log(yanit.status);
          console.log(await yanit.json());
        }
        basla();
        `,
        `
        201
        { urun: 'Defter', adet: 2 }
        `,
      ),
      bolum(
        "Yükleniyor, hata, sonuç",
        "Her istek üç durum yaşar. Kullanıcı üçünü de görmelidir. finally yükleniyor yazısını iki durumda da kaldırır.",
        `
        const durum = document.querySelector('#durum');
        const liste = document.querySelector('ul');
        async function yukle() {
          durum.textContent = 'Yükleniyor…';
          try {
            const y = await fetch('https://ornek.praxbyte/urunler.json');
            if (!y.ok) throw new Error('Liste alınamadı');
            for (const u of await y.json()) {
              const li = document.createElement('li');
              li.textContent = u.ad + ' ' + u.fiyat + ' TL';
              liste.append(li);
            }
            durum.textContent = '';
          } catch (e) {
            durum.textContent = e.message + '. Yeniden dene.';
          }
          console.log(liste.children.length, 'ürün');
        }
        yukle();
        `,
        "3 ürün",
        { html: '<p id="durum" role="status"></p>\n<ul></ul>' },
      ),
      bolum(
        "Bozuk gövde",
        "Sunucu JSON yerine başka bir metin gönderebilir. json() bu durumda SyntaxError ile reddedilir; aynı try içinde yakalanır.",
        `
        async function basla() {
          try {
            const y = await fetch('https://ornek.praxbyte/bozuk.json');
            await y.json();
          } catch (e) {
            console.log(e.name);
          }
        }
        basla();
        `,
        "SyntaxError",
      ),
      bolum(
        "Köken kuralı",
        "Tarayıcı, sayfanın başka bir siteden veri okumasını o site izin vermedikçe engeller. Bu kurala CORS denir. “Blocked by CORS policy” iletisi kodunun değil, sunucunun ayarıyla ilgilidir.",
      ),
    ],
    terimler: [
      ["istek", "request", "Sunucudan bir şey istemek."],
      ["yanıt", "response", "Sunucunun gönderdiği durum, başlık ve gövde."],
      [
        "durum kodu",
        "status code",
        "Sonucu bildiren sayı: 200 başarılı, 404 bulunamadı, 500 sunucu hatası.",
      ],
      [
        "CORS",
        "Cross-Origin Resource Sharing",
        "Bir sitenin başka sitelere okuma izni verme kuralı.",
      ],
    ],
    hatalar: [
      [
        "yanit.ok denetlememek",
        "404 sayfası veri sanılır; hata çok sonra, başka yerde çıkar.",
        "if (!yanit.ok) throw … yaz.",
      ],
      [
        "yanit.json() önüne await koymamak",
        "Eline Promise geçer; özellikler undefined olur.",
        "await yanit.json() yaz.",
      ],
      [
        "Gövdeye nesneyi doğrudan vermek",
        "“[object Object]” gönderilir.",
        "JSON.stringify kullan.",
      ],
    ],
    gercek: [
      "Kargo takip ekranı takip numarasını gönderir, gelen adımları listeler.",
      "Sayfa açılırken bağlantı koparsa “Yeniden dene” düğmesi aynı fonksiyonu çağırır.",
    ],
    kavram: [
      {
        s: "Sunucu 404 dönerse fetch'in Promise'i ne olur?",
        d: "Tamamlanır; yanit.ok false olur",
        y: {
          Reddedilir: "Yalnız ağ hatası reddeder.",
          "Hiç sonuçlanmaz": "Yanıt geldi; Promise sonuçlanır.",
        },
        n: "Sunucuya ulaşıldı; başarı ok ile sorulur.",
        i: "Yanıt geldi mi, gelmedi mi?",
      },
      {
        s: "Bir fetch çağrısında neden iki await vardır?",
        d: "Önce yanıt, sonra gövde beklenir",
        y: {
          "İki istek gönderildiği için": "Tek istek vardır.",
          "Hata olursa yeniden denemek için": "await yeniden denemez.",
        },
        n: "Başlıklar gövdeden önce gelir; json() gövdenin tamamını bekler.",
        i: "json() ne döndürür?",
      },
      {
        s: "POST isteğinin body değeri nasıl hazırlanır?",
        d: "JSON.stringify(nesne)",
        y: {
          nesne: "Nesne metne “[object Object]” diye çevrilir.",
          "JSON.parse(nesne)": "parse metinden nesne üretir; ters yön.",
        },
        n: "Gövde metin olarak gönderilir.",
        i: "Nesneden metne.",
      },
    ],
    cikti: [
      {
        k: `
        async function basla() {
          const y = await fetch('https://ornek.praxbyte/yok.json');
          console.log(y.ok, y.status);
        }
        basla();
        console.log('istek gitti');
        `,
        c: `
        istek gitti
        false 404
        `,
        n: "fetch beklenirken sonraki satır çalışır. 404'te ok false olur.",
        i: "Dıştaki console.log bekler mi?",
        t: [
          [
            "false 404\nistek gitti",
            "await yalnız basla fonksiyonunu bekletir.",
          ],
        ],
      },
      (r) => {
        const s = pick(r, [40, 100, 500]);
        return {
          k: `
          // Yanıt: [{ ad: 'Defter', fiyat: 45 }, { ad: 'Kalem', fiyat: 15 }, { ad: 'Çanta', fiyat: 420 }]
          async function basla() {
            const y = await fetch('https://ornek.praxbyte/urunler.json');
            const l = await y.json();
            console.log(l.filter((u) => u.fiyat < ${s}).length);
          }
          basla();
          `,
          c: String([45, 15, 420].filter((x) => x < s).length),
          n: `Fiyatı ${s} altında olan ürünler sayılır.`,
          i: "Yorum satırındaki üç fiyata bak.",
        };
      },
      {
        k: `
        async function basla() {
          try {
            const y = await fetch('https://ornek.praxbyte/hata');
            if (!y.ok) throw new Error('kod ' + y.status);
            console.log('başarılı');
          } catch (e) {
            console.log(e.message);
          }
        }
        basla();
        `,
        c: "kod 500",
        n: "Bu adres 500 döndürür; ok false olduğu için hata fırlatılır.",
        i: "Örnek sunucunun /hata adresi sunucu hatası kodu (500) verir.",
      },
    ],
    bosluk: [
      {
        s: "Başarısız yanıtı hataya çevir.",
        k: `
        async function basla() {
          const y = await fetch('https://ornek.praxbyte/yok.json');
          if (!y.___) {
            console.log('Bulunamadı');
            return;
          }
          console.log('Bulundu');
        }
        basla();
        `,
        a: [["ok"]],
        c: "Bulunamadı",
        n: "ok, durum kodu 200-299 arasındaysa true olur.",
        i: "İki harfli özellik.",
        t: [
          [0, ["status"], "status 404'tür ve doğru sayılır; koşul çalışmaz."],
        ],
      },
      {
        s: "Gövdeyi nesneye çevir.",
        k: `
        async function basla() {
          const y = await fetch('https://ornek.praxbyte/hava.json');
          const v = await y.___();
          console.log(v.sehir);
        }
        basla();
        `,
        a: [["json"]],
        c: "Ankara",
        n: "json() gövdeyi okuyup çözümler.",
        i: "Verinin biçiminin adı.",
        t: [[0, ["text"], "text() metin verir; v.sehir undefined olur."]],
      },
      {
        s: "Siparişi gönder.",
        k: `
        async function basla() {
          const y = await fetch('https://ornek.praxbyte/siparis', {
            method: ___,
            body: JSON.stringify({ adet: 1 }),
          });
          console.log(y.status);
        }
        basla();
        `,
        a: [["'POST'"]],
        c: "201",
        n: "POST yeni kayıt göndermek için kullanılır; 201 “oluşturuldu” demektir.",
        i: "GET veri ister; gönderen yöntem hangisi?",
        t: [[0, ["'GET'"], "GET isteğinin gövdesi olmaz."]],
      },
    ],
    kaynaklar: [
      api("Fetch_API/Using_Fetch", "Using the Fetch API"),
      api("Response/ok", "Response.ok"),
      mdn("Web/HTTP/Guides/CORS", "CORS"),
    ],
  }),

  ders("j09-olay-dongusu", {
    neden:
      "setTimeout 0 ile then'i yan yana yazınca hangisinin önce çalıştığı rastgele değildir. Olay döngüsünü bilen kişi çıktının sırasını tahmin eder.",
    nerede: "Asenkron hataları ararken ve donan sayfanın nedenini bulurken.",
    hedefler: [
      "Çağrı yığını, mikro görev ve görev kuyruğunu ayırır.",
      "Karışık bir programın çıktı sırasını tahmin eder.",
    ],
    on: ["j09-async-await"],
    sure: 35,
    zorluk: 5,
    giris: [
      bolum(
        "Üç yer, tek kural",
        [
          "Çağrı yığını o an çalışan fonksiyonları tutar. Mikro görev kuyruğunda then ve await sonrası bekler. Görev kuyruğunda zamanlayıcılar ve tıklamalar bekler.",
          "Kural şudur: yığın boşalınca önce bütün mikro görevler, sonra tek bir görev çalışır; ardından yeniden mikro görevlere bakılır.",
        ],
        `
        console.log('1 yığın');
        setTimeout(() => console.log('4 görev'), 0);
        Promise.resolve().then(() => console.log('3 mikro görev'));
        console.log('2 yığın');
        `,
        `
        1 yığın
        2 yığın
        3 mikro görev
        4 görev
        `,
      ),
      bolum(
        "Mikro görevler tükenene kadar",
        "Bir mikro görev yenisini eklerse o da aynı turda çalışır. Zamanlayıcı hepsinin bitmesini bekler.",
        `
        setTimeout(() => console.log('zamanlayıcı'), 0);
        Promise.resolve()
          .then(() => console.log('a'))
          .then(() => console.log('b'))
          .then(() => console.log('c'));
        `,
        `
        a
        b
        c
        zamanlayıcı
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "await nereye düşer?",
        "await'ten sonraki satırlar bir mikro görev olur. await'e kadar olan bölüm ise yığında, hemen çalışır.",
        `
        async function f() {
          console.log('f başı');
          await null;
          console.log('f sonu');
        }
        setTimeout(() => console.log('zaman'), 0);
        f();
        console.log('ana son');
        `,
        `
        f başı
        ana son
        f sonu
        zaman
        `,
      ),
      bolum(
        "Uzun iş her şeyi bekletir",
        "Yığın boşalmadan ne tıklama ne zamanlayıcı çalışır. Uzun bir hesap sayfayı dondurur. Çözüm işi parçalara bölmek ya da ayrı bir işçiye (Worker) vermektir. PraxByte senin programını bu yüzden ayrı bir işçide çalıştırır.",
        `
        setTimeout(() => console.log('10 ms sonra istenmişti'), 10);
        let t = 0;
        for (let i = 0; i < 300000; i++) t += i % 7;
        console.log('uzun iş bitti');
        `,
        `
        uzun iş bitti
        10 ms sonra istenmişti
        `,
      ),
      bolum(
        "Çağrı yığını",
        "Her çağrı yığının üstüne konur, bitince alınır. Kendini durmadan çağıran fonksiyon yığını doldurur ve RangeError oluşur.",
        `
        function dış() {
          console.log('dış girdi');
          iç();
          console.log('dış çıktı');
        }
        function iç() {
          console.log('iç');
        }
        dış();
        `,
        `
        dış girdi
        iç
        dış çıktı
        `,
      ),
      bolum(
        "C++ ile farkı",
        "C++ standardında hazır bir olay döngüsü yoktur; arayüz kütüphaneleri kendi döngüsünü getirir. JavaScript'te döngüyü çalıştıran ortamdır; sen yalnız iş bırakırsın.",
      ),
    ],
    terimler: [
      [
        "olay döngüsü",
        "event loop",
        "Kuyruktaki işleri sırayla yığına alan düzen.",
      ],
      ["çağrı yığını", "call stack", "Çalışmakta olan fonksiyonların listesi."],
      [
        "mikro görev",
        "microtask",
        "then ve await sonrası gibi, görevlerden önce çalışan iş.",
      ],
      ["görev", "task", "Zamanlayıcı ya da tıklama gibi kuyruğa giren iş."],
    ],
    hatalar: [
      [
        "setTimeout 0'ın hemen çalıştığını sanmak",
        "Önce yığın, sonra mikro görevler biter.",
        "Sıraya bağlı kodu aynı zincirde yaz.",
      ],
      [
        "Uzun hesabı await ile hafiflettiğini sanmak",
        "await hesap yapan kodu bölmez; hesap yine yığında çalışır.",
        "İşi parçalara böl ya da Worker kullan.",
      ],
    ],
    gercek: [
      "Büyük bir tabloyu tek seferde işleyen sayfa saniyelerce tıklamaya yanıt vermez; satırlar parça parça işlenince akıcı kalır.",
    ],
    kavram: [
      {
        s: "Yığın boşalınca önce hangisi çalışır?",
        d: "Bekleyen bütün mikro görevler",
        y: {
          "Süresi dolan ilk zamanlayıcı":
            "Zamanlayıcı bir görevdir; mikro görevlerden sonra gelir.",
          "En önce yazılan satır": "Yazılış sırası değil kuyruk türü belirler.",
        },
        n: "Mikro görev kuyruğu boşalmadan göreve geçilmez.",
        i: "then mi, setTimeout mu?",
      },
      {
        s: "Hangisi mikro görev oluşturur?",
        d: "Promise'in then'i",
        y: {
          setTimeout: "Görev kuyruğuna girer.",
          "Düğmeye tıklama": "Görev kuyruğuna girer.",
          "console.log": "Yığında hemen çalışır.",
        },
        n: "then, catch, finally ve await sonrası mikro görevdir.",
        i: "Promise ile ilgili olan hangisi?",
      },
      {
        s: "3 saniyelik bir döngü çalışırken düğmeye basılırsa ne olur?",
        d: "Tıklama, döngü bitince işlenir",
        y: {
          "Döngü durur, tıklama çalışır": "Çalışan kod bölünmez.",
          "Tıklama kaybolur": "Kuyrukta bekler.",
        },
        n: "Yığın dolu olduğu sürece kuyruktan iş alınmaz.",
        i: "Aynı anda kaç iş çalışabilir?",
      },
    ],
    cikti: [
      {
        k: `
        setTimeout(() => console.log('Z'), 0);
        Promise.resolve().then(() => console.log('P'));
        console.log('S');
        `,
        c: `
        S
        P
        Z
        `,
        n: "Yığın, mikro görev, görev sırası.",
        i: "Her satırın hangi kuyruğa düştüğünü yaz.",
        t: [
          ["S\nZ\nP", "Mikro görev zamanlayıcıdan önce çalışır."],
          ["Z\nP\nS", "Önce yığındaki kod biter."],
        ],
      },
      {
        k: `
        async function f() {
          console.log('A');
          await null;
          console.log('B');
        }
        f();
        Promise.resolve().then(() => console.log('C'));
        console.log('D');
        `,
        c: `
        A
        D
        B
        C
        `,
        n: "A ve D yığında çalışır. B'nin mikro görevi C'den önce kuyruğa girer.",
        i: "Mikro görevler kuyruğa giriş sırasıyla çalışır.",
        t: [["A\nD\nC\nB", "await önce işlendi; B kuyruğa önce girdi."]],
      },
      (r) => {
        const [x, y] = pick(r, [
          ["kedi", "kuş"],
          ["mavi", "mor"],
          ["bir", "iki"],
        ]);
        return {
          k: `
          setTimeout(() => {
            console.log('${x}');
            Promise.resolve().then(() => console.log('ara'));
          }, 0);
          setTimeout(() => console.log('${y}'), 0);
          `,
          c: `
          ${x}
          ara
          ${y}
          `,
          n: "Her görevden sonra mikro görevlere bakılır; 'ara' ikinci zamanlayıcıdan önce gelir.",
          i: "Bir görev bitince ne yapılır?",
          t: [
            [
              `${x}\n${y}\nara`,
              "İki görev arasında mikro görevler boşaltılır.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "'orta' satırı zamanlayıcıdan önce, ana koddan sonra yazılsın.",
        k: `
        setTimeout(() => console.log('son'), 0);
        Promise.resolve().___(() => console.log('orta'));
        console.log('ilk');
        `,
        a: [["then", "finally"]],
        c: `
        ilk
        orta
        son
        `,
        n: "then mikro görev bırakır.",
        i: "Promise'in sonuç metodu.",
        t: [[0, ["catch"], "Promise reddedilmediği için catch çalışmaz."]],
      },
      {
        s: "Kalan bölümü mikro göreve ertele.",
        k: `
        async function f() {
          ___ null;
          console.log('sonra');
        }
        f();
        console.log('önce');
        `,
        a: [["await"]],
        c: `
        önce
        sonra
        `,
        n: "await, sonraki satırları mikro göreve bırakır.",
        i: "async fonksiyonun içindeki bekleme sözcüğü.",
        t: [
          [0, ["return"], "return fonksiyonu bitirir; 'sonra' hiç yazılmaz."],
        ],
      },
      {
        s: "'görev' en sonda yazılsın.",
        k: `
        ___(() => console.log('görev'), 0);
        Promise.resolve().then(() => console.log('mikro'));
        `,
        a: [["setTimeout"]],
        c: `
        mikro
        görev
        `,
        n: "Zamanlayıcı görev kuyruğuna girer; mikro görevlerden sonra çalışır.",
        i: "Süre alan zamanlayıcı.",
        t: [
          [
            0,
            ["queueMicrotask"],
            "Bu da mikro görevdir ve önce kuyruğa girer.",
          ],
        ],
      },
    ],
    kaynaklar: [
      js("Execution_model", "JavaScript execution model"),
      api("HTML_DOM_API/Microtask_guide", "Using microtasks"),
    ],
  }),
  ...EK,
);
