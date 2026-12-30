/** J09 ek dersleri: ağdaki aksaklıklara dayanmak ve sık gelen olayları seyreltmek. */
import { api, bolum, ders, int, js, pick } from "./ortak.ts";

export const EK = [
  ders("j09-zaman-asimi-ve-yeniden-deneme", {
    neden:
      "Ağ bazen yavaşlar, bazen yanıt sırası karışır. “Yükleniyor” yazısı sonsuza kadar dönüyorsa ya da eski aramanın sonucu yenisinin üstüne yazılıyorsa bu durumlar düşünülmemiştir.",
    nerede: "Arama kutusu, kaydetme düğmesi, dosya gönderme, zayıf bağlantı.",
    hedefler: [
      "Bir işe süre sınırı koyar.",
      "Başarısız işi sınırlı sayıda yeniden dener.",
      "Geç gelen eski yanıtı yok sayar.",
    ],
    on: ["j09-async-await", "j09-fetch"],
    sure: 45,
    zorluk: 4,
    giris: [
      bolum(
        "Süre sınırı",
        "Promise.race ilk bitenin sonucunu verir. Asıl işin yanına belli süre sonra hata veren bir Promise koyarsan beklemenin üst sınırı olur.",
        `
        const bekle = (ms, v) => new Promise((r) => setTimeout(r, ms, v));
        const sinirla = (is, ms) =>
            Promise.race([
                is,
                bekle(ms).then(() => { throw new Error('zaman aşımı'); }),
            ]);
        async function calistir() {
            console.log(await sinirla(bekle(20, 'veri'), 100));
            try {
                await sinirla(bekle(200, 'geç'), 50);
            } catch (e) {
                console.log(e.message);
            }
        }
        calistir();
        `,
        `
        veri
        zaman aşımı
        `,
      ),
      bolum(
        "Yeniden denemek",
        "Geçici sorunlarda birkaç kez denemek işe yarar. Deneme sayısını sınırla, her denemeden önce biraz daha uzun bekle ve sonunda hatayı sakla değil, bildir.",
        `
        const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
        async function dene(is, kez) {
            for (let i = 1; ; i++) {
                try {
                    return await is();
                } catch (e) {
                    console.log(i + '. deneme:', e.message);
                    if (i === kez) throw e;
                    await bekle(10 * 2 ** i);
                }
            }
        }
        let n = 0;
        const is = async () => {
            if (++n < 3) throw new Error('bağlantı yok');
            return 'tamam';
        };
        dene(is, 5).then(console.log);
        `,
        `
        1. deneme: bağlantı yok
        2. deneme: bağlantı yok
        tamam
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Geç gelen eski yanıt",
        "Kullanıcı önce “a”, sonra “ab” aradı; “a”nın yanıtı daha geç geldi. Her isteğe sıra numarası ver, yanıt gelince numara hâlâ sonuncu mu diye bak.",
        `
        const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
        let son = 0;
        async function ara(metin, sure) {
            const no = ++son;
            await bekle(sure);
            if (no !== son) {
                console.log('atlandı:', metin);
                return;
            }
            console.log('gösterildi:', metin);
        }
        ara('a', 50);
        ara('ab', 10);
        `,
        `
        gösterildi: ab
        atlandı: a
        `,
      ),
      bolum(
        "Neyi yeniden denememeli?",
        "Okuma isteği yinelenebilir. Ödeme ya da sipariş isteği yinelenirse iş iki kez yapılabilir: yanıt kaybolmuş, ama sunucu ilk isteği almış olabilir. 404 gibi kalıcı hataları da yeniden denemek anlamsızdır.",
        undefined,
        undefined,
        {
          table: {
            head: ["Durum", "Yeniden dene?"],
            rows: [
              ["Bağlantı koptu, veri okunuyordu", "Evet, birkaç kez"],
              ["500 Sunucu hatası", "Sınırlı sayıda"],
              ["404 Bulunamadı, 400 Hatalı istek", "Hayır; istek yanlış"],
              ["Sipariş gönderildi, yanıt gelmedi", "Önce durumu sor"],
            ],
          },
        },
      ),
      bolum(
        "Sonucu beklemek ile işi durdurmak",
        "Promise.race yarışı kaybeden işi durdurmaz; iş arkada sürer, yalnız sonucu yok sayılır. Tarayıcıda fetch'i gerçekten kesmek için AbortController ya da AbortSignal.timeout kullanılır. PraxByte laboratuvarında bu ikisi yoktur.",
      ),
      bolum(
        "Çift tıklama",
        "İş sürerken düğmeyi kapatmak ya da süren işi hatırlamak, aynı isteğin iki kez gitmesini önler.",
        `
        const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
        let suren = null;
        let istek = 0;
        function kaydet() {
            suren ??= bekle(10).then(() => { istek++; suren = null; });
            return suren;
        }
        Promise.all([kaydet(), kaydet()]).then(() => console.log(istek));
        `,
        "1",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta std::future::wait_for süre sınırı koyar, ama işi o da durdurmaz; std::jthread ile stop_token kullanılır. Düşünce aynıdır: beklemeyi bırakmak ile işi iptal etmek ayrı şeylerdir.",
      ),
    ],
    terimler: [
      ["zaman aşımı", "timeout", "Bir iş için tanınan sürenin dolması."],
      [
        "artan bekleme",
        "exponential backoff",
        "Her başarısız denemeden sonra daha uzun beklemek.",
      ],
      [
        "yarış durumu",
        "race condition",
        "Sonucun, işlerin hangi sırayla bittiğine göre değişmesi.",
      ],
    ],
    hatalar: [
      [
        "Sınırsız yeniden denemek",
        "Sunucu kapalıyken program sonsuza kadar istek yollar.",
        "Deneme sayısını sınırla ve kullanıcıya bildir.",
      ],
      [
        "Yanıtların istek sırasıyla geleceğini sanmak",
        "Ağ sıra sözü vermez; eski sonuç yenisini ezer.",
        "Sıra numarasıyla yalnız son isteği göster.",
      ],
      [
        "Siparişi kendiliğinden yeniden göndermek",
        "İlk istek ulaşmış olabilir; iki sipariş oluşur.",
        "Önce siparişin durumunu sorgula.",
      ],
    ],
    gercek: [
      "Arama kutularındaki “eski sonuç geri geldi” hatası bu dersin üçüncü örneğidir.",
      "Bulut hizmetleri istemcilere artan beklemeyle yeniden denemeyi önerir.",
    ],
    kavram: [
      {
        s: "Promise.race ile süre dolunca asıl iş ne olur?",
        d: "Arkada sürer, sonucu yok sayılır",
        y: {
          Durdurulur: "race yalnız sonucu seçer, işi kesmez.",
          "Baştan başlar": "Yeniden denemek ayrı bir koddur.",
        },
        n: "İşi kesmek için ayrı bir iptal yolu gerekir.",
        i: "race ne yapar: seçer mi, durdurur mu?",
      },
      {
        s: "Hangi isteği kendiliğinden yeniden denemek sakıncalıdır?",
        d: "Ödeme göndermek",
        y: {
          "Ürün listesini almak": "Okumak veriyi değiştirmez.",
          "Hava durumunu okumak": "Okumak veriyi değiştirmez.",
        },
        n: "İlk istek ulaştıysa iş iki kez yapılabilir.",
        i: "İki kez yapılırsa zarar veren hangisi?",
      },
      {
        s: "Aramada eski yanıtın görünmesini ne önler?",
        d: "Yanıt gelince sıra numarasını denetlemek",
        y: {
          "await kullanmak":
            "Her arama ayrı bir çağrıdır; await onları sıralamaz.",
          "Süreyi uzatmak": "Sıra yine karışabilir.",
        },
        n: "Yalnız en son isteğin yanıtı gösterilir.",
        i: "Hangi istek en yeni?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = pick(r, [
          [30, 10],
          [10, 30],
          [20, 40],
        ]);
        return {
          k: `
          const b = (ms, v) => new Promise((r) => setTimeout(r, ms, v));
          Promise.race([b(${a}, 'x'), b(${b}, 'y')]).then(console.log);
          `,
          c: a < b ? "x" : "y",
          n: "race ilk bitenin sonucunu verir.",
          i: "Süreleri karşılaştır.",
          t: [["x\ny", "race tek sonuç verir."]],
        };
      },
      (r) => {
        const k = int(r, 2, 4);
        return {
          k: `
          let n = 0;
          async function dene(kez) {
              for (let i = 1; i <= kez; i++) {
                  n++;
                  if (n === ${k}) return 'oldu ' + i;
              }
              return 'olmadı';
          }
          dene(${k + 1}).then(console.log);
          `,
          c: `oldu ${k}`,
          n: `${k}. denemede başarılı oldu ve döngü durdu.`,
          i: "return döngüyü de bitirir.",
          t: [["olmadı", `Sınır ${k + 1}; başarı ondan önce geldi.`]],
        };
      },
      (r) => {
        const v = pick(r, ["abc", "abd", "abi"]);
        return {
          k: `
        let son = 0;
        const ara = (ad, ms) => {
            const no = ++son;
            setTimeout(() => { if (no === son) console.log(ad); }, ms);
        };
        ara('a', 5);
        ara('ab', 30);
        ara('${v}', 10);
        `,
          c: v,
          n: "Yalnız 3 numaralı istek sonuncudur; diğerleri yok sayılır.",
          i: "Yanıtlar gelirken son kaçtır?",
          t: [[`a\n${v}\nab`, "Sıra numarası denetlenmeseydi böyle olurdu."]],
        };
      },
    ],
    bosluk: [
      {
        s: "İlk biten sonucu al.",
        k: `
        const b = (ms, v) => new Promise((r) => setTimeout(r, ms, v));
        Promise.___([b(20, 'geç'), b(5, 'erken')]).then(console.log);
        `,
        a: [["race", "any"]],
        c: "erken",
        n: "race ilk bitenle sonuçlanır. any de ilk başarılı olanı verir.",
        i: "Yarış.",
        t: [[0, ["all"], "all hepsini bekler ve dizi verir."]],
      },
      {
        s: "Deneme hakkı bitince hatayı bildir.",
        k: `
        async function dene(is, kez) {
            for (let i = 1; ; i++) {
                try { return await is(); }
                catch (e) { if (i === kez) ___ e; }
            }
        }
        dene(() => { throw new Error('yok'); }, 2)
            .catch((e) => console.log(e.message));
        `,
        a: [["throw"]],
        c: "yok",
        n: "Hata yeniden fırlatılır; çağıran haberdar olur.",
        i: "Hata fırlatan sözcük.",
        t: [
          [0, ["return"], "Hata olağan bir sonuç gibi döner; catch çalışmaz."],
        ],
      },
      {
        s: "Yalnız en yeni isteği göster.",
        k: `
        let son = 0;
        const ara = (ad, ms) => {
            const no = ++son;
            setTimeout(() => {
                if (no ___ son) console.log(ad);
            }, ms);
        };
        ara('eski', 20);
        ara('yeni', 5);
        `,
        a: [["===", "=="]],
        c: "yeni",
        n: "Numarası son olan istek en yenisidir.",
        i: "İki numara eşit mi?",
        t: [[0, ["!==", "<"], "Bu kez yalnız eskiler gösterilir."]],
      },
    ],
    kaynaklar: [
      js("Global_Objects/Promise/race", "Promise.race()"),
      api("AbortController", "AbortController"),
      api("AbortSignal/timeout_static", "AbortSignal.timeout()"),
    ],
  }),
  ders("j09-geciktirme-ve-seyreltme", {
    neden:
      "Kullanıcı 10 harf yazınca sunucuya 10 istek gitmesi gerekmez. Kaydırma olayı saniyede onlarca kez gelir. Olayları azaltmak uygulamayı hızlandırır.",
    nerede: "Arama kutusu, kendiliğinden kaydetme, kaydırma, pencere boyutu.",
    hedefler: [
      "Geciktirme (debounce) ile seyreltmeyi (throttle) ayırır.",
      "İkisini de closure ve zamanlayıcıyla yazar.",
    ],
    on: ["j04-closure", "j09-asenkron"],
    sure: 35,
    zorluk: 4,
    giris: [
      bolum(
        "Geciktirme: durunca çalış",
        "Her yeni çağrı önceki zamanlayıcıyı iptal eder. Fonksiyon, çağrılar belli bir süre kesilince bir kez çalışır. Arama kutusu ve kendiliğinden kaydetme için uygundur.",
        `
        function geciktir(f, ms) {
            let z;
            return (...a) => {
                clearTimeout(z);
                z = setTimeout(f, ms, ...a);
            };
        }
        const ara = geciktir((m) => console.log('aranıyor:', m), 50);
        ara('e');
        ara('el');
        ara('elma');
        `,
        "aranıyor: elma",
      ),
      bolum(
        "Seyreltme: belli aralıkla çalış",
        "İlk çağrı hemen çalışır, sonraki çağrılar süre dolana kadar atlanır. Kaydırma sırasında düzenli güncelleme için uygundur.",
        `
        function seyrelt(f, ms) {
            let bekliyor = false;
            return (...a) => {
                if (bekliyor) return;
                bekliyor = true;
                setTimeout(() => { bekliyor = false; }, ms);
                f(...a);
            };
        }
        const yaz = seyrelt((n) => console.log('konum', n), 50);
        yaz(1);
        yaz(2);
        setTimeout(() => yaz(3), 80);
        `,
        `
        konum 1
        konum 3
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Hangisini seçmeli?",
        "Soruyu şöyle sor: yalnız son durum mu önemli, yoksa yol boyunca da güncelleme gerekiyor mu?",
        undefined,
        undefined,
        {
          table: {
            head: ["İş", "Yöntem", "Neden"],
            rows: [
              ["Yazarken arama", "Geciktirme", "Yarım sözcük aranmasın"],
              ["Kendiliğinden kaydetme", "Geciktirme", "Yazma durunca bir kez"],
              ["Kaydırma göstergesi", "Seyreltme", "Kaydırırken de ilerlesin"],
              [
                "Çift tıklamayı önleme",
                "Seyreltme",
                "İlki çalışsın, ikincisi atlansın",
              ],
            ],
          },
        },
      ),
      bolum(
        "Neden closure?",
        "z değişkeni her geciktir çağrısında yeniden oluşur ve yalnız dönen fonksiyona görünür. İki arama kutusu birbirinin zamanlayıcısını iptal etmez.",
        `
        const geciktir = (f, ms) => {
            let z;
            return () => { clearTimeout(z); z = setTimeout(f, ms); };
        };
        const a = geciktir(() => console.log('a'), 10);
        const b = geciktir(() => console.log('b'), 20);
        a(); b(); a();
        `,
        `
        a
        b
        `,
      ),
      bolum(
        "Sayfada kullanmak",
        "Sarılmış fonksiyonu bir kez üret, olay dinleyicisine onu ver.",
        `
        const alan = document.querySelector('input');
        let z;
        alan.addEventListener('input', () => {
            clearTimeout(z);
            z = setTimeout(() => console.log('ara:', alan.value), 300);
        });
        `,
        "ara: elma",
        {
          html: "<label>Ara <input></label>",
          olaylar: ["yaz input=el", "yaz input=elma"],
        },
      ),
      bolum(
        "Kapanırken unutma",
        "Geciktirilmiş kayıt, sayfa kapanırken henüz çalışmamış olabilir. Önemli veride kapanmadan önce bekleyen kaydı hemen yap.",
      ),
      bolum(
        "C++ ile farkı",
        "Düğme titreşimini gideren gömülü kod da aynı işi yapar: kısa süre içindeki yinelenen sinyalleri tek basış sayar. Adı orada da debounce'tur.",
      ),
    ],
    terimler: [
      [
        "geciktirme",
        "debounce",
        "Çağrılar kesilene kadar bekleyip işi bir kez yapmak.",
      ],
      [
        "seyreltme",
        "throttle",
        "İşi belirli bir sürede en çok bir kez yapmak.",
      ],
    ],
    hatalar: [
      [
        "Olay içinde geciktir(...)() yazmak",
        "Her olayda yeni bir zamanlayıcı değişkeni oluşur; hiçbiri iptal edilmez.",
        "Sarılmış fonksiyonu dışarıda bir kez üret.",
      ],
      [
        "Kaydırmada geciktirme kullanmak",
        "Gösterge kaydırma bitene kadar hiç değişmez.",
        "Seyreltme kullan.",
      ],
      [
        "Süreyi çok uzun seçmek",
        "Kullanıcı aramanın çalışmadığını sanır.",
        "Arama için 200 ile 400 ms arası çoğu zaman yeterlidir.",
      ],
    ],
    gercek: [
      "PraxByte laboratuvarı kodunu yazma durduktan kısa süre sonra kaydeder; bu bir geciktirmedir.",
      "Lodash gibi kütüphanelerde debounce ve throttle hazır bulunur.",
    ],
    kavram: [
      {
        s: "Arama kutusunda kullanıcı yazmayı bitirince bir istek gitsin. Hangisi?",
        d: "Geciktirme",
        y: {
          Seyreltme: "İlk harfte hemen istek gider.",
          setInterval: "Yazılmasa da istek gönderir.",
        },
        n: "Geciktirme çağrılar durunca bir kez çalışır.",
        i: "“Bitirince” sözcüğüne bak.",
      },
      {
        s: "Geciktirmede clearTimeout neden gerekir?",
        d: "Önceki bekleyen işi iptal etmek için",
        y: {
          "Süreyi uzatmak için": "Süreyi yeni zamanlayıcı belirler.",
          "Belleği boşaltmak için": "Asıl amaç bu değil.",
        },
        n: "İptal edilmezse her çağrı ayrı ayrı çalışır.",
        i: "Satır silinirse ne olur?",
      },
      {
        s: "Seyreltmede ilk çağrı ne zaman çalışır?",
        d: "Hemen",
        y: {
          "Süre dolunca": "Bu, geciktirmenin davranışıdır.",
          Hiç: "Atlananlar sonraki çağrılardır.",
        },
        n: "İlki çalışır, süre dolana kadar gelenler atlanır.",
        i: "Örnekteki konum 1'e bak.",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 3, 5);
        return {
          k: `
          let z;
          for (let i = 1; i <= ${n}; i++) {
              clearTimeout(z);
              z = setTimeout(() => console.log(i), 10);
          }
          `,
          c: `${n}`,
          n: "Her adım öncekini iptal etti; yalnız sonuncusu çalıştı.",
          i: "Döngü bitince kaç zamanlayıcı kalır?",
          t: [
            [
              Array.from({ length: n }, (_, i) => i + 1).join("\n"),
              "clearTimeout olmasaydı böyle olurdu.",
            ],
          ],
        };
      },
      (r) => {
        const v = pick(r, ["kaydet", "ara"]);
        return {
          k: `
          let acik = true;
          const f = () => {
              if (!acik) return;
              acik = false;
              console.log('${v}');
              setTimeout(() => { acik = true; }, 50);
          };
          f(); f(); f();
          `,
          c: v,
          n: "İlk çağrı kapıyı kapattı; diğer ikisi atlandı.",
          i: "İkinci çağrıda acik nedir?",
          t: [[`${v}\n${v}\n${v}`, "Süre dolmadan gelen çağrılar atlanır."]],
        };
      },
      {
        k: `
        const g = (f) => { let z; return () => { clearTimeout(z); z = setTimeout(f, 5); }; };
        let n = 0;
        const a = g(() => n++), b = g(() => n++);
        a(); a(); b();
        setTimeout(() => console.log(n), 20);
        `,
        c: "2",
        n: "a bir kez, b bir kez çalıştı; zamanlayıcıları ayrıdır.",
        i: "a ile b aynı z değişkenini mi kullanıyor?",
        t: [
          ["3", "a'nın ilk çağrısı iptal edildi."],
          ["1", "b, a'nın zamanlayıcısını iptal edemez."],
        ],
      },
    ],
    bosluk: [
      (r) => {
        const v = pick(r, ["ev", "et", "el"]);
        return {
          s: "Bekleyen eski işi iptal et.",
          k: `
        let z;
        const ara = (m) => {
            ___(z);
            z = setTimeout(() => console.log(m), 10);
        };
        ara('e');
        ara('${v}');
        `,
          a: [["clearTimeout", "clearInterval"]],
          c: v,
          n: "İptal edilen iş çalışmaz.",
          i: "setTimeout'un karşıtı.",
        };
      },
      {
        s: "Zamanlayıcı değişkenini fonksiyonun yanında taşı.",
        k: `
        function geciktir(f, ms) {
            ___ z;
            return () => { clearTimeout(z); z = setTimeout(f, ms); };
        }
        const k = geciktir(() => console.log('kaydedildi'), 5);
        k(); k();
        `,
        a: [["let", "var"]],
        c: "kaydedildi",
        n: "z, dönen fonksiyonun closure'ında yaşar ve değişir.",
        i: "Değeri sonradan değişecek bir değişken.",
        t: [[0, ["const"], "const'a yeniden atama yapılamaz."]],
      },
      {
        s: "Süre dolana kadar gelen çağrıları atla.",
        k: `
        let bekliyor = false;
        const f = () => {
            if (bekliyor) ___;
            bekliyor = true;
            console.log('çalıştı');
        };
        f(); f();
        `,
        a: [["return"]],
        c: "çalıştı",
        n: "return fonksiyonu orada bitirir.",
        i: "Fonksiyondan erken çıkmak.",
        t: [[0, ["break"], "break yalnız döngü ve switch içinde kullanılır."]],
      },
    ],
    kaynaklar: [
      {
        title: "MDN: Debounce",
        where: "Debounce",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Debounce",
      },
      {
        title: "MDN: Throttle",
        where: "Throttle",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Throttle",
      },
      api("Window/clearTimeout", "clearTimeout()"),
    ],
  }),
];
