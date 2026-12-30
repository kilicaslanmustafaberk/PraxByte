/** J11 Uygulama geliştirme: hata ayıklama, güvenli kod, uygulamayı kurma, bitirme projesi. */
import { EK } from "./j11-ek.ts";
import { api, bolum, ders, dersler, int, mdn, pick, tablo } from "./ortak.ts";

export const LESSONS = dersler(
  ders("j11-hata-ayiklama", {
    neden:
      "Programcı zamanının büyük bölümünü yazdığı kodun neden beklediği gibi çalışmadığını bulmaya ayırır. Rastgele değiştirmek yerine izlenecek bir yol işi kısaltır.",
    nerede: "Her projede, her gün.",
    hedefler: [
      "Hata iletisinden dosya, satır ve nedeni okur.",
      "Sorunu küçülterek ve varsayımı sınayarak bulur.",
    ],
    on: ["j07-hata-yonetimi"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Hata iletisini oku",
        "İleti üç şey söyler: hatanın türü, ne olduğu ve hangi satırda olduğu. Aşağıdaki programda satır numarası doğrudan sorunlu yere götürür: kullanici undefined geldiği için ad okunamıyor.",
        `
        const kullanicilar = [{ no: 1, ad: 'Ada' }];
        function adBul(no) {
          const kullanici = kullanicilar.find((k) => k.no === no);
          return kullanici.ad;
        }
        console.log(adBul(1));
        console.log(adBul(2));
        `,
        "Ada",
        { hata: "TypeError" },
      ),
      bolum(
        "Hata iletisi yoksa",
        "Program çalışıyor ama sonuç yanlışsa ara değerleri yazdır. Süslü ayraç içinde yazdırmak hangi değerin hangisi olduğunu gösterir. Aşağıda toplam metin olarak başlıyor; typeof bunu ortaya çıkarır.",
        `
        const fiyatlar = ['10', '20'];
        let toplam = 0;
        for (const f of fiyatlar) {
          toplam += f;
          console.log({ f, toplam }, typeof toplam);
        }
        `,
        `
        { f: '10', toplam: '010' } string
        { f: '20', toplam: '01020' } string
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Dört adım",
        "Rastgele değişiklik yapmadan önce bu sırayı izle.",
        undefined,
        undefined,
        tablo(
          ["Adım", "Ne yaparsın?"],
          [
            "1. Yeniden oluştur",
            "Hatayı her seferinde ortaya çıkaran en kısa yolu bul.",
          ],
          [
            "2. Küçült",
            "Kodun yarısını çıkar; hata sürüyorsa sorun kalan yarıdadır.",
          ],
          [
            "3. Varsayımı sına",
            "“Burada 5 olmalı” dediğin yerde değeri yazdır.",
          ],
          [
            "4. Düzelt ve doğrula",
            "Tek değişiklik yap, aynı yolla yeniden dene, bozulan başka yer var mı bak.",
          ],
        ),
      ),
      bolum(
        "Tarayıcıda durdurarak izlemek",
        "Geliştirici araçlarının Sources bölümünde satır numarasına tıklayınca durma noktası konur. Program orada durur, değişkenleri görür ve satır satır ilerlersin. Koda debugger; yazmak aynı işi yapar. Bu laboratuvarda durma noktası yoktur; debugger satırı atlanır.",
      ),
      bolum(
        "console.assert ile kural yazmak",
        "Koşul yanlışsa ileti yazar, doğruysa susar. Küçük bir fonksiyonu birkaç örnekle denetlemenin en kısa yoludur.",
        `
        function ortalama(l) {
          return l.reduce((a, b) => a + b, 0) / l.length;
        }
        console.assert(ortalama([2, 4]) === 3, 'iki sayı');
        console.assert(ortalama([]) === 0, 'boş liste');
        console.log(ortalama([]));
        `,
        `
        Assertion failed: boş liste
        NaN
        `,
        {
          not: "Boş listede 0 / 0 NaN verir. Sınama, gözden kaçan durumu ortaya çıkardı. Node.js'te assert iletisi hata akışına yazılır.",
        },
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta bellek hatası hatalı satırdan çok sonra ortaya çıkabilir. JavaScript'te sınır dışı okuma undefined verir; belirti çoğu zaman bir sonraki özelliği okurken görülür.",
      ),
    ],
    terimler: [
      ["hata ayıklama", "debugging", "Hatanın nedenini bulup düzeltme."],
      [
        "durma noktası",
        "breakpoint",
        "Programın incelenmek üzere durdurulduğu satır.",
      ],
      [
        "yığın izi",
        "stack trace",
        "Hataya hangi çağrılarla gelindiğini gösteren liste.",
      ],
    ],
    hatalar: [
      [
        "Aynı anda beş şeyi değiştirmek",
        "Hangisinin düzelttiği ya da bozduğu anlaşılmaz.",
        "Tek değişiklik yap ve dene.",
      ],
      [
        "Hata satırını tek suçlu saymak",
        "Değer daha önce bozulmuş olabilir.",
        "Değerin geldiği yere doğru geri git.",
      ],
    ],
    gercek: [
      "Hata bildirirken “çalışmıyor” yerine adımlar, beklenen ve olan sonuç yazılırsa çözüm hızlanır.",
      "“Yanlış toplam” hatası çoğu zaman metin olarak gelen sayılardan çıkar.",
    ],
    kavram: [
      {
        s: "“Cannot read properties of undefined (reading 'ad')” ne anlatır?",
        d: "Noktanın solundaki değer undefined",
        y: {
          "ad özelliği undefined":
            "Olmayan özellik hata vermez; undefined döner.",
          "ad yanlış yazılmış":
            "Yazım yanlış olsa undefined gelirdi, hata olmazdı.",
        },
        n: "x.ad yazıldı ama x'in kendisi yok.",
        i: "Okunan özellik mi yok, nesne mi?",
      },
      {
        s: "300 satırlık kodda hatanın yeri bilinmiyor. İlk iyi adım hangisi?",
        d: "Hatayı oluşturan en küçük parçayı ayırmak",
        y: {
          "Baştan yeniden yazmak": "Nedeni öğretmez; yeni hata getirebilir.",
          "Rastgele satırları değiştirmek": "Sonucu yorumlayamazsın.",
        },
        n: "Alanı daraltmak nedeni görünür kılar.",
        i: "Arama alanını küçült.",
      },
      {
        s: "Toplam '01020' çıkıyor. Neyi denetlersin?",
        d: "Değerlerin türünü",
        y: {
          "Döngünün bitişini": "Öğe sayısı doğru; değerler birleşmiş.",
          "Dizinin sırasını": "Sıra toplamı değiştirmez.",
        },
        n: "+ metinleri birleştirir; typeof string gösterir.",
        i: "Sonuç neden yan yana yazılmış gibi?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          const a = '${n}';
          const b = ${n};
          console.log({ a, b });
          console.log(a + b, a * b);
          `,
          c: `
          { a: '${n}', b: ${n} }
          ${n}${n} ${n * n}
          `,
          n: "Nesne olarak yazdırınca tırnak tür farkını gösterir.",
          i: "Tırnaklı olan metindir.",
        };
      },
      {
        k: `
        console.assert(2 + 2 === 4, 'toplama');
        console.assert('2' + 2 === 4, 'metin');
        console.log('bitti');
        `,
        c: `
        Assertion failed: metin
        bitti
        `,
        n: "Yalnız yanlış koşul ileti yazar; program durmaz.",
        i: "'2' + 2 kaçtır?",
        t: [["bitti", "'2' + 2 '22' olur; ikinci koşul yanlıştır."]],
      },
      {
        k: `
        const l = [1, 2, 3];
        console.log(l[3]);
        try {
          console.log(l[3].ad);
        } catch (e) {
          console.log(e.name);
        }
        `,
        c: `
        undefined
        TypeError
        `,
        n: "Olmayan öğe undefined verir; onun özelliğini okumak hata oluşturur.",
        i: "Hata hangi adımda çıkıyor?",
      },
    ],
    bosluk: [
      {
        s: "Kullanıcı bulunamazsa hata yerine 'yok' yazdır.",
        k: `
        const l = [{ no: 1, ad: 'Ada' }];
        const k = l.find((x) => x.no === 9);
        console.log(k___ad ?? 'yok');
        `,
        a: [["?."]],
        c: "yok",
        n: "?. bulunamayan nesnede durur, ?? yedek değeri verir.",
        i: "Güvenli erişim işleci.",
      },
      {
        s: "Toplamın birleşme hatasını düzelt.",
        k: `
        let toplam = 0;
        for (const f of ['10', '20']) {
          toplam += ___(f);
        }
        console.log(toplam);
        `,
        a: [["Number", "parseInt", "parseFloat"]],
        c: "30",
        n: "Metinler toplanmadan önce sayıya çevrilir.",
        i: "Tür dönüşümü fonksiyonu.",
        t: [[0, ["String"], "Metin olarak kalır; birleşme sürer."]],
      },
      {
        s: "Değerin türünü yazdırarak varsayımını sına.",
        k: `
        const adet = '3';
        console.log(___ adet);
        `,
        a: [["typeof"]],
        c: "string",
        n: "typeof değerin sayı değil metin olduğunu gösterir.",
        i: "Türü veren işleç.",
      },
    ],
    kaynaklar: [
      mdn(
        "Learn_web_development/Core/Scripting/Debugging_JavaScript",
        "Debugging JavaScript",
      ),
      api("console/assert_static", "console.assert"),
    ],
  }),

  ders("j11-guvenli-kod", {
    neden:
      "Sayfana yazılan bir yorum, başka kullanıcıların tarayıcısında kod çalıştırabilir. Birkaç basit kural en yaygın açıkları kapatır.",
    nerede:
      "Kullanıcıdan gelen her veriyi gösteren, saklayan ya da gönderen kodda.",
    hedefler: [
      "Kullanıcı metnini güvenli gösterir (XSS).",
      "Girdiyi doğrular; gizli bilgiyi ön yüz koduna koymaz.",
    ],
    on: ["j08-formlar", "j07-json"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Kullanıcı metni kod değildir",
        "Yorum innerHTML ile konursa içindeki etiketler sayfanın parçası olur; gerçek tarayıcıda olay niteliği taşıyan bir etiket kod çalıştırabilir. Bu açığa XSS denir. textContent metni olduğu gibi gösterir.",
        `
        const yorum = '<img src=x onerror="kotuKod()">Güzel ürün';
        const p = document.querySelector('#yorum');
        p.textContent = yorum;
        console.log(p.children.length, 'etiket');
        `,
        "0 etiket",
        { html: '<p id="yorum"></p>' },
      ),
      bolum(
        "İzin verileni tanımla",
        "Yasaklı değerleri saymak yerine kabul edeceğin biçimi yaz. Düzenli ifade, metnin tamamının kurala uyup uymadığını sorar: ^ başlangıç, $ bitiştir.",
        `
        const gecerliMi = (ad) => /^[a-z0-9_]{3,15}$/.test(ad);
        console.log(gecerliMi('ada_01'));
        console.log(gecerliMi('ada <b>'));
        console.log(gecerliMi('ab'));
        `,
        `
        true
        false
        false
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Metni kod olarak çalıştırma",
        "eval ve new Function verilen metni program sayar. Metin dışarıdan geliyorsa başkasının kodunu çalıştırmış olursun. Veri okumak için JSON.parse, seçenek için nesneyle eşleme yeter.",
        `
        const islemler = {
          topla: (a, b) => a + b,
          carp: (a, b) => a * b,
        };
        function hesapla(ad, a, b) {
          if (!Object.hasOwn(islemler, ad)) return 'Bilinmeyen işlem';
          return islemler[ad](a, b);
        }
        console.log(hesapla('carp', 6, 7));
        console.log(hesapla('constructor', 6, 7));
        `,
        `
        42
        Bilinmeyen işlem
        `,
        {
          not: "Object.hasOwn denetimi olmasaydı 'constructor' prototipten bulunurdu.",
        },
      ),
      bolum(
        "Ön yüzde sır olmaz",
        "Sayfaya gönderilen her JavaScript satırını kullanıcı okuyabilir. API anahtarı, parola ya da indirim kuralının gizli bölümü tarayıcı koduna yazılmaz; sunucuda tutulur.",
      ),
      bolum(
        "Paketlere dikkat",
        "npm paketi eklemek başkasının kodunu projene almaktır. Gerçekten gerekli mi, bakımı sürüyor mu, adı doğru mu diye bak; sürümü sabitle ve npm audit çıktısını oku.",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta en sık açıklar bellek taşmasından doğar. JavaScript belleği korur; açıklar çoğunlukla güvenilmeyen metnin kod, adres ya da sorgu sayılmasından doğar. Ortak kural aynıdır: girdiye güvenme.",
      ),
    ],
    terimler: [
      [
        "XSS",
        "cross-site scripting",
        "Saldırganın metninin sayfada kod olarak çalışması.",
      ],
      [
        "izin listesi",
        "allowlist",
        "Yalnız kabul edilen değerlerin sayıldığı liste.",
      ],
      [
        "kaçış",
        "escaping",
        "Özel karakterleri kod sayılmayacak biçime çevirmek.",
      ],
    ],
    hatalar: [
      [
        "Denetimi yalnız tarayıcıda yapmak",
        "İstek sayfa atlanarak da gönderilebilir.",
        "Aynı kuralları sunucuda da uygula.",
      ],
      [
        "Kullanıcı metnini innerHTML ile göstermek",
        "Metindeki etiketler çalışır.",
        "textContent kullan.",
      ],
      [
        "API anahtarını koda yazmak",
        "Kaynağı açan herkes görür.",
        "Anahtarı sunucuda tut.",
      ],
    ],
    gercek: [
      "Forumlar biçimlendirmeye izin verirken yalnız birkaç güvenli etiketi kabul eder, kalanını metne çevirir.",
      "PraxByte, senin yazdığın JavaScript'i uygulamanın kendisinde değil, dosyalara ve ağa ulaşamayan ayrı bir motorda çalıştırır.",
    ],
    kavram: [
      {
        s: "Hangisi XSS açığı oluşturur?",
        d: "kutu.innerHTML = kullaniciAdi",
        y: {
          "kutu.textContent = kullaniciAdi": "Metin olarak gösterilir.",
          "console.log(kullaniciAdi)": "Sayfaya HTML olarak konmaz.",
        },
        n: "innerHTML metni etiket olarak yorumlar.",
        i: "Hangisi metni HTML sayar?",
      },
      {
        s: "Gizli API anahtarı nerede tutulmalı?",
        d: "Sunucuda",
        y: {
          "Adı değiştirilmiş bir değişkende": "Kaynağı okuyan yine bulur.",
          "localStorage'da": "Sayfadaki her kod okuyabilir.",
        },
        n: "Tarayıcıya gönderilen her şey görülebilir.",
        i: "Kullanıcının göremeyeceği yer hangisi?",
      },
      {
        s: "Kullanıcı adı için en sağlam denetim hangisi?",
        d: "Yalnız izin verilen karakterleri kabul etmek",
        y: {
          "< işaretini silmek": "Unutulan başka karakterler kalır.",
          "Uzun adları reddetmek": "Uzunluk içeriği denetlemez.",
        },
        n: "İzin listesi, düşünmediğin durumları da reddeder.",
        i: "Yasaklamak mı, izin vermek mi?",
      },
    ],
    cikti: [
      (r) => {
        const a = pick(r, ["ece", "ada_7", "ali veli", "x"]);
        return {
          k: `
          const uygun = (s) => /^[a-z0-9_]{2,8}$/.test(s);
          console.log(uygun('${a}'));
          console.log(uygun('<script>'));
          `,
          c: `
          ${/^[a-z0-9_]{2,8}$/.test(a)}
          false
          `,
          n: "Yalnız küçük harf, rakam ve alt çizgi; uzunluk 2 ile 8 arası.",
          i: "Bütün karakterler izin verilenler arasında mı? Uzunluk 2 ile 8 arasında mı?",
        };
      },
      {
        k: `
        const d = document.createElement('div');
        d.innerHTML = '<b>a</b><i>b</i>';
        console.log(d.children.length);
        d.textContent = '<b>a</b>';
        console.log(d.children.length);
        `,
        c: `
        2
        0
        `,
        n: "innerHTML iki öğe oluşturur; textContent hepsini silip düz metin koyar.",
        i: "Hangisi etiketleri yorumlar?",
        t: [["2\n1", "textContent etiketi öğeye çevirmez."]],
      },
      {
        k: `
        const izin = { sil: false, oku: true };
        const olur = (ad) => Object.hasOwn(izin, ad) && izin[ad];
        console.log(olur('oku'), olur('sil'), olur('toString'));
        `,
        c: "true false false",
        n: "toString nesnenin kendisinde yoktur; hasOwn false verir.",
        i: "toString nereden gelir?",
      },
    ],
    bosluk: [
      {
        s: "Yorumu güvenli göster.",
        k: `
        const p = document.createElement('p');
        p.___ = '<b>x</b>';
        console.log(p.children.length);
        `,
        a: [["textContent", "innerText"]],
        c: "0",
        n: "textContent etiketleri yorumlamaz.",
        i: "“Metin içeriği”.",
        t: [[0, ["innerHTML"], "Etiketi öğeye çevirir; 1 yazılır."]],
      },
      {
        s: "Gelen metni kod çalıştırmadan veriye çevir.",
        k: `
        const gelen = '{"puan": 9}';
        const veri = ___(gelen);
        console.log(veri.puan);
        `,
        a: [["JSON.parse"]],
        c: "9",
        n: "JSON.parse yalnız veri okur; kod çalıştırmaz.",
        i: "JSON nesnesinin metodu.",
        t: [
          [
            0,
            ["eval"],
            "eval metni kod sayar; burada ayrıca yazım hatası verir.",
          ],
        ],
      },
      {
        s: "Metnin tamamı rakam olsun: sonuna bitiş işaretini koy.",
        k: `
        const kod = (s) => /^\\d{4}___/.test(s);
        console.log(kod('1234'), kod('12345x'));
        `,
        a: [["$"]],
        c: "true false",
        n: "$ olmadan ilk dört rakam yeterli sayılırdı.",
        i: "^ başlangıçsa bitiş hangisi?",
      },
    ],
    kaynaklar: [
      mdn("Web/Security/Attacks/XSS", "Cross-site scripting (XSS)"),
      mdn("Web/API/Element/innerHTML", "innerHTML"),
    ],
  }),

  ders("j11-uygulama-kurmak", {
    neden:
      "Tek tek öğrendiğin parçalar birleşince uygulama olur. Durumu, görünümü ve olayları ayırmak, küçük bir uygulamanın büyüdükçe karışmasını önler.",
    nerede:
      "Yapılacaklar listesi, sepet, sınav ve harcama takibi gibi her etkileşimli sayfada.",
    hedefler: [
      "Durum, çizim ve olay katmanlarını ayırır.",
      "Hesaplayan kodu sayfadan bağımsız yazıp sınar.",
    ],
    on: ["j08-yerel-kayit", "j08-formlar", "j05-map-filter-reduce"],
    sure: 45,
    zorluk: 4,
    giris: [
      bolum(
        "Tek yönlü akış",
        "Üç parça yeter. Durum: uygulamanın bildiği veri. Çizim: durumu sayfaya yazan fonksiyon. Olay: durumu değiştirip yeniden çizdiren kod. Sayfadan veri okumak yerine her zaman durumdan çiz.",
        `
        let durum = { sayi: 0 };

        function ciz() {
          document.querySelector('#sayi').textContent = durum.sayi;
          document.querySelector('#azalt').disabled = durum.sayi === 0;
        }
        function degistir(fark) {
          durum = { ...durum, sayi: durum.sayi + fark };
          ciz();
          console.log(durum);
        }
        document.querySelector('#artir').addEventListener('click', () => degistir(1));
        document.querySelector('#azalt').addEventListener('click', () => degistir(-1));
        ciz();
        `,
        `
        { sayi: 1 }
        { sayi: 2 }
        { sayi: 1 }
        `,
        {
          html: '<button id="azalt">Azalt</button>\n<strong id="sayi">0</strong>\n<button id="artir">Artır</button>',
          olaylar: ["tikla #artir", "tikla #artir", "tikla #azalt"],
          not: "Örnek çıktı: iki kez Artır, bir kez Azalt.",
        },
      ),
      bolum(
        "Küçük bir yapılacaklar listesi",
        "Aynı düzen: gorevler dizisi durumdur, ciz listeyi baştan kurar, olaylar diziyi değiştirir. Kayıt da tek yerden yapılır.",
        `
        let gorevler = JSON.parse(localStorage.getItem('gorevler')) ?? [];
        const liste = document.querySelector('ul');
        const alan = document.querySelector('#yeni');

        function ciz() {
          liste.innerHTML = '';
          for (const g of gorevler) {
            const li = document.createElement('li');
            li.textContent = g.ad;
            if (g.bitti) li.classList.add('yapildi');
            li.addEventListener('click', () => degistir(g.no));
            liste.append(li);
          }
        }
        function guncelle(yeni) {
          gorevler = yeni;
          localStorage.setItem('gorevler', JSON.stringify(gorevler));
          ciz();
          console.log(gorevler.filter((g) => !g.bitti).length, 'iş kaldı');
        }
        const degistir = (no) =>
          guncelle(gorevler.map((g) => (g.no === no ? { ...g, bitti: !g.bitti } : g)));

        document.querySelector('form').addEventListener('submit', (olay) => {
          olay.preventDefault();
          const ad = alan.value.trim();
          if (!ad) return;
          guncelle([...gorevler, { no: gorevler.length + 1, ad, bitti: false }]);
          alan.value = '';
        });
        ciz();
        `,
        `
        1 iş kaldı
        2 iş kaldı
        1 iş kaldı
        `,
        {
          html: '<form>\n  <label for="yeni">Yeni iş</label>\n  <input id="yeni">\n  <button>Ekle</button>\n</form>\n<ul></ul>',
          olaylar: [
            "yaz #yeni=Oku",
            "tikla button",
            "yaz #yeni=Yaz",
            "tikla button",
            "tikla li:1",
          ],
          not: "Örnek çıktı: iki iş eklendi, ilki tamamlandı.",
        },
      ),
    ],
    ayrinti: [
      bolum(
        "Hesabı sayfadan ayır",
        "Sepet toplamı gibi kuralları document kullanmayan fonksiyonlara koy. Böylece sayfa açmadan sınarsın.",
        `
        function sepetToplami(urunler, sinir = 500) {
          const ara = urunler.reduce((t, u) => t + u.fiyat * u.adet, 0);
          const kargo = ara === 0 || ara >= sinir ? 0 : 40;
          return { ara, kargo, toplam: ara + kargo };
        }
        console.log(sepetToplami([{ fiyat: 100, adet: 2 }]));
        console.log(sepetToplami([{ fiyat: 250, adet: 2 }]).kargo);
        console.log(sepetToplami([]).toplam);
        `,
        `
        { ara: 200, kargo: 40, toplam: 240 }
        0
        0
        `,
      ),
      bolum(
        "Bitmiş sayılmadan önce",
        "Çalışan ilk sürüm başlangıçtır. Bu listeyi uygulamana sor.",
        undefined,
        undefined,
        tablo(
          ["Soru", "Neye bakılır?"],
          ["Boş durumda ne görünür?", "Hiç görev yokken bir açıklama var mı?"],
          ["Hatalı girdi ne yapar?", "Boş, çok uzun ya da eksi değer"],
          ["Klavyeyle kullanılır mı?", "Tab, Enter, görünür odak"],
          ["Yenileyince ne olur?", "Kayıt geri geliyor mu?"],
          ["Çok veriyle ne olur?", "Yüz satırda liste hâlâ okunuyor mu?"],
        ),
      ),
      bolum(
        "Kütüphaneler ne ekler?",
        "React gibi kütüphaneler tam bu düzeni kurar: durum değişince görünümü senin için yeniden çizer ve yalnız değişen öğeyi günceller. Önce elle yazmış olmak, onların neyi çözdüğünü anlamanı sağlar.",
      ),
    ],
    terimler: [
      ["durum", "state", "Uygulamanın o an bildiği veri."],
      ["çizim", "render", "Durumu ekrandaki görünüme çevirmek."],
      [
        "saf fonksiyon",
        "pure function",
        "Aynı girdiye hep aynı sonucu veren, dışarıyı değiştirmeyen fonksiyon.",
      ],
    ],
    hatalar: [
      [
        "Veriyi sayfadan geri okumak",
        "Görünüm değişince hesap bozulur: “12 TL” metni sayı değildir.",
        "Veriyi durumda tut.",
      ],
      [
        "Her olayda sayfanın ayrı yerini elle güncellemek",
        "Bir yer unutulur ve sayı ile liste uyuşmaz.",
        "Durumu değiştir, tek ciz fonksiyonunu çağır.",
      ],
    ],
    gercek: [
      "Sepet simgesindeki sayı ile sepet sayfasındaki toplam aynı durumdan çizilirse hiç ayrı düşmez.",
    ],
    kavram: [
      {
        s: "Tek yönlü akışta doğru sıra hangisi?",
        d: "Olay, durum değişikliği, yeniden çizim",
        y: {
          "Çizim, olay, sayfadan veri okuma":
            "Veri sayfadan değil durumdan okunur.",
          "Durum, sayfa yenileme, olay":
            "Sayfa yenilenmez; yalnız çizim yapılır.",
        },
        n: "Olay durumu değiştirir, çizim durumu gösterir.",
        i: "Önce ne olur, sonra ne değişir?",
      },
      {
        s: "Hangisi sayfa açmadan sınanabilir?",
        d: "Diziyi alıp toplamı döndüren fonksiyon",
        y: {
          "querySelector ile alan okuyan fonksiyon": "Sayfaya bağlıdır.",
          "Düğmeye dinleyici ekleyen kod": "Öğe ister.",
        },
        n: "document kullanmayan fonksiyon değerle çağrılıp denetlenir.",
        i: "Hangisi yalnız girdi ve çıktıyla çalışır?",
      },
      {
        s: "İlk açılışta liste boş. En iyi davranış?",
        d: "Ne yapılacağını söyleyen kısa bir açıklama göstermek",
        y: {
          "Boş beyaz alan bırakmak": "Kullanıcı bozuk sanabilir.",
          "Hata iletisi göstermek": "Boş liste hata değildir.",
        },
        n: "Boş durum da tasarlanır: “Henüz iş yok. İlk işini yaz.”",
        i: "Kullanıcı ne yapacağını anlamalı.",
      },
    ],
    cikti: [
      (r) => {
        const f = int(r, 5, 30) * 10;
        return {
          k: `
          const toplam = (l) => l.reduce((t, u) => t + u.f * u.n, 0);
          const l = [{ f: ${f}, n: 2 }];
          const yeni = [...l, { f: 10, n: 1 }];
          console.log(toplam(l), toplam(yeni));
          `,
          c: `${2 * f} ${2 * f + 10}`,
          n: "Asıl liste değişmedi; yeni liste bir ürün fazla.",
          i: "l değişti mi?",
        };
      },
      {
        k: `
        let d = { n: 1 };
        const guncelle = (fark) => {
          d = { ...d, ...fark };
        };
        guncelle({ ad: 'Ada' });
        guncelle({ n: 5 });
        console.log(d);
        `,
        c: "{ n: 5, ad: 'Ada' }",
        n: "Her güncelleme eskisinin üstüne yazar; olmayan alanlar korunur. n ilk yerini korur.",
        i: "İkinci çağrı ad özelliğini siler mi?",
      },
      {
        k: `
        const g = [{ no: 1, b: false }, { no: 2, b: false }];
        const y = g.map((x) => (x.no === 2 ? { ...x, b: true } : x));
        console.log(g[1].b, y[1].b, g[0] === y[0]);
        `,
        c: "false true true",
        n: "Yalnız 2 numaranın kopyası değişti; diğeri aynı nesne olarak taşındı.",
        i: "map hangi öğeyi kopyalıyor?",
      },
    ],
    bosluk: [
      {
        s: "2 numaralı görevi listeden çıkar.",
        k: `
        let g = [{ no: 1 }, { no: 2 }, { no: 3 }];
        g = g.___((x) => x.no ___ 2);
        console.log(g.length, g[1].no);
        `,
        a: [["filter"], ["!==", "!="]],
        c: "2 3",
        n: "filter numarası 2 olmayanları tutar.",
        i: "Kalacakları seç.",
        t: [[1, ["==="], "Bu yalnız 2 numarayı bırakır."]],
      },
      {
        s: "Durumu değiştirmeden yeni durum üret.",
        k: `
        const eski = { sayi: 1, tema: 'koyu' };
        const yeni = { ___eski, sayi: 2 };
        console.log(eski.sayi, yeni);
        `,
        a: [["..."]],
        c: "1 { sayi: 2, tema: 'koyu' }",
        n: "Eski durum yayılır, değişen alan üstüne yazılır.",
        i: "Yayma işareti.",
      },
      {
        s: "Kalan iş sayısını durumdan hesapla.",
        k: `
        const isler = [{ bitti: true }, { bitti: false }, { bitti: false }];
        const kalan = isler.filter((i) => ___i.bitti).___;
        console.log(kalan);
        `,
        a: [["!"], ["length"]],
        c: "2",
        n: "Bitmeyenler seçilir ve sayılır.",
        i: "“Değil” ve dizinin uzunluğu.",
      },
    ],
    kaynaklar: [
      mdn(
        "Learn_web_development/Core/Scripting/DOM_scripting",
        "DOM scripting",
      ),
      api("Document_Object_Model/Introduction", "Introduction to the DOM"),
    ],
  }),

  ders("j11-bitirme-projesi", {
    neden:
      "Ders örneğini izlemek ile boş dosyadan başlamak farklı becerilerdir. Bitirme projesi, işi parçalara ayırmayı ve kendi kararlarını savunmayı öğretir.",
    nerede:
      "Okul projesinde, iş görüşmesinde gösterilecek çalışmada, gerçek bir ekipte.",
    hedefler: [
      "İsteği küçük, sınanabilir adımlara böler.",
      "Verinin yapısını koddan önce tasarlar.",
    ],
    on: ["j11-uygulama-kurmak", "j11-hata-ayiklama"],
    sure: 40,
    zorluk: 4,
    giris: [
      bolum(
        "Önce veriyi tasarla",
        "Harcama takibi yazacaksın. İlk soru “ekran nasıl görünecek?” değil, “bir harcama hangi bilgilerden oluşur?” olmalı. Veriyi küçük bir örnekle yazınca hesaplar kendiliğinden ortaya çıkar.",
        `
        const harcamalar = [
          { gun: '2026-12-01', tur: 'market', tutar: 320 },
          { gun: '2026-12-02', tur: 'ulaşım', tutar: 60 },
          { gun: '2026-12-02', tur: 'market', tutar: 180 },
        ];
        function tureGore(l) {
          const t = {};
          for (const h of l) t[h.tur] = (t[h.tur] ?? 0) + h.tutar;
          return t;
        }
        console.log(tureGore(harcamalar));
        `,
        "{ market: 500, 'ulaşım': 60 }",
      ),
      bolum(
        "Adımları sınanabilir yaz",
        "“Uygulamayı yap” bir adım değildir. Her adımın bittiğini gösterecek bir sınama yaz; bitince işaretle. Aşağıdaki küçük düzen bunu yapar.",
        `
        const adimlar = [
          { ad: 'Harcama ekle', sina: () => [1, 2].length === 2 },
          { ad: 'Türe göre topla', sina: () => 320 + 180 === 500 },
          { ad: 'Yerel kayıt', sina: () => false },
        ];
        for (const a of adimlar) {
          console.log(a.sina() ? 'tamam ' : 'eksik ', a.ad);
        }
        `,
        `
        tamam  Harcama ekle
        tamam  Türe göre topla
        eksik  Yerel kayıt
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Çalışma sırası",
        "Her aşamanın sonunda elinde çalışan bir sürüm olsun.",
        undefined,
        undefined,
        tablo(
          ["Aşama", "Sonuç"],
          ["1. Veri ve hesaplar", "Konsolda doğru sonuç veren fonksiyonlar"],
          ["2. Çizim", "Örnek veriyi gösteren sayfa"],
          ["3. Olaylar", "Ekleme, silme, süzme"],
          ["4. Kayıt ve hata", "Yenileyince duran veri, anlaşılır iletiler"],
          ["5. Gözden geçirme", "Klavye, boş durum, başka birinin denemesi"],
        ),
      ),
      bolum(
        "PraxByte'taki projeler",
        "Projeler bölümünde üç JavaScript projesi var: harcama takibi, çevrimdışı quiz ve ürün kataloğu. Her birinde istekler, aşamalar, sınama verisi ve örnek çözüm bulunur. Önce kendi çözümünü yaz, sonra örnekle karşılaştır.",
      ),
      bolum(
        "Projeni anlatmak",
        "Sunumda sıra şu olabilir: hangi sorunu çözüyor, veri nasıl tutuluyor, en zor karar neydi, neyi bilerek dışarıda bıraktın. Kodun her satırını okuma; bir olayın tıklamadan ekrana kadar izlediği yolu göster.",
      ),
    ],
    terimler: [
      [
        "gereksinim",
        "requirement",
        "Uygulamanın yapması beklenen, denetlenebilir iş.",
      ],
      [
        "ilk çalışan sürüm",
        "minimum viable product",
        "Ana işi baştan sona yapan en küçük sürüm.",
      ],
    ],
    hatalar: [
      [
        "İşe tasarımla başlayıp hesabı sona bırakmak",
        "Veri yapısı değişince görünüm yeniden yazılır.",
        "Önce veri ve hesap, sonra görünüm.",
      ],
      [
        "Bütün özellikleri birlikte yazmak",
        "Hiçbiri tam çalışmaz ve hata yeri belirsizleşir.",
        "Tek özelliği bitir, dene, sonrakine geç.",
      ],
    ],
    gercek: [
      "Ekipler işi “kullanıcı harcama ekleyebilir” gibi küçük maddelere böler ve her maddeyi ayrı sınar.",
    ],
    kavram: [
      {
        s: "Hangisi sınanabilir bir gereksinimdir?",
        d: "Boş tutarla kayıt eklenmez ve uyarı görünür",
        y: {
          "Uygulama güzel olmalı": "“Güzel” ölçülemez.",
          "Kod kısa olmalı": "Kullanıcının göreceği bir davranış değildir.",
        },
        n: "Ne yapıldığında ne olacağı bellidir.",
        i: "Doğru mu yanlış mı, deneyerek söyleyebilir misin?",
      },
      {
        s: "Harcama takibinde ilk yazılacak parça?",
        d: "Verinin yapısı ve toplama fonksiyonu",
        y: {
          Renkler: "Veri belli olmadan görünüm sık değişir.",
          "Yayınlama ayarları": "Henüz çalışan bir şey yok.",
        },
        n: "Hesaplar konsolda sınanınca görünüm üstüne kurulur.",
        i: "Diğer her şey neye dayanıyor?",
      },
      {
        s: "İki özellik yarım, süre az kaldı. En iyi yol?",
        d: "Birini bitirip diğerini bilinen eksik olarak yazmak",
        y: {
          "İkisini de yarım bırakmak": "Çalışan özellik kalmaz.",
          "Eksikleri saklamak": "Kullanan kişi yanılır.",
        },
        n: "Tamamlanmış az iş, yarım çok işten değerlidir.",
        i: "Kullanıcı hangisinden yararlanır?",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 1, 9) * 10;
        const b = int(r, 1, 9) * 10;
        return {
          k: `
          const l = [
            { t: 'market', n: ${a} },
            { t: 'kira', n: 500 },
            { t: 'market', n: ${b} },
          ];
          const s = {};
          for (const h of l) s[h.t] = (s[h.t] ?? 0) + h.n;
          console.log(s.market, Object.keys(s).length);
          `,
          c: `${a + b} 2`,
          n: "Aynı türdeki tutarlar tek özellikte toplanır.",
          i: "Kaç farklı tür var?",
        };
      },
      {
        k: `
        const gunler = ['2026-12-02', '2026-11-30', '2026-12-01'];
        const aralik = gunler.filter((g) => g.startsWith('2026-12')).sort();
        console.log(aralik.length, aralik[0]);
        `,
        c: "2 2026-12-01",
        n: "Yıl-ay-gün biçimindeki tarihler metin olarak da doğru sıralanır.",
        i: "Kaç tarih aralık ayında?",
      },
      (r) => {
        const n = int(r, 1, 3);
        return {
          k: `
          const testler = [() => 1 + 1 === 2, () => ${n} > 2, () => 'a'.length === 1];
          const gecen = testler.filter((t) => t()).length;
          console.log(gecen + '/' + testler.length);
          `,
          c: `${n > 2 ? 3 : 2}/3`,
          n: "Her sınama çağrılır; true verenler sayılır.",
          i: "Ortadaki koşul doğru mu?",
        };
      },
    ],
    bosluk: [
      {
        s: "Türe göre toplamı tamamla.",
        k: `
        const l = [{ t: 'a', n: 5 }, { t: 'a', n: 7 }];
        const s = {};
        for (const h of l) {
          s[h.t] = (s[h.t] ___ 0) + h.n;
        }
        console.log(s.a);
        `,
        a: [["??", "||"]],
        c: "12",
        n: "İlk karşılaşmada değer undefined'dır; ?? 0 verir.",
        i: "Yedek değer işleci.",
      },
      {
        s: "En büyük harcamayı bul.",
        k: `
        const l = [320, 60, 180];
        console.log(Math.max(___l));
        `,
        a: [["..."]],
        c: "320",
        n: "Math.max ayrı değerler ister.",
        i: "Diziyi aç.",
      },
      {
        s: "Geçersiz tutarı eklemeden önce yakala.",
        k: `
        function ekle(l, tutar) {
          if (!(tutar ___ 0)) return l;
          return [...l, tutar];
        }
        console.log(ekle([5], NaN).length, ekle([5], 3).length);
        `,
        a: [[">"]],
        c: "1 2",
        n: "NaN > 0 yanlıştır; ters çevrilince geçersiz değerler de yakalanır.",
        i: "Geçerli tutar sıfırdan büyüktür.",
        t: [[0, ["<"], "Pozitif tutarlar reddedilirdi."]],
      },
    ],
    kaynaklar: [
      mdn(
        "Learn_web_development/Extensions/Client-side_APIs",
        "Client-side web APIs",
      ),
      mdn(
        "Learn_web_development/Core/Scripting",
        "Dynamic scripting with JavaScript",
      ),
    ],
  }),
  ...EK,
);
