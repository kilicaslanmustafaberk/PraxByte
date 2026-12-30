/** J11 ek dersleri: birim sınama, değişmez durum ve yavaşlığın nedeni. */
import { api, bolum, ders, int, js, pick } from "./ortak.ts";

export const EK = [
  ders("j11-birim-sinama", {
    neden:
      "Bir satırı düzeltip üç yeri bozmak kolaydır. Birim sınama, fonksiyonun ne yapması gerektiğini kodla yazar ve her değişiklikten sonra saniyeler içinde yeniden denetler.",
    nerede: "Hesap yapan her fonksiyon, hata düzeltme, takım çalışması.",
    hedefler: [
      "Sınanması kolay, girdisi ve çıktısı belli fonksiyon yazar.",
      "Olağan, sınır ve hatalı durum için örnek seçer.",
    ],
    on: ["j11-hata-ayiklama", "j07-hata-yonetimi"],
    sure: 45,
    zorluk: 3,
    giris: [
      bolum(
        "Beklenen ile geleni karşılaştır",
        "Sınama (test) üç adımdır: girdiyi hazırla, fonksiyonu çağır, sonucu beklenenle karşılaştır. Aşağıdaki küçük yardımcı yalnız uyuşmayanı ayrıntılı yazar.",
        `
        function esit(ad, gelen, beklenen) {
            const g = JSON.stringify(gelen);
            const k = JSON.stringify(beklenen);
            console.log(g === k ? 'geçti: ' + ad : \`KALDI: \${ad} (gelen \${g}, beklenen \${k})\`);
        }
        const indirim = (fiyat, yuzde) => fiyat - fiyat * yuzde / 100;
        esit('yüzde 10', indirim(200, 10), 180);
        esit('indirim yok', indirim(200, 0), 200);
        `,
        `
        geçti: yüzde 10
        geçti: indirim yok
        `,
      ),
      bolum(
        "Sınama hatayı görünür yapar",
        "Aşağıdaki fonksiyon boş listeyi düşünmemiş. Program çökmez, ama sınama NaN sonucunu yakalar. JSON metninde NaN null olarak yazılır.",
        `
        const ortalama = (l) => l.reduce((t, x) => t + x, 0) / l.length;
        const dogru = (ad, kosul) => console.log(kosul ? 'geçti' : 'KALDI', ad);
        dogru('iki sayı', ortalama([4, 6]) === 5);
        dogru('boş liste', ortalama([]) === 0);
        `,
        `
        geçti iki sayı
        KALDI boş liste
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Hangi örnekler?",
        "Rastgele çok örnek yerine farklı davranışları seç.",
        undefined,
        undefined,
        {
          table: {
            head: ["Tür", "Ortalama fonksiyonu için örnek"],
            rows: [
              ["Olağan", "[4, 6] için 5"],
              ["Tek öğe", "[7] için 7"],
              ["Boş", "[] için kararlaştırılan sonuç: 0"],
              ["Sınır", "[0, 0] için 0; [-2, 2] için 0"],
              ["Hatalı girdi", "['a'] için anlaşılır bir hata"],
            ],
          },
        },
      ),
      bolum(
        "Hata beklemek de sınamadır",
        "Yanlış girdide hata fırlatması gereken fonksiyonun gerçekten fırlattığını denetle.",
        `
        function yas(v) {
            if (!Number.isInteger(v) || v < 0) throw new RangeError('Yaş geçersiz');
            return v;
        }
        function hataVerir(ad, is) {
            try {
                is();
                console.log('KALDI', ad);
            } catch (e) {
                console.log('geçti', ad, e.name);
            }
        }
        hataVerir('eksi yaş', () => yas(-1));
        hataVerir('geçerli yaş', () => yas(20));
        `,
        `
        geçti eksi yaş RangeError
        KALDI geçerli yaş
        `,
      ),
      bolum(
        "Sınanabilir fonksiyon yaz",
        "Tarihi, rastgele sayıyı ve sayfayı fonksiyonun içinden değil parametreden al. Böylece sınama her gün aynı sonucu verir.",
        `
        const selam = (saat) => (saat < 12 ? 'Günaydın' : 'İyi günler');
        console.log(selam(9), '|', selam(12), '|', selam(20));
        `,
        "Günaydın | İyi günler | İyi günler",
      ),
      bolum("Hatayı düzeltmeden önce", [
        "Bir hata bulunca önce o hatayı gösteren bir sınama yaz ve kaldığını gör. Sonra düzelt ve geçtiğini gör. Böylece hem düzelttiğinden emin olursun hem de aynı hata sessizce geri dönemez.",
        "Bu sınamaya gerileme sınaması (regression test) denir.",
      ]),
      bolum(
        "Gerçek projede",
        "Node.js'te node:test ve node:assert hazır gelir; dosyaları node --test çalıştırır. PraxByte'ın kendi sınamaları da bu araçla yazılmıştır. Laboratuvarda dosya sistemi ve Node modülleri olmadığı için bu derste küçük bir yardımcı kullandık.",
      ),
      bolum(
        "C++ ile farkı",
        "Düşünce aynıdır. C++'ta GoogleTest ya da Catch2 gibi bir kütüphane eklenir ve sınama ayrı bir program olarak derlenir.",
      ),
    ],
    terimler: [
      [
        "birim sınama",
        "unit test",
        "Tek bir fonksiyonun ya da parçanın beklenen sonucu verdiğini denetleyen küçük program.",
      ],
      [
        "gerileme sınaması",
        "regression test",
        "Düzeltilmiş bir hatanın geri dönmediğini denetleyen sınama.",
      ],
      [
        "sınır durumu",
        "edge case",
        "Boş liste ya da 0 gibi, davranışın değişebildiği uçtaki girdi.",
      ],
    ],
    hatalar: [
      [
        "Beklenen değeri fonksiyonun çıktısından kopyalamak",
        "Yanlış sonuç da “doğru” sayılır.",
        "Beklenen değeri elle hesapla.",
      ],
      [
        "Dizileri === ile karşılaştırmak",
        "İki ayrı dizi hiçbir zaman eşit değildir.",
        "İçeriği karşılaştır: JSON.stringify ya da assert.deepEqual.",
      ],
      [
        "Yalnız kolay örneği denemek",
        "Hatalar çoğu zaman boş ve sınır girdilerdedir.",
        "En az bir boş ve bir sınır örneği ekle.",
      ],
    ],
    gercek: [
      "Takımlar, sınamalar geçmeden kodu ana dala almaz.",
      "Hata bildirimi gelince ilk iş, onu yeniden üreten kısa bir sınama yazmaktır.",
    ],
    kavram: [
      {
        s: "Hatayı düzeltmeden önce sınama yazmanın yararı nedir?",
        d: "Sınamanın hatayı gerçekten yakaladığını görmek",
        y: {
          "Kodu hızlandırmak": "Sınama hızla ilgili değildir.",
          "Düzeltmeyi gereksiz kılmak": "Hata yine düzeltilir.",
        },
        n: "Hiç kalmamış bir sınama, hatayı yakalamıyor olabilir.",
        i: "Sınama hep geçiyorsa neyi kanıtlar?",
      },
      {
        s: "enBuyuk(liste) için en değerli ek örnek hangisi?",
        d: "Hepsi eksi olan liste",
        y: {
          "[1, 2, 3] yanında [1, 2, 4]": "Aynı davranışı yeniden dener.",
          "[5, 6, 7]": "Yine olağan bir durumdur.",
        },
        n: "En büyüğü 0'dan başlatan hatalı kod yalnız eksi listede yakalanır.",
        i: "Hangi girdi farklı bir hatayı ortaya çıkarır?",
      },
      {
        s: "Hangi fonksiyonu sınamak daha kolaydır?",
        d: "selam(saat)",
        y: {
          "Saati kendi okuyan selam()": "Sonuç günün saatine göre değişir.",
          "Sayfaya yazan selam()": "Sayfa kurmak gerekir.",
        },
        n: "Yalnız parametresini kullanan fonksiyon aynı girdide aynı sonucu verir; sınamak için saati değiştirmek gerekmez.",
        i: "Sonuç neye bağlı?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 2, 6), int(r, 2, 6)];
        const dogru = pick(r, [true, false]);
        const bek = dogru ? a * b : a * b + 1;
        return {
          k: `
          const alan = (en, boy) => en * boy;
          console.log(alan(${a}, ${b}) === ${bek} ? 'geçti' : 'KALDI');
          `,
          c: dogru ? "geçti" : "KALDI",
          n: `${a} * ${b} = ${a * b}; beklenen ${bek} yazılmış.`,
          i: "Alanı elle hesapla.",
        };
      },
      (r) => {
        const v = int(r, 1, 9);
        return {
          k: `
          const l = [${v}];
          console.log(l === [${v}]);
          console.log(JSON.stringify(l) === JSON.stringify([${v}]));
          `,
          c: `
          false
          true
          `,
          n: "=== aynı dizi nesnesi mi diye bakar; JSON metinleri ise içeriği karşılaştırır.",
          i: "Kaç ayrı dizi var?",
          t: [["true\ntrue", "İçeriği aynı iki dizi yine iki ayrı nesnedir."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 4), int(r, 5, 9)];
        return {
          k: `
        const enBuyuk = (l) => {
            let e = 0;
            for (const x of l) if (x > e) e = x;
            return e;
        };
        console.log(enBuyuk([${a}, ${b}]) === ${b}, enBuyuk([-${a}, -${b}]) === -${a});
        `,
          c: "true false",
          n: "e 0'dan başladığı için eksi listede 0 döner. Hatayı ikinci örnek buldu.",
          i: "e'nin ilk değerine bak.",
          t: [["true true", "Eksi sayıların hiçbiri 0'dan büyük değildir."]],
        };
      },
    ],
    bosluk: [
      (r) => {
        const [a, b] = [int(r, 1, 4), int(r, 5, 9)];
        return {
          s: "Dizilerin içeriğini karşılaştır.",
          k: `
        const ters = (l) => l.toReversed();
        const ayni = (a, b) => JSON.___(a) === JSON.___(b);
        console.log(ayni(ters([${a}, ${b}]), [${b}, ${a}]));
        `,
          a: [["stringify"], ["stringify"]],
          c: "true",
          n: "İki dizi metne çevrilip karşılaştırıldı.",
          i: "Nesneyi metne çeviren metot.",
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          s: "Boş listede 0 döndür.",
          k: `
        const ort = (l) =>
            l.length === ___ ? 0 : l.reduce((t, x) => t + x, 0) / l.length;
        console.log(ort([]), ort([${n}, ${n + 2}]));
        `,
          a: [["0"]],
          c: `0 ${n + 1}`,
          n: "Boş liste ayrıca ele alındı; 0'a bölme olmadı.",
          i: "Boş dizinin uzunluğu.",
        };
      },
      {
        s: "Hata bekleyen sınamayı tamamla.",
        k: `
        const bol = (a, b) => {
            if (b === 0) throw new Error('sıfıra bölme');
            return a / b;
        };
        try {
            bol(1, 0);
            console.log('KALDI');
        } ___ (e) {
            console.log('geçti:', e.message);
        }
        `,
        a: [["catch"]],
        c: "geçti: sıfıra bölme",
        n: "Hata fırlatılınca catch bölümü çalışır.",
        i: "Yakalamak.",
      },
    ],
    kaynaklar: [
      {
        title: "Node.js: Test runner",
        where: "test",
        url: "https://nodejs.org/api/test.html",
      },
      {
        title: "Node.js: Assert",
        where: "assert",
        url: "https://nodejs.org/api/assert.html",
      },
    ],
  }),
  ders("j11-degismez-durum", {
    neden:
      "Geri al düğmesi eski durumu ister; ama eski durum yerinde değiştirildiyse artık yoktur. Durumu değiştirmek yerine yenisini üretmek geri almayı ve hata bulmayı kolaylaştırır.",
    nerede: "Geri al ve yinele, sepet, React gibi kütüphanelerin durumu.",
    hedefler: [
      "Ekleme, silme ve güncellemeyi yeni dizi üreterek yazar.",
      "Eski durumları saklayarak geri almayı kurar.",
    ],
    on: ["j06-yayma-ve-toplama", "j11-uygulama-kurmak"],
    sure: 40,
    zorluk: 4,
    giris: [
      bolum(
        "Değiştirme, yenisini üret",
        "push, splice ve sort diziyi yerinde değiştirir. Yayma, filter, map ve toSorted ise yeni dizi verir ve eskisini bırakır.",
        `
        const eski = [{ no: 1, ad: 'süt' }, { no: 2, ad: 'ekmek' }];
        const eklenmis = [...eski, { no: 3, ad: 'çay' }];
        const silinmis = eklenmis.filter((x) => x.no !== 1);
        console.log(eski.length, eklenmis.length, silinmis.length);
        `,
        "2 3 2",
      ),
      bolum(
        "Tek kaydı güncellemek",
        "map ile listeyi yeniden kur: aranan kayıt için yeni nesne üret, diğerlerini olduğu gibi geçir.",
        `
        const l = [{ no: 1, bitti: false }, { no: 2, bitti: false }];
        const yeni = l.map((x) => (x.no === 2 ? { ...x, bitti: true } : x));
        console.log(l[1].bitti, yeni[1].bitti);
        console.log(l[0] === yeni[0], l[1] === yeni[1]);
        `,
        `
        false true
        true false
        `,
      ),
      bolum(
        "Geri alma kendiliğinden gelir",
        "Eski durumlar bozulmadığı için bir dizide saklamak yeter.",
        `
        let durum = ['a'];
        const gecmis = [];
        function yap(yeni) {
            gecmis.push(durum);
            durum = yeni;
        }
        yap([...durum, 'b']);
        yap([...durum, 'c']);
        console.log(durum);
        durum = gecmis.pop();
        console.log(durum);
        `,
        `
        [ 'a', 'b', 'c' ]
        [ 'a', 'b' ]
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Değişti mi sorusu ucuzlar",
        "Değişen her şey yeni nesne olduğundan, eski === yeni yanlışsa bir şey değişmiştir. Kütüphaneler ekranın hangi bölümünü yeniden çizeceğini böyle anlar.",
        `
        const a = { tema: 'koyu', liste: [1, 2] };
        const b = { ...a, tema: 'açık' };
        console.log(a === b, a.liste === b.liste);
        `,
        "false true",
      ),
      bolum(
        "İç içe durum",
        "Değişen yere giden yoldaki her nesne yenilenir. Yol uzuyorsa durumu daha düz kurmayı düşün.",
        `
        const d = { ayar: { ses: 5, dil: 'tr' }, n: 1 };
        const y = { ...d, ayar: { ...d.ayar, ses: 8 } };
        console.log(d.ayar.ses, y.ayar);
        `,
        "5 { ses: 8, dil: 'tr' }",
      ),
      bolum(
        "Yerinde değiştiren ve yenisini veren metotlar",
        "Dilin yeni sürümlerinde bu metotların çoğunun kopya üreten bir eşi vardır.",
        undefined,
        undefined,
        {
          table: {
            head: ["Yerinde değiştirir", "Yenisini verir"],
            rows: [
              ["push(x)", "[...l, x]"],
              ["splice(i, 1)", "toSpliced(i, 1)"],
              ["sort(f)", "toSorted(f)"],
              ["reverse()", "toReversed()"],
              ["l[i] = x", "l.with(i, x)"],
            ],
          },
        },
      ),
      bolum(
        "Bedeli nedir?",
        "Her değişiklik kopya üretir. Yüzlerce öğede fark edilmez. On binlerce öğeyi bir döngü içinde tek tek kopyalamak yavaştır; o durumda diziyi fonksiyonun içinde yerel olarak kur, dışarı hazır sonucu ver.",
        `
        function kareler(n) {
            const l = [];
            for (let i = 1; i <= n; i++) l.push(i * i);
            return l;
        }
        console.log(kareler(4));
        `,
        "[ 1, 4, 9, 16 ]",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta const bir nesnenin değişmesini derleyici engeller. JavaScript'te const yalnız adı sabitler; içerik için alışkanlık ya da Object.freeze gerekir.",
      ),
    ],
    terimler: [
      ["durum", "state", "Uygulamanın o anda hatırladığı verilerin bütünü."],
      [
        "yerinde değiştirme",
        "mutation",
        "Yeni değer üretmek yerine var olan nesnenin içeriğini değiştirmek.",
      ],
    ],
    hatalar: [
      [
        "gecmis.push(durum); durum.push(x); yazmak",
        "Geçmişteki dizi de aynı dizidir; o da değişir.",
        "durum = [...durum, x] yaz.",
      ],
      [
        "Sıralanmış kopya için liste.sort() kullanmak",
        "Asıl liste de sıralanır.",
        "liste.toSorted() kullan.",
      ],
      [
        "Yalnız dış nesneyi yaymak",
        "İçteki nesne ortak kalır ve birlikte değişir.",
        "Değişen iç nesneyi de yay.",
      ],
    ],
    gercek: [
      "React, durumu yerinde değiştirirsen değişikliği fark etmeyebilir; bu yüzden kopya ister.",
      "Çizim programlarının geri al listesi, eski durumların dizisidir.",
    ],
    kavram: [
      {
        s: "Hangisi listeyi yerinde değiştirir?",
        d: "liste.sort()",
        y: {
          "liste.toSorted()": "Yeni dizi verir.",
          "liste.filter(f)": "Yeni dizi verir.",
          "[...liste]": "Yeni dizi kurar.",
        },
        n: "sort asıl diziyi sıralar.",
        i: "Hangisinin “to” ile başlayan eşi var?",
      },
      {
        s: "Geri alma neden yerinde değiştirmeyle bozulur?",
        d: "Saklanan eski durum da aynı nesnedir",
        y: {
          "pop çalışmaz": "pop yine son öğeyi verir.",
          "const yüzünden": "const yalnız adı sabitler.",
        },
        n: "Geçmişe başvuru konur; nesne değişince geçmiş de değişir.",
        i: "Geçmişte kopya mı var, başvuru mu?",
      },
      {
        s: "{ ...d, ad: 'x' } için hangisi doğrudur?",
        d: "Yeni nesne oluşur, d değişmez",
        y: {
          "d.ad değişir": "Yayma d'ye yazmaz.",
          "d'nin içindeki nesneler de kopyalanır": "Kopya sığdır.",
        },
        n: "Yalnız dış nesne yenilenir.",
        i: "Süslü ayraç ne üretir?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 5), int(r, 6, 9)];
        return {
          k: `
          const x = [${a}];
          const y = x;
          const z = [...x];
          x.push(${b});
          console.log(y.length, z.length);
          `,
          c: "2 1",
          n: "y aynı dizidir, z ise eklemeden önce alınmış kopyadır.",
          i: "Hangisi yeni dizi?",
          t: [
            ["1 1", "y yeni dizi değildir."],
            ["2 2", "z kopyadır; sonradan eklenen onu etkilemez."],
          ],
        };
      },
      (r) => {
        const v = int(r, 2, 9);
        return {
          k: `
          let d = { n: 1 };
          const g = [d];
          d = { ...d, n: ${v} };
          console.log(g[0].n, d.n);
          `,
          c: `1 ${v}`,
          n: "d artık yeni nesneyi gösterir; geçmişteki eski nesne durur.",
          i: "Eski nesneye yazıldı mı?",
          t: [[`${v} ${v}`, "d.n = … yazılsaydı böyle olurdu."]],
        };
      },
      (r) => {
        const n = int(r, 3, 8);
        return {
          k: `
        const l = [${n}, 1, 2];
        const s = l.toSorted();
        console.log(l[0], s[0]);
        console.log(l.with(0, 9)[0], l[0]);
        `,
          c: `
        ${n} 1
        9 ${n}
        `,
          n: "toSorted ve with yeni dizi verir; l hiç değişmez.",
          i: "l'ye yazan bir satır var mı?",
        };
      },
    ],
    bosluk: [
      {
        s: "Listeyi bozmadan sona ekle.",
        k: `
        const l = ['a'];
        const y = [___, 'b'];
        console.log(l, y);
        `,
        a: [["...l"]],
        c: "[ 'a' ] [ 'a', 'b' ]",
        n: "Yayma öğeleri yeni dizinin içine açar.",
        i: "Üç nokta.",
        t: [[0, ["l"], "O zaman dizinin içinde dizi olur."]],
      },
      {
        s: "2 numaralı kaydı çıkar.",
        k: `
        const l = [{ no: 1 }, { no: 2 }, { no: 3 }];
        console.log(l.filter((x) => x.no ___ 2).length, l.length);
        `,
        a: [["!==", "!="]],
        c: "2 3",
        n: "filter koşulu sağlayanları bırakır; 2 dışındakiler kalır.",
        i: "Eşit değil.",
        t: [[0, ["==="], "Bu yalnız 2 numarayı bırakır."]],
      },
      (r) => {
        const v = pick(r, ["çay", "su"]);
        return {
          s: "Yalnız adı değiştir, geri kalanı koru.",
          k: `
          const k = { no: 5, ad: 'süt' };
          const y = { ___, ad: '${v}' };
          console.log(y);
          `,
          a: [["...k"]],
          c: `{ no: 5, ad: '${v}' }`,
          n: "Önce eski alanlar açılır, sonra ad üstüne yazılır.",
          i: "Eski nesneyi aç.",
        };
      },
    ],
    kaynaklar: [
      js("Global_Objects/Array/with", "Array.prototype.with()"),
      js("Global_Objects/Array/toSpliced", "Array.prototype.toSpliced()"),
      js("Operators/Spread_syntax", "Spread syntax"),
    ],
  }),
  ders("j11-yavas-kodu-bulmak", {
    neden:
      "Yüz kayıtla anında çalışan kod, on bin kayıtla donabilir. Nedeni çoğu zaman tek bir satırdır; tahmin etmek yerine sayarak bulunur.",
    nerede: "Büyük liste, arama, tablo çizimi, açılışı yavaş sayfa.",
    hedefler: [
      "Kodun kaç işlem yaptığını sayar.",
      "İç içe aramayı Map ya da Set ile hızlandırır.",
      "Önce ölçer, sonra değiştirir.",
    ],
    on: ["j06-map-ve-set", "j09-olay-dongusu"],
    sure: 40,
    zorluk: 4,
    giris: [
      bolum(
        "İşlemleri say",
        "Süre bilgisayara göre değişir, işlem sayısı değişmez. İç içe iki döngüde liste iki katına çıkınca iş dört katına çıkar.",
        `
        function ciftSay(n) {
            let is = 0;
            for (let i = 0; i < n; i++)
                for (let j = 0; j < n; j++) is++;
            return is;
        }
        console.log(ciftSay(10), ciftSay(20), ciftSay(40));
        `,
        "100 400 1600",
      ),
      bolum(
        "Gizli iç içe döngü",
        "includes, find ve indexOf diziyi baştan arar. Bir döngünün içinde kullanınca görünmeyen ikinci bir döngü oluşur.",
        `
        const a = [1, 2, 3, 4];
        const b = [3, 4, 5, 6];
        let bakilan = 0;
        const ortak = a.filter((x) => b.some((y) => { bakilan++; return x === y; }));
        console.log(ortak, bakilan);
        `,
        "[ 3, 4 ] 11",
      ),
      bolum(
        "Set ile bir kez bak",
        "Listeyi önce Set'e çevir. has sorusu diziyi baştan aramadan yanıt verir; her öğe için tek soru kalır.",
        `
        const a = [1, 2, 3, 4];
        const b = new Set([3, 4, 5, 6]);
        let soru = 0;
        console.log(a.filter((x) => { soru++; return b.has(x); }), soru);
        `,
        "[ 3, 4 ] 4",
      ),
    ],
    ayrinti: [
      bolum(
        "Büyüme nasıl hissedilir?",
        "Çizelge, liste büyüdükçe yaklaşık işlem sayısını gösterir.",
        undefined,
        undefined,
        {
          table: {
            head: ["Öğe", "Set ile (n)", "İç içe döngü (n × n)"],
            rows: [
              ["100", "100", "10.000"],
              ["1.000", "1.000", "1.000.000"],
              ["10.000", "10.000", "100.000.000"],
            ],
          },
        },
      ),
      bolum(
        "Süreyi ölçmek",
        "performance.now() milisaniye verir. Tek ölçüm yanıltır; birkaç kez ölç ve gerçek boyutta veri kullan. Süre her çalıştırmada değiştiği için bu örnek yalnız işaretini yazar.",
        `
        const bas = performance.now();
        let t = 0;
        for (let i = 0; i < 1000; i++) t += i;
        const sure = performance.now() - bas;
        console.log(t, sure >= 0);
        `,
        "499500 true",
      ),
      bolum(
        "Aynı hesabı yinelememek",
        "Sonucu girdisine göre saklamaya önbellek (cache) denir. Yalnız aynı girdinin hep aynı sonucu verdiği fonksiyonlarda kullan.",
        `
        const bellek = new Map();
        let hesap = 0;
        function kare(n) {
            if (!bellek.has(n)) {
                hesap++;
                bellek.set(n, n * n);
            }
            return bellek.get(n);
        }
        console.log(kare(9) + kare(9) + kare(9), hesap);
        `,
        "243 1",
      ),
      bolum(
        "Sayfada",
        "Uzun süren iş ana iş parçacığını tutar; bu sırada tıklamalar bekler. Önce işi azalt. Yetmezse işi parçalara böl ya da Web Worker adı verilen ayrı bir iş parçacığına taşı. PraxByte öğrenci kodunu böyle bir işçide çalıştırır.",
      ),
      bolum(
        "Ne zaman durmalı?",
        "Kullanıcının fark etmediği yeri hızlandırmak kodu yalnız karmaşıklaştırır. Ölç, en yavaş yeri düzelt, yeniden ölç.",
      ),
      bolum(
        "C++ ile farkı",
        "C++ aynı işi daha kısa sürede yapar, ama n × n büyüme orada da n × n'dir. Yanlış algoritmayı dilin hızı kurtarmaz.",
      ),
    ],
    terimler: [
      ["önbellek", "cache", "Yeniden hesaplamamak için saklanan sonuçlar."],
      ["darboğaz", "bottleneck", "Toplam süreyi belirleyen en yavaş bölüm."],
      [
        "ölçüm",
        "profiling",
        "Zamanın hangi satırlarda geçtiğini araçla bulmak.",
      ],
    ],
    hatalar: [
      [
        "Ölçmeden hızlandırmaya başlamak",
        "Yanlış satıra emek harcanır.",
        "Önce işlem say ya da süre ölç.",
      ],
      [
        "Döngü içinde find ile kayıt aramak",
        "Her tur diziyi baştan arar.",
        "Döngüden önce bir Map kur.",
      ],
      [
        "Küçük veriyle deneyip yeterli saymak",
        "n × n büyüme ancak büyük veride görünür.",
        "Gerçeğe yakın boyutta dene.",
      ],
    ],
    gercek: [
      "Siparişleri müşterilerle eşleştiren ekran, müşteriler bir kez Map'e alınınca saniyelerden anlara iner.",
      "Tarayıcının geliştirici araçlarındaki Performance bölümü darboğazı gösterir.",
    ],
    kavram: [
      {
        s: "n öğe için iç içe iki döngü yazıldı. n iki katına çıkınca iş kaç katına çıkar?",
        d: "Yaklaşık dört",
        y: {
          İki: "Tek döngüde iki katına çıkar.",
          Değişmez: "Her öğe için iş yapılıyor.",
        },
        n: "2n × 2n = 4 × n × n.",
        i: "İki döngü de uzar.",
      },
      {
        s: "Yavaş bir ekranda ilk adım nedir?",
        d: "Zamanın nerede geçtiğini ölçmek",
        y: {
          "Bütün kodu yeniden yazmak": "Sorun tek satırda olabilir.",
          "Her sonucu önbelleğe almak":
            "Nedeni bilinmeden eklenen önbellek yeni hata getirir.",
        },
        n: "Ölçüm, değiştirilecek yeri gösterir.",
        i: "Tahmin mi, kanıt mı?",
      },
      {
        s: "Hangi satır gizli bir döngü içerir?",
        d: "liste.includes(x)",
        y: {
          "kume.has(x)": "Set aramayı baştan sona yapmaz.",
          "liste[0]": "Doğrudan ilk öğe okunur.",
          "liste.length": "Saklanan sayı okunur.",
        },
        n: "includes öğeleri tek tek karşılaştırır.",
        i: "Hangisi öğelere sırayla bakmak zorunda?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 3, 6);
        return {
          k: `
          let is = 0;
          for (let i = 0; i < ${n}; i++)
              for (let j = i; j < ${n}; j++) is++;
          console.log(is);
          `,
          c: `${(n * (n + 1)) / 2}`,
          n: `İçteki döngü her turda bir azalır: ${Array.from({ length: n }, (_, i) => n - i).join(" + ")}.`,
          i: "j nereden başlıyor?",
          t: [[`${n * n}`, "j her turda 0'dan değil i'den başlar."]],
        };
      },
      (r) => {
        const v = pick(r, [3, 4, 5]);
        return {
          k: `
          let is = 0;
          const l = [1, 2, 3, 4, 5, 6];
          l.find((x) => { is++; return x === ${v}; });
          console.log(is);
          `,
          c: `${v}`,
          n: "find aranan öğeyi bulunca durur.",
          i: "Kaçıncı öğede bulundu?",
          t: [["6", "find bulunca aramayı bırakır; filter bırakmazdı."]],
        };
      },
      {
        k: `
        const m = new Map();
        let h = 0;
        const f = (n) => m.get(n) ?? (h++, m.set(n, n + 1), n + 1);
        f(1); f(2); f(1); f(1);
        console.log(h);
        `,
        c: "2",
        n: "1 ve 2 için birer kez hesaplandı; yinelenenler önbellekten geldi.",
        i: "Kaç farklı girdi var?",
        t: [["4", "Yinelenen girdiler yeniden hesaplanmaz."]],
      },
    ],
    bosluk: [
      (r) => {
        const v = pick(r, ["a", "ada", "can"]);
        return {
          s: "Aramayı hızlandırmak için uygun yapıyı kur.",
          k: `
        const engelli = new ___(['x', 'y']);
        console.log(['${v}', 'x', 'b'].filter((k) => !engelli.has(k)));
        `,
          a: [["Set"]],
          c: `[ '${v}', 'b' ]`,
          n: "Set, has sorusunu diziyi baştan aramadan yanıtlar.",
          i: "has metodu olan ve yalnız değer tutan yapı.",
          t: [[0, ["Array"], "Dizinin has metodu yoktur."]],
        };
      },
      {
        s: "Müşteriyi numarasıyla doğrudan bul.",
        k: `
        const musteri = [{ no: 1, ad: 'Ada' }, { no: 2, ad: 'Can' }];
        const siparis = [{ m: 2 }, { m: 1 }, { m: 2 }];
        const bul = new Map(musteri.map((x) => [x.no, x.ad]));
        console.log(siparis.map((s) => bul.___(s.m)));
        `,
        a: [["get"]],
        c: "[ 'Can', 'Ada', 'Can' ]",
        n: "Her sipariş için tek bir arama yapılır.",
        i: "Map'ten okuyan metot.",
      },
      {
        s: "Geçen süreyi hesapla.",
        k: `
        const bas = performance.now();
        const gecen = performance.now() ___ bas;
        console.log(gecen >= 0);
        `,
        a: [["-"]],
        c: "true",
        n: "Son andan ilk an çıkarılır.",
        i: "Fark almak.",
      },
    ],
    kaynaklar: [
      api("Performance/now", "Performance: now()"),
      js("Global_Objects/Set/has", "Set.prototype.has()"),
      {
        title: "MDN: Web performance",
        where: "Performance",
        url: "https://developer.mozilla.org/en-US/docs/Web/Performance",
      },
    ],
  }),
];
