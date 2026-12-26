/** J05 Diziler: temel kullanım, metotlar, map/filter/reduce, sıralama. */
import { EK } from "./j05-ek.ts";
import { bolum, ders, dersler, int, js, rehber, tablo } from "./ortak.ts";

export const LESSONS = dersler(
  ders("j05-diziler", {
    neden:
      "Otuz öğrencinin notu için otuz değişken yazılmaz. Dizi, sıralı değerleri tek adda toplar.",
    nerede: "Sepet, mesaj listesi, arama sonuçları, ölçümler.",
    hedefler: [
      "Dizi oluşturur, okur ve değiştirir.",
      "push, pop, shift ve unshift'i doğru uçta kullanır.",
    ],
    on: ["j03-for"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Oluşturmak ve okumak",
        "Değerler köşeli ayraç içinde virgülle ayrılır. İlk öğe 0 numaradadır. length öğe sayısını verir. at(-1) son öğeyi okur.",
        `
        const sehirler = ['İzmir', 'Bursa', 'Van'];
        console.log(sehirler[0]);
        console.log(sehirler.length);
        console.log(sehirler[sehirler.length - 1], sehirler.at(-1));
        `,
        `
        İzmir
        3
        Van Van
        `,
      ),
      bolum(
        "Değiştirmek",
        "Köşeli ayraçla atama yaparak bir öğeyi değiştirirsin. push sona ekler, pop sondan çıkarır ve çıkardığı değeri verir.",
        `
        const sepet = ['defter', 'kalem'];
        sepet[1] = 'silgi';
        sepet.push('çanta');
        const son = sepet.pop();
        console.log(sepet, son);
        `,
        "[ 'defter', 'silgi' ] çanta",
      ),
      bolum(
        "Baştan eklemek ve çıkarmak",
        "unshift başa ekler, shift baştan çıkarır. Geriye kalan bütün öğelerin numarası kayar.",
        `
        const kuyruk = ['Ada', 'Berk'];
        kuyruk.unshift('Ceyda');
        console.log(kuyruk);
        console.log(kuyruk.shift(), kuyruk.length);
        `,
        `
        [ 'Ceyda', 'Ada', 'Berk' ]
        Ceyda 2
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Sınırın dışı",
        "Olmayan numarayı okumak hata vermez, undefined verir. Olmayan bir numaraya yazmak ise diziyi uzatır ve arada boşluk bırakır. Boşluklu dizi neredeyse her zaman hatadır.",
        `
        const d = [1, 2];
        console.log(d[5]);
        d[4] = 9;
        console.log(d.length, d);
        `,
        `
        undefined
        5 [ 1, 2, <2 empty items>, 9 ]
        `,
      ),
      bolum(
        "splice: ortadan çıkarmak",
        "splice(yer, adet, ...yeniler) verilen yerden adet kadar öğe çıkarır, istersen yerine yenilerini koyar. Çıkarılanları dizi olarak verir.",
        `
        const l = ['a', 'b', 'c', 'd'];
        console.log(l.splice(1, 2));
        console.log(l);
        l.splice(1, 0, 'X');
        console.log(l);
        `,
        `
        [ 'b', 'c' ]
        [ 'a', 'd' ]
        [ 'a', 'X', 'd' ]
        `,
      ),
      bolum(
        "İki boyutlu dizi",
        "Dizinin öğeleri de dizi olabilir. İlk numara satırı, ikincisi sütunu seçer.",
        `
        const tahta = [
          ['X', 'O', ' '],
          [' ', 'X', 'O'],
        ];
        console.log(tahta[1][2]);
        `,
        "O",
      ),
      bolum(
        "C++ ile farkı",
        "JavaScript dizisi std::vector gibi büyür ve farklı türde değer taşıyabilir. C++'ta sınır dışını [] ile okumak tanımsız davranıştır; JavaScript'te undefined gelir.",
        undefined,
        undefined,
        tablo(
          ["İş", "std::vector", "JavaScript"],
          ["Sona ekle", "push_back(x)", "push(x)"],
          ["Sondan çıkar", "pop_back() (değer vermez)", "pop() (değeri verir)"],
          ["Uzunluk", "size()", "length (parantezsiz)"],
          ["Son öğe", "back()", "at(-1)"],
        ),
      ),
    ],
    terimler: [
      ["dizi", "array", "Sıralı değerler listesi."],
      ["öğe", "element", "Dizideki tek bir değer."],
      ["sıra numarası", "index", "Öğenin 0'dan başlayan yeri."],
    ],
    hatalar: [
      [
        "dizi.length() yazmak",
        "length bir metot değil özelliktir; “not a function” hatası oluşur.",
        "Parantezsiz yaz: dizi.length",
      ],
      [
        "Son öğeyi dizi[dizi.length] ile okumak",
        "Numaralar 0'dan başlar; bu yer boştur.",
        "dizi[dizi.length - 1] ya da dizi.at(-1) kullan.",
      ],
    ],
    gercek: [
      "Yazıcı kuyruğu: yeni iş push ile sona eklenir, sıradaki shift ile baştan alınır.",
      "“Geri al” özelliği: işlemler push ile yığılır, geri alınca pop ile sonuncusu çıkar.",
    ],
    kavram: [
      {
        s: "pop ne yapar?",
        d: "Son öğeyi çıkarır ve onu verir",
        y: {
          "İlk öğeyi çıkarır": "Bu shift'in işidir.",
          "Son öğeyi yalnız gösterir":
            "pop diziyi de kısaltır; yalnız okumak için at(-1) kullan.",
        },
        n: "pop diziyi değiştirir ve çıkardığı değeri döndürür.",
        i: "push'un tersi.",
      },
      {
        s: "Sıradaki müşteriyi kuyruğun başından almak için hangisi kullanılır?",
        d: "shift()",
        y: {
          "pop()": "Sondan, yani en son gelenden çıkarır.",
          "unshift()": "Başa ekler, çıkarmaz.",
        },
        n: "shift ilk öğeyi çıkarıp verir.",
        i: "Hangi uçtan çıkarılmalı?",
      },
      {
        s: "3 öğeli d için d[3] ne verir?",
        d: "undefined",
        y: {
          "Son öğe": "Son öğe d[2]'dir.",
          Hata: "Sınır dışını okumak hata vermez.",
        },
        n: "Olmayan numara undefined verir.",
        i: "Geçerli numaralar: 0, 1, 2.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b, c] = [int(r, 1, 9), int(r, 10, 19), int(r, 20, 29)];
        return {
          k: `
          const d = [${a}, ${b}];
          d.push(${c});
          d.shift();
          console.log(d.length, d[0]);
          `,
          c: `2 ${b}`,
          n: `push sona ${c} ekler, shift baştan ${a} değerini çıkarır.`,
          i: "Her satırdan sonra diziyi yeniden yaz.",
          t: [[`2 ${a}`, "shift ilk öğeyi çıkardı; başa ikincisi geçti."]],
        };
      },
      (r) => {
        const y = int(r, 0, 2);
        const l = ["a", "b", "c", "d"];
        l.splice(y, 1);
        return {
          k: `
          const harfler = ['a', 'b', 'c', 'd'];
          harfler.splice(${y}, 1);
          console.log(harfler.join('-'));
          `,
          c: l.join("-"),
          n: `${y} numaralı öğe çıkar; join kalanları birleştirir.`,
          i: "Numaralar 0'dan başlıyor.",
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          const a = [${n}, ${n + 1}];
          const b = a;
          b.push(0);
          console.log(a.length, a.at(-1));
          `,
          c: "3 0",
          n: "b yeni bir dizi değil; a ile aynı diziyi gösterir.",
          i: "b = a diziyi kopyalar mı?",
          t: [
            [
              `2 ${n + 1}`,
              "Atama diziyi kopyalamaz; iki ad aynı diziyi gösterir.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Listenin sonuna yeni görev ekle.",
        k: `
        const gorevler = ['Oku'];
        gorevler.___('Yaz');
        console.log(gorevler);
        `,
        a: [["push"]],
        c: "[ 'Oku', 'Yaz' ]",
        n: "push sona ekler.",
        i: "Dört harfli metot.",
        t: [
          [0, ["unshift"], "unshift başa ekler; sıra değişir."],
          [0, ["push_back"], "Bu, C++'taki addır."],
        ],
      },
      (r) => {
        const l = [int(r, 1, 9), int(r, 1, 9), int(r, 10, 19)];
        return {
          s: "Son öğeyi oku, diziyi değiştirme.",
          k: `
          const d = [${l.join(", ")}];
          console.log(d[d.length ___], d.length);
          `,
          a: [["- 1", "-1"]],
          c: `${l[2]} 3`,
          n: "Son numara uzunluktan bir eksiktir.",
          i: "Numaralar 0'dan başlar.",
        };
      },
      {
        s: "İkinci öğeyi çıkar.",
        k: `
        const d = ['x', 'y', 'z'];
        d.splice(___, ___);
        console.log(d);
        `,
        a: [["1"], ["1"]],
        c: "[ 'x', 'z' ]",
        n: "İlk değer yer (1), ikinci değer adet (1).",
        i: "İkinci öğenin numarası kaç?",
        t: [[0, ["2"], "2 numara üçüncü öğedir."]],
      },
    ],
    kaynaklar: [
      js("Global_Objects/Array", "Array"),
      rehber("Indexed_collections", "Indexed collections"),
    ],
  }),

  ders("j05-dizi-metotlari", {
    neden:
      "Aramak, kesmek, birleştirmek için her seferinde döngü yazmak gerekmez. Dizinin hazır metotları hem daha kısa hem daha az hatalıdır.",
    nerede: "Ürün ararken, etiketi denetlerken, listeyi sayfalara bölerken.",
    hedefler: [
      "includes, indexOf, find, some ve every arasından uygun olanı seçer.",
      "Diziyi değiştiren metotları değiştirmeyenlerden ayırır.",
    ],
    on: ["j05-diziler", "j04-callback"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Var mı, nerede?",
        "includes doğru ya da yanlış verir. indexOf yerini verir; yoksa -1 döner. 0 geçerli bir yer olduğu için sonucu if içinde doğrudan kullanma.",
        `
        const renkler = ['mavi', 'yeşil', 'mor'];
        console.log(renkler.includes('mor'));
        console.log(renkler.indexOf('mavi'), renkler.indexOf('sarı'));
        `,
        `
        true
        0 -1
        `,
      ),
      bolum(
        "Koşula uyan ilk öğe",
        "find koşula uyan ilk öğeyi, findIndex onun yerini verir. Bulunamazsa sırayla undefined ve -1 gelir.",
        `
        const urunler = [
          { ad: 'Defter', fiyat: 45 },
          { ad: 'Çanta', fiyat: 420 },
        ];
        const pahali = urunler.find((u) => u.fiyat > 100);
        console.log(pahali.ad);
        console.log(urunler.find((u) => u.fiyat > 1000));
        `,
        `
        Çanta
        undefined
        `,
      ),
      bolum(
        "Hepsi mi, en az biri mi?",
        "every bütün öğeler koşula uyuyorsa, some en az biri uyuyorsa true verir.",
        `
        const notlar = [70, 45, 90];
        console.log(notlar.every((n) => n >= 50));
        console.log(notlar.some((n) => n >= 90));
        `,
        `
        false
        true
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "slice ve splice",
        "Adları benzer ama işleri ayrıdır. slice(bas, son) bir parçayı kopyalar, son dahil değildir ve asıl dizi değişmez. splice ise diziyi değiştirir.",
        `
        const d = [10, 20, 30, 40];
        console.log(d.slice(1, 3));
        console.log(d.slice(-2));
        console.log(d.length);
        `,
        `
        [ 20, 30 ]
        [ 30, 40 ]
        4
        `,
      ),
      bolum(
        "Birleştirmek",
        "concat iki diziden yeni bir dizi yapar. join öğeleri araya koyduğun metinle birleştirip metin verir. reverse diziyi yerinde ters çevirir; asıl sırayı korumak için toReversed kullan.",
        `
        const a = [1, 2];
        console.log(a.concat([3]), a.join(' + '));
        console.log(a.toReversed(), a);
        `,
        `
        [ 1, 2, 3 ] 1 + 2
        [ 2, 1 ] [ 1, 2 ]
        `,
      ),
      bolum(
        "Hangisi asıl diziyi değiştirir?",
        "Beklenmedik değişikliklerin çoğu bu iki sütunu karıştırmaktan gelir.",
        undefined,
        undefined,
        tablo(
          ["Diziyi değiştirir", "Yeni değer verir, dizi aynı kalır"],
          ["push, pop, shift, unshift", "slice, concat, join"],
          ["splice", "toSpliced, filter"],
          ["sort, reverse", "toSorted, toReversed"],
          ["fill", "map"],
        ),
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta std::find, std::any_of ve std::all_of ayrı fonksiyonlardır ve begin/end ister. JavaScript'te bunlar dizinin kendi metotlarıdır.",
      ),
    ],
    terimler: [
      [
        "yerinde değiştirme",
        "mutation",
        "Var olan dizinin içeriğini değiştirmek.",
      ],
      ["koşul fonksiyonu", "predicate", "true ya da false döndüren callback."],
    ],
    hatalar: [
      [
        "if (dizi.indexOf('mavi')) yazmak",
        "İlk öğe için sonuç 0'dır ve yanlış sayılır; -1 ise doğru sayılır.",
        "dizi.includes('mavi') kullan.",
      ],
      [
        "slice yerine splice yazmak",
        "Asıl diziden öğe silinir.",
        "Kopya için slice, çıkarma için splice.",
      ],
      [
        "find sonucunu denetlemeden özelliğini okumak",
        "Bulunamazsa undefined gelir ve “Cannot read properties of undefined” hatası oluşur.",
        "sonuc?.ad ya da önce if (sonuc) yaz.",
      ],
    ],
    gercek: [
      "Haber sitesi yazıları onarlı sayfalara slice(sayfa * 10, sayfa * 10 + 10) ile böler.",
      "Kayıt formu, seçilen kullanıcı adının listede olup olmadığını some ile sorar.",
    ],
    kavram: [
      {
        s: "Hangisi asıl diziyi değiştirir?",
        d: "splice",
        y: {
          slice: "slice kopya verir.",
          concat: "concat yeni dizi verir.",
          includes: "includes yalnız sorar.",
        },
        n: "splice öğeleri yerinde çıkarır ya da ekler.",
        i: "Bir harf farkına dikkat.",
      },
      {
        s: "Bütün kutular dolu mu sorusu için hangisi?",
        d: "every",
        y: {
          some: "some bir tane doluysa bile true verir.",
          find: "find öğeyi verir, sorunun yanıtını değil.",
        },
        n: "every hepsinin koşula uymasını ister.",
        i: "“Her biri” anlamına gelen sözcük.",
      },
      {
        s: "indexOf bulamadığında ne verir?",
        d: "-1",
        y: {
          "0": "0 ilk öğenin yeridir.",
          undefined: "undefined'ı find verir.",
          false: "indexOf sayı döndürür.",
        },
        n: "Geçerli yerler 0 ve üstü olduğu için “yok” -1 ile anlatılır.",
        i: "Geçerli bir yer olamayacak sayı.",
      },
    ],
    cikti: [
      (r) => {
        const b = int(r, 0, 2);
        const d = [5, 6, 7, 8, 9];
        return {
          k: `
          const d = [5, 6, 7, 8, 9];
          console.log(d.slice(${b}, ${b + 2}));
          console.log(d.length);
          `,
          c: `
          [ ${d.slice(b, b + 2).join(", ")} ]
          5
          `,
          n: "slice bitiş numarasını almaz ve asıl diziyi değiştirmez.",
          i: "İkinci değer dahil değil.",
          t: [
            [
              `[ ${d.slice(b, b + 3).join(", ")} ]\n5`,
              "Bitiş numarasındaki öğe alınmaz.",
            ],
          ],
        };
      },
      (r) => {
        const s = int(r, 40, 80);
        const n = [55, 62, 78];
        return {
          k: `
          const notlar = [55, 62, 78];
          console.log(notlar.some((n) => n > ${s}));
          console.log(notlar.every((n) => n > ${s}));
          `,
          c: `
          ${n.some((x) => x > s)}
          ${n.every((x) => x > s)}
          `,
          n: `Öğeler tek tek ${s} ile karşılaştırılır.`,
          i: "some: en az biri. every: hepsi.",
        };
      },
      {
        k: `
        const d = ['a', 'b', 'c'];
        console.log(d.indexOf('a'), d.indexOf('z'));
        console.log(d.find((x) => x > 'a'));
        `,
        c: `
        0 -1
        b
        `,
        n: "İlk öğenin yeri 0, olmayanınki -1. find ilk uyan öğeyi verir.",
        i: "find öğenin kendisini döndürür.",
      },
    ],
    bosluk: [
      {
        s: "Listede 'admin' olup olmadığını sor.",
        k: `
        const roller = ['admin', 'yazar'];
        console.log(roller.___('admin'));
        `,
        a: [["includes"]],
        c: "true",
        n: "includes doğrudan true ya da false verir.",
        i: "“İçerir” anlamına gelen fiil.",
        t: [
          [0, ["indexOf"], "indexOf 0 verir; true değil."],
          [0, ["contains"], "Dizilerde contains yoktur."],
        ],
      },
      (r) => {
        const s = int(r, 20, 60);
        return {
          s: `Fiyatı ${s} liranın altındaki ilk ürünü bul.`,
          k: `
          const fiyatlar = [90, ${s - 5}, 10];
          console.log(fiyatlar.___((f) => f < ${s}));
          `,
          a: [["find"]],
          c: String(s - 5),
          n: "find koşula uyan ilk öğeyi verir.",
          i: "“Bul” sözcüğünün İngilizcesi.",
          t: [
            [0, ["filter"], "filter hepsini dizi olarak verir."],
            [0, ["findIndex"], "findIndex yerini verir."],
          ],
        };
      },
      {
        s: "İlk iki öğenin kopyasını al; asıl dizi değişmesin.",
        k: `
        const d = [1, 2, 3];
        console.log(d.___(0, 2), d.length);
        `,
        a: [["slice"]],
        c: "[ 1, 2 ] 3",
        n: "slice kopya verir.",
        i: "splice değil.",
        t: [
          [
            0,
            ["splice"],
            "splice öğeleri asıl diziden çıkarır; uzunluk 1 olur.",
          ],
        ],
      },
    ],
    kaynaklar: [
      js("Global_Objects/Array/find", "Array.prototype.find"),
      js("Global_Objects/Array/slice", "Array.prototype.slice"),
    ],
  }),

  ders("j05-map-filter-reduce", {
    neden:
      "Listeyi dönüştürmek, süzmek ve özetlemek veri işinin büyük bölümüdür. Bu üç metot, ne yapıldığını döngüden daha açık anlatır.",
    nerede:
      "Ürün listesini ekrana çevirirken, geçen öğrencileri seçerken, sepet toplamını bulurken.",
    hedefler: [
      "map, filter ve reduce'un ne döndürdüğünü açıklar.",
      "Üçünü art arda bağlar.",
    ],
    on: ["j05-dizi-metotlari"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "map: her öğeyi dönüştür",
        "map her öğe için callback'i çağırır ve dönen değerlerden aynı uzunlukta yeni bir dizi kurar.",
        `
        const fiyatlar = [100, 50, 20];
        const kdvli = fiyatlar.map((f) => f * 1.2);
        console.log(kdvli);
        console.log(fiyatlar);
        `,
        `
        [ 120, 60, 24 ]
        [ 100, 50, 20 ]
        `,
      ),
      bolum(
        "filter: uyanları seç",
        "filter callback'in true verdiği öğeleri yeni bir diziye alır. Hiçbiri uymazsa boş dizi gelir.",
        `
        const ogrenciler = [
          { ad: 'Ada', not: 85 },
          { ad: 'Berk', not: 42 },
          { ad: 'Ceyda', not: 70 },
        ];
        const gecen = ogrenciler.filter((o) => o.not >= 50);
        console.log(gecen.map((o) => o.ad));
        `,
        "[ 'Ada', 'Ceyda' ]",
      ),
      bolum(
        "reduce: tek değere indir",
        "reduce'un callback'i iki değer alır: şimdiye kadarki sonuç ve sıradaki öğe. Döndürdüğün değer bir sonraki turun sonucu olur. İkinci parametre başlangıç değeridir; her zaman yaz.",
        `
        const sepet = [
          { ad: 'Defter', fiyat: 45, adet: 3 },
          { ad: 'Kalem', fiyat: 15, adet: 2 },
        ];
        const toplam = sepet.reduce((t, u) => t + u.fiyat * u.adet, 0);
        console.log(toplam);
        `,
        "165",
      ),
    ],
    ayrinti: [
      bolum(
        "reduce'u adım adım izle",
        "Aynı işi yapan döngüyle karşılaştır: birikim değişkeni callback'in ilk parametresidir.",
        `
        const sonuc = [5, 8, 2].reduce((birikim, x) => {
          console.log(birikim, '+', x);
          return birikim + x;
        }, 0);
        console.log(sonuc);
        `,
        `
        0 + 5
        5 + 8
        13 + 2
        15
        `,
      ),
      bolum(
        "Zincirlemek",
        "filter ve map dizi döndürdüğü için art arda yazılabilir. Önce süzmek, sonra dönüştürmek genellikle daha okunaklıdır.",
        `
        const siparisler = [
          { sehir: 'Van', tutar: 120 },
          { sehir: 'Bursa', tutar: 80 },
          { sehir: 'Van', tutar: 200 },
        ];
        const van = siparisler
          .filter((s) => s.sehir === 'Van')
          .map((s) => s.tutar)
          .reduce((a, b) => a + b, 0);
        console.log(van);
        `,
        "320",
      ),
      bolum(
        "Saymak ve gruplamak",
        "Başlangıç değeri bir nesne de olabilir. Aşağıda her harfin kaç kez geçtiği sayılır.",
        `
        const say = ['a', 'b', 'a'].reduce((s, h) => {
          s[h] = (s[h] ?? 0) + 1;
          return s;
        }, {});
        console.log(say);
        `,
        "{ a: 2, b: 1 }",
      ),
      bolum(
        "forEach farkı",
        "forEach yalnız gezer, değer döndürmez. Yeni dizi gerekiyorsa map, yalnız bir iş yapılacaksa forEach ya da for...of kullan.",
        `
        console.log([1, 2].forEach((x) => x * 2));
        console.log([1, 2].map((x) => x * 2));
        `,
        `
        undefined
        [ 2, 4 ]
        `,
      ),
      bolum(
        "C++ ile farkı",
        "std::transform map'e, std::copy_if filter'a, std::accumulate reduce'a karşılık gelir. C++ sürümleri sonucu yazacağı yeri ister; JavaScript yeni dizi döndürür.",
      ),
    ],
    terimler: [
      ["dönüştürme", "map", "Her öğeden yeni bir değer üretmek."],
      ["süzme", "filter", "Koşula uyan öğeleri seçmek."],
      ["indirgeme", "reduce", "Bütün öğelerden tek bir sonuç üretmek."],
    ],
    hatalar: [
      [
        "reduce'a başlangıç değeri vermemek",
        "Boş dizide hata oluşur; nesne dizisinde ilk öğe birikim sanılır.",
        "İkinci parametreyi yaz: reduce(…, 0)",
      ],
      [
        "Bloklu map callback'inde return unutmak",
        "Bütün öğeler undefined olur.",
        "return ekle ya da tek ifade yaz.",
      ],
      [
        "map'i yalnız gezmek için kullanmak",
        "Kullanılmayan bir dizi üretir ve okuyanı yanıltır.",
        "forEach ya da for...of kullan.",
      ],
    ],
    gercek: [
      "Hava durumu ekranı saatlik ölçümleri filter ile bugüne indirir, map ile çizilecek noktalara çevirir.",
      "Banka ekstresinde aylık gider reduce ile toplanır.",
    ],
    kavram: [
      {
        s: "5 öğeli diziye map uygulanırsa sonuç kaç öğelidir?",
        d: "5",
        y: {
          "Koşula uyan kadar": "Süzen filter'dır.",
          "1": "Tek değere indiren reduce'dur.",
        },
        n: "map her öğe için tam bir değer üretir.",
        i: "Her öğeye karşılık bir sonuç.",
      },
      {
        s: "Sepetin toplam tutarını bulmak için hangisi?",
        d: "reduce",
        y: {
          map: "map tutarların listesini verir, toplamı değil.",
          filter: "filter öğe seçer.",
        },
        n: "Birçok değerden tek sonuç çıkarılır.",
        i: "Sonuç dizi mi, tek değer mi?",
      },
      {
        s: "Sonuç neden [ undefined, undefined ]?",
        k: "[1, 2].map((x) => { x * 2; });",
        d: "Blokta return yok",
        y: {
          "map sayılarla çalışmaz": "Her türle çalışır.",
          "Dizi boş": "Dizide iki öğe var; sonuç da iki öğeli.",
        },
        n: "Süslü ayraçlı gövdede return gerekir.",
        i: "Ok fonksiyonunun gövdesine bak.",
      },
    ],
    cikti: [
      (r) => {
        const k = int(r, 2, 5);
        return {
          k: `
          const d = [1, 2, 3, 4];
          const s = d.filter((x) => x % 2 === 0).map((x) => x * ${k});
          console.log(s);
          `,
          c: `[ ${2 * k}, ${4 * k} ]`,
          n: `Önce 2 ve 4 seçilir, sonra ${k} ile çarpılır.`,
          i: "Soldan sağa: önce süz, sonra dönüştür.",
          t: [
            [
              `[ ${k}, ${2 * k}, ${3 * k}, ${4 * k} ]`,
              "filter tek sayıları elemişti.",
            ],
          ],
        };
      },
      (r) => {
        const l = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)];
        const b = int(r, 1, 3) * 10;
        return {
          k: `
          const t = [${l.join(", ")}].reduce((a, x) => a + x, ${b});
          console.log(t);
          `,
          c: String(l.reduce((a, x) => a + x, b)),
          n: `Birikim ${b} ile başlar ve öğeler eklenir.`,
          i: "Son parametre başlangıç değeridir.",
          t: [
            [
              String(l.reduce((a, x) => a + x, 0)),
              `Başlangıç değeri 0 değil ${b}.`,
            ],
          ],
        };
      },
      {
        k: `
        const adlar = ['ada', 'ece'];
        const uzun = adlar.map((a) => a.length);
        console.log(uzun, adlar);
        `,
        c: "[ 3, 3 ] [ 'ada', 'ece' ]",
        n: "map yeni dizi verir; asıl dizi aynı kalır.",
        i: "map asıl diziyi değiştirir mi?",
      },
    ],
    bosluk: [
      (r) => {
        const s = int(r, 50, 70);
        return {
          s: `${s} ve üstü notları seç.`,
          k: `
          const notlar = [${s}, ${s - 10}, ${s + 15}];
          console.log(notlar.___((n) => n >= ${s}));
          `,
          a: [["filter"]],
          c: `[ ${s}, ${s + 15} ]`,
          n: "filter koşula uyanları alır.",
          i: "“Süz” anlamına gelen metot.",
          t: [
            [0, ["map"], "map true ve false değerlerinden bir dizi verir."],
            [0, ["find"], "find yalnız ilk uyan öğeyi verir."],
          ],
        };
      },
      {
        s: "Toplamı bul; başlangıç değerini de yaz.",
        k: `
        const giderler = [120, 80, 50];
        console.log(giderler.___((t, g) => t + g, ___));
        `,
        a: [["reduce"], ["0"]],
        c: "250",
        n: "reduce birikimi 0'dan başlatıp öğeleri ekler.",
        i: "Toplamın başlangıcı kaç olmalı?",
      },
      {
        s: "Ürün adlarının listesini çıkar.",
        k: `
        const urunler = [{ ad: 'Kalem' }, { ad: 'Defter' }];
        console.log(urunler.___((u) => ___));
        `,
        a: [["map"], ["u.ad"]],
        c: "[ 'Kalem', 'Defter' ]",
        n: "map her nesneden yalnız adı alır.",
        i: "Aynı sayıda öğe, farklı değer.",
        t: [[0, ["forEach"], "forEach değer döndürmez."]],
      },
    ],
    kaynaklar: [
      js("Global_Objects/Array/map", "Array.prototype.map"),
      js("Global_Objects/Array/filter", "Array.prototype.filter"),
      js("Global_Objects/Array/reduce", "Array.prototype.reduce"),
    ],
  }),

  ders("j05-siralama", {
    neden:
      "sort kural verilmezse sayıları da metin gibi sıralar: 100, 25'ten önce gelir. Türkçe adlarda da varsayılan sıra yanlıştır. Doğru kuralı yazmak iki satırlık iştir.",
    nerede: "Fiyata, ada, tarihe göre listeleme; puan tablosu.",
    hedefler: [
      "Karşılaştırma fonksiyonu yazar.",
      "Türkçe metinleri localeCompare ile sıralar.",
    ],
    on: ["j05-map-filter-reduce"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "Kuralsız sort metin gibi sıralar",
        "sort kural almazsa öğeleri metne çevirip sözlük sırasına koyar. Sayılar için karşılaştırma fonksiyonu ver.",
        `
        const sayilar = [100, 25, 3];
        console.log(sayilar.toSorted());
        console.log(sayilar.toSorted((a, b) => a - b));
        console.log(sayilar.toSorted((a, b) => b - a));
        `,
        `
        [ 100, 25, 3 ]
        [ 3, 25, 100 ]
        [ 100, 25, 3 ]
        `,
      ),
      bolum(
        "Karşılaştırma fonksiyonu nasıl çalışır?",
        "Fonksiyon iki öğe alır. Eksi sayı döndürürsen a öne, artı sayı döndürürsen b öne geçer, 0 ise sıraları korunur. Bu yüzden a - b küçükten büyüğe sıralar.",
        `
        const urunler = [
          { ad: 'Çanta', fiyat: 420 },
          { ad: 'Kalem', fiyat: 15 },
        ];
        urunler.sort((a, b) => a.fiyat - b.fiyat);
        console.log(urunler[0].ad);
        `,
        "Kalem",
      ),
      bolum(
        "Türkçe adlar",
        "Varsayılan sıra karakter numarasına bakar; Ç, Ö, Ş, İ sona düşer. localeCompare dilin kuralını kullanır.",
        `
        const adlar = ['Zeynep', 'Çınar', 'Can', 'İpek'];
        console.log(adlar.toSorted());
        console.log(adlar.toSorted((a, b) => a.localeCompare(b, 'tr')));
        `,
        `
        [ 'Can', 'Zeynep', 'Çınar', 'İpek' ]
        [ 'Can', 'Çınar', 'İpek', 'Zeynep' ]
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "sort diziyi değiştirir",
        "sort asıl diziyi yerinde sıralar ve aynı diziyi geri verir. Asıl sıra gerekiyorsa toSorted ya da [...dizi].sort() kullan.",
        `
        const d = [3, 1, 2];
        const s = d.sort((a, b) => a - b);
        console.log(d, s === d);
        `,
        "[ 1, 2, 3 ] true",
      ),
      bolum(
        "İki ölçütle sıralamak",
        "İlk ölçüt eşitse ikinciye bakılır. Sonuç 0 olduğunda || sağdaki karşılaştırmaya geçer.",
        `
        const l = [
          { ad: 'Ece', puan: 80 },
          { ad: 'Ada', puan: 80 },
          { ad: 'Can', puan: 95 },
        ];
        l.sort((a, b) => b.puan - a.puan || a.ad.localeCompare(b.ad, 'tr'));
        console.log(l.map((x) => x.ad).join(', '));
        `,
        "Can, Ada, Ece",
      ),
      bolum(
        "C++ ile farkı",
        "std::sort karşılaştırıcısı “a, b'den önce mi?” sorusuna bool yanıt verir: a < b. JavaScript'te sayı döndürülür. true ve false döndürmek 1 ve 0 sayılır, eksi sonuç hiç çıkmaz; sıralama güvenilmez olur.",
      ),
    ],
    terimler: [
      [
        "karşılaştırma fonksiyonu",
        "compare function",
        "İki öğeden hangisinin önce geleceğini sayıyla bildiren fonksiyon.",
      ],
      [
        "kararlı sıralama",
        "stable sort",
        "Eşit öğelerin ilk sırasını koruyan sıralama; JavaScript'te sort kararlıdır.",
      ],
    ],
    hatalar: [
      [
        "Sayıları kuralsız sort ile sıralamak",
        "Metin gibi karşılaştırılır; 100, 25'in önüne geçer.",
        "sort((a, b) => a - b) yaz.",
      ],
      [
        "sort((a, b) => a > b) yazmak",
        "true/false eksi değer üretmez.",
        "a - b ya da localeCompare kullan.",
      ],
    ],
    gercek: [
      "Rehber uygulamasında Çiğdem'in Zeynep'ten sonra gelmesi, dil kuralı kullanılmadığını gösterir.",
      "Puan tablosu önce puana, eşitlikte ada göre sıralanır.",
    ],
    kavram: [
      {
        s: "Fiyatı büyükten küçüğe sıralayan hangisi?",
        d: "(a, b) => b.fiyat - a.fiyat",
        y: {
          "(a, b) => a.fiyat - b.fiyat": "Bu küçükten büyüğe sıralar.",
          "(a, b) => a.fiyat > b.fiyat": "Eksi sayı üretmez; güvenilmez.",
        },
        n: "Büyük olanın öne geçmesi için b - a kullanılır.",
        i: "Sonuç eksiyse a öne geçer.",
      },
      {
        s: "[10, 9, 1].sort() sonucu nedir?",
        d: "[ 1, 10, 9 ]",
        y: {
          "[ 1, 9, 10 ]": "Kural verilmediği için metin gibi sıralanır.",
          "[ 10, 9, 1 ]": "sort diziyi sıralar; olduğu gibi bırakmaz.",
        },
        n: "'10' metni '9' metninden önce gelir.",
        i: "Kural yoksa metin karşılaştırması yapılır.",
      },
      {
        s: "Asıl diziyi bozmadan sıralı kopya veren hangisi?",
        d: "dizi.toSorted((a, b) => a - b)",
        y: {
          "dizi.sort((a, b) => a - b)": "Asıl diziyi yerinde değiştirir.",
          "dizi.sorted()": "Böyle bir metot yok; bu başka bir dilin adıdır.",
        },
        n: "toSorted yeni dizi verir.",
        i: "to ile başlayan metotlar kopya üretir.",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 10, 19);
        const b = int(r, 2, 9);
        return {
          k: `
          const d = [${b}, ${a}];
          console.log(d.toSorted());
          console.log(d.toSorted((x, y) => x - y));
          `,
          c: `
          [ ${a}, ${b} ]
          [ ${b}, ${a} ]
          `,
          n: `Metin olarak '${a}' '${b}' değerinden önce gelir; sayı olarak ${b} küçüktür.`,
          i: "İlk satırda karşılaştırma kuralı yok.",
          t: [
            [
              `[ ${b}, ${a} ]\n[ ${b}, ${a} ]`,
              "Kuralsız sıralama metin gibi karşılaştırır.",
            ],
          ],
        };
      },
      (r) => {
        const l = [int(r, 1, 30), int(r, 31, 60), int(r, 61, 90)];
        return {
          k: `
          const d = [${l[1]}, ${l[0]}, ${l[2]}];
          d.sort((a, b) => b - a);
          console.log(d[0], d.at(-1));
          `,
          c: `${l[2]} ${l[0]}`,
          n: "b - a büyükten küçüğe sıralar.",
          i: "Başta en büyük mü, en küçük mü var?",
        };
      },
      {
        k: `
        const adlar = ['Şule', 'Selin', 'Tuna'];
        adlar.sort((a, b) => a.localeCompare(b, 'tr'));
        console.log(adlar.join(' '));
        `,
        c: "Selin Şule Tuna",
        n: "Türkçede ş, s'den hemen sonra gelir.",
        i: "Türk alfabesinin sırasını düşün.",
        t: [["Selin Tuna Şule", "Bu sıra localeCompare kullanılmazsa çıkar."]],
      },
    ],
    bosluk: [
      (r) => {
        const l = [int(r, 100, 200), int(r, 20, 99), int(r, 1, 9)];
        return {
          s: "Küçükten büyüğe sırala.",
          k: `
          const d = [${l.join(", ")}];
          d.sort((a, b) => ___);
          console.log(d.join(' '));
          `,
          a: [["a - b"]],
          c: [...l].reverse().join(" "),
          n: "Sonuç eksiyse a öne geçer; bu yüzden küçük olan başa gelir.",
          i: "İki öğenin farkını döndür.",
          t: [[0, ["b - a"], "Bu büyükten küçüğe sıralar."]],
        };
      },
      {
        s: "Türkçe adları doğru sırala.",
        k: `
        const l = ['Ömer', 'Pelin', 'Ozan'];
        l.sort((a, b) => a.___(b, 'tr'));
        console.log(l.join(' '));
        `,
        a: [["localeCompare"]],
        c: "Ozan Ömer Pelin",
        n: "localeCompare Türkçe alfabe sırasını kullanır.",
        i: "“Yerel karşılaştırma”.",
      },
      {
        s: "Asıl diziyi koruyarak sıralı kopya al.",
        k: `
        const d = [2, 1];
        const s = d.___((a, b) => a - b);
        console.log(s, d);
        `,
        a: [["toSorted"]],
        c: "[ 1, 2 ] [ 2, 1 ]",
        n: "toSorted yeni dizi verir.",
        i: "sort'un kopya üreten biçimi.",
        t: [[0, ["sort"], "sort asıl diziyi de değiştirir."]],
      },
    ],
    kaynaklar: [
      js("Global_Objects/Array/sort", "Array.prototype.sort"),
      js("Global_Objects/String/localeCompare", "localeCompare"),
    ],
  }),
  ...EK,
);
