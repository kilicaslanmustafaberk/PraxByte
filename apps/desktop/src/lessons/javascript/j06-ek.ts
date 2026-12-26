/** J06 ek dersleri: Map ve Set, this değeri, özyineleme. */
import { bolum, ders, int, js, pick, rehber } from "./ortak.ts";

export const EK = [
  ders("j06-map-ve-set", {
    neden:
      "“Bu e-posta daha önce geldi mi?” sorusunu dizide her seferinde baştan aramak liste büyüdükçe yavaşlar. Set ve Map bunu doğrudan yanıtlar.",
    nerede: "Yineleneni atma, sayma, önbellek, kimlikle kayıt bulma.",
    hedefler: [
      "Sayma ve gruplama işini Map ile yapar.",
      "Dizi, nesne, Map ve Set arasında seçim yapar.",
    ],
    on: ["j05-dizi-metotlari", "j06-nesneler"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Set: her değer bir kez",
        "add ekler, has var mı diye sorar, delete siler. Var olan değeri yeniden eklemek bir şey değiştirmez.",
        `
        const gelen = new Set();
        gelen.add('ada');
        gelen.add('can');
        gelen.add('ada');
        console.log(gelen.size, gelen.has('can'), gelen.has('ece'));
        `,
        "2 true false",
      ),
      bolum(
        "Map: anahtardan değere",
        "set(anahtar, değer) yazar, get(anahtar) okur. Anahtar yoksa get undefined verir.",
        `
        const stok = new Map([['kalem', 5], ['defter', 2]]);
        stok.set('silgi', 9);
        console.log(stok.get('kalem'), stok.get('cetvel'));
        console.log(stok.size);
        `,
        `
        5 undefined
        3
        `,
      ),
      bolum(
        "Saymak",
        "Eski sayıyı oku, yoksa 0 say, bir fazlasını geri yaz. Bu üç adım sayma ve gruplama işlerinin kalıbıdır.",
        `
        const say = new Map();
        for (const h of 'elma') {
            say.set(h, (say.get(h) ?? 0) + 1);
        }
        for (const h of 'el') say.set(h, say.get(h) + 1);
        console.log(say);
        `,
        "Map(4) { 'e' => 2, 'l' => 2, 'm' => 1, 'a' => 1 }",
      ),
    ],
    ayrinti: [
      bolum(
        "Gezmek",
        "Map'i for...of ile gezince her adımda [anahtar, değer] çifti gelir. Sıra, ekleme sırasıdır.",
        `
        const m = new Map([['a', 1], ['b', 2]]);
        for (const [k, v] of m) console.log(k, v);
        console.log([...m.keys()], [...m.values()]);
        `,
        `
        a 1
        b 2
        [ 'a', 'b' ] [ 1, 2 ]
        `,
      ),
      bolum(
        "Nesne mi, Map mi?",
        "Nesnenin anahtarı metne çevrilir: 1 ile '1' aynı anahtardır. Map anahtarın türünü korur ve nesneyi de anahtar kabul eder. Alanları belli bir kayıt için nesne, çalışırken büyüyen bir sözlük için Map uygundur.",
        `
        const n = {};
        n[1] = 'sayı';
        n['1'] = 'metin';
        const m = new Map([[1, 'sayı'], ['1', 'metin']]);
        console.log(Object.keys(n).length, m.size);
        `,
        "1 2",
        {
          table: {
            head: ["Yapı", "Ne zaman?"],
            rows: [
              ["Dizi", "Sıra ve yineleme önemliyse"],
              ["Nesne", "Alanları önceden belli tek bir kayıt için"],
              ["Map", "Anahtarla bulma, sayma, gruplama"],
              ["Set", "Var mı sorusu ve yineleneni atma"],
            ],
          },
        },
      ),
      bolum(
        "Nesneler başvuruyla karşılaştırılır",
        "İçeriği aynı iki nesne iki ayrı değerdir. Set bunları yinelenen saymaz. Kimlik alanını kullan.",
        `
        const s = new Set([{ no: 1 }, { no: 1 }]);
        const k = new Set([{ no: 1 }, { no: 1 }].map((x) => x.no));
        console.log(s.size, k.size);
        `,
        "2 1",
      ),
      bolum(
        "JSON'a çevirmek",
        "JSON Map ve Set'i tanımaz ve içlerini boş nesne olarak yazar. Önce diziye çevir.",
        `
        const m = new Map([['a', 1]]);
        console.log(JSON.stringify(m));
        console.log(JSON.stringify([...m]));
        `,
        `
        {}
        [["a",1]]
        `,
      ),
      bolum(
        "C++ ile farkı",
        "std::map anahtarları sıralı tutar, std::unordered_map sıra sözü vermez. JavaScript'in Map'i ekleme sırasını korur. C++'ta m[k] olmayan anahtarı ekler; get eklemez.",
      ),
    ],
    terimler: [
      ["eşlem", "Map object", "Her anahtara bir değer bağlayan koleksiyon."],
      [
        "yinelenen",
        "duplicate",
        "Koleksiyonda birden çok kez geçen aynı değer.",
      ],
    ],
    hatalar: [
      [
        "m['a'] = 1 yazmak",
        "Map'e değil, nesnenin özelliğine yazılır; size değişmez.",
        "m.set('a', 1) yaz.",
      ],
      [
        "Set'e aynı içerikli nesneleri koymak",
        "Her nesne ayrı değerdir.",
        "Kimliği ekle: kume.add(x.no).",
      ],
      [
        "m.length okumak",
        "Map ve Set'te length yoktur; undefined gelir.",
        "m.size yaz.",
      ],
    ],
    gercek: [
      "Seçili satırların kimlikleri bir Set'te tutulur: seçili mi sorusu anında yanıtlanır.",
      "Sunucudan gelen kullanıcılar new Map(liste.map((k) => [k.no, k])) ile numarayla bulunur.",
    ],
    kavram: [
      {
        s: "Bir değerin listede olup olmadığı binlerce kez soruluyor. Hangisi uygundur?",
        d: "Set ve has",
        y: {
          "Dizi ve includes": "Her soruda dizi baştan aranır.",
          "JSON.stringify": "Metne çevirip aramak hem yavaş hem yanıltıcıdır.",
        },
        n: "Set, öğe sayısı artsa da has sorusunu hızlı yanıtlar.",
        i: "Var mı sorusu için olan yapı.",
      },
      {
        s: "m = new Map() için m.get('yok') ne verir?",
        d: "undefined",
        y: {
          null: "Olmayan anahtar için undefined döner.",
          Hata: "get hata vermez.",
        },
        n: "Bu yüzden sayarken (m.get(k) ?? 0) yazılır.",
        i: "Olmayan özelliği okumak gibi.",
      },
      {
        s: "Map'in kaç çifti olduğu nasıl sorulur?",
        d: "m.size",
        y: {
          "m.length": "length dizilerde ve metinlerde vardır.",
          "m.count()": "Böyle bir metot yoktur.",
        },
        n: "Map ve Set size kullanır.",
        i: "Boyut.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 4), int(r, 5, 9)];
        return {
          k: `
          const s = new Set([${a}, ${b}, ${a}]);
          s.add(${b});
          s.delete(${a});
          console.log(s.size, s.has(${b}));
          `,
          c: "1 true",
          n: "Küme önce iki değer tutar; biri silinince bir değer kalır.",
          i: "Yinelenenleri çiz, sonra sil.",
          t: [
            [
              "2 true",
              `${a} iki kez yazılsa da kümede bir kez vardı ve silindi.`,
            ],
          ],
        };
      },
      (r) => {
        const w = pick(r, ["kakao", "papaz", "anane"]);
        const h = w[1] as string;
        const n = [...w].filter((x) => x === h).length;
        return {
          k: `
          const m = new Map();
          for (const h of '${w}') m.set(h, (m.get(h) ?? 0) + 1);
          console.log(m.get('${h}'), m.size);
          `,
          c: `${n} ${new Set(w).size}`,
          n: "get harfin sayısını, size farklı harf sayısını verir.",
          i: "Harfleri tek tek işaretle.",
        };
      },
      (r) => {
        const [a, b] = pick(r, [
          ["b", "a"],
          ["z", "c"],
          ["y", "k"],
        ]);
        return {
          k: `
        const m = new Map([['${a}', 1], ['${b}', 2]]);
        m.set('${a}', 3);
        console.log([...m.keys()].join(''));
        `,
          c: `${a}${b}`,
          n: "Var olan anahtarın değeri değişir, yeri değişmez.",
          i: "Sıra ilk eklemeye göredir.",
          t: [[`${b}${a}`, "Map anahtarları alfabeye göre sıralamaz."]],
        };
      },
    ],
    bosluk: [
      (r) => {
        const n = int(r, 4, 9);
        return {
          s: "Yinelenenleri at ve diziye çevir.",
          k: `console.log([...new ___([${n}, ${n}, 1])]);`,
          a: [["Set"]],
          c: `[ ${n}, 1 ]`,
          n: "Set ilk görülen sırayı korur.",
          i: "Her değeri bir kez tutan yapı.",
          t: [[0, ["Map"], "Map çift bekler; sayı verilince hata verir."]],
        };
      },
      {
        s: "Sayacı tamamla.",
        k: `
        const m = new Map();
        for (const x of ['a', 'b', 'a', 'a']) m.set(x, (m.___(x) ?? 0) + 1);
        console.log(m.get('a'));
        `,
        a: [["get"]],
        c: "3",
        n: "Önce eski sayı okunur.",
        i: "Okuyan metot.",
        t: [
          [
            0,
            ["has"],
            "has yalnız true ya da false verir; sayı 2'den ileri gidemez.",
          ],
        ],
      },
      (r) => {
        const [a, b] = [int(r, 1, 5), int(r, 6, 9)];
        return {
          s: "Kimlikten kayda giden bir Map kur.",
          k: `
        const l = [{ no: ${a}, ad: 'Ada' }, { no: ${b}, ad: 'Can' }];
        const m = new Map(l.map((k) => [___, k]));
        console.log(m.get(${b}).ad);
        `,
          a: [["k.no", "k['no']"]],
          c: "Can",
          n: "Her öğe [anahtar, değer] çiftine çevrilir.",
          i: "Anahtar olarak hangi alan aranıyor?",
          t: [[0, ["k.ad"], `O zaman anahtar ${b} değil 'Can' olur.`]],
        };
      },
    ],
    kaynaklar: [
      js("Global_Objects/Map", "Map"),
      js("Global_Objects/Set", "Set"),
    ],
  }),
  ders("j06-this", {
    neden:
      "Aynı fonksiyon bir yerde çalışıp başka yerde “cannot read property” hatası verebilir. Nedeni çoğu zaman this değerinin çağrıya göre değişmesidir.",
    nerede:
      "Nesne metotları, sınıflar, düğmeye verilen metotlar, zamanlayıcılar.",
    hedefler: [
      "Çağrının biçimine bakıp this değerini söyler.",
      "Metodu callback olarak verirken this'i korur.",
    ],
    on: ["j04-ok-fonksiyonlari", "j06-nesneler"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Noktanın solundaki nesne",
        "Bir metodu nesne.metot() biçiminde çağırınca this, noktanın solundaki nesnedir. Aynı fonksiyon iki nesnede iki ayrı sonuç verebilir.",
        `
        function tanit() {
            return 'Ben ' + this.ad;
        }
        const ada = { ad: 'Ada', tanit };
        const can = { ad: 'Can', tanit };
        console.log(ada.tanit());
        console.log(can.tanit());
        `,
        `
        Ben Ada
        Ben Can
        `,
      ),
      bolum(
        "Metodu koparınca",
        "Metodu bir değişkene alıp çağırırsan noktanın solunda nesne kalmaz. Modülde ve sınıfta this undefined olur; eski tarz betikte ise genel nesnedir. İki durumda da aradığın ad orada yoktur.",
        `
        'use strict';
        const sayac = {
            n: 0,
            artir() { this.n++; },
        };
        const f = sayac.artir;
        try {
            f();
        } catch (e) {
            console.log(e.name);
        }
        sayac.artir();
        console.log(sayac.n);
        `,
        `
        TypeError
        1
        `,
      ),
      bolum(
        "Callback olarak vermek",
        "dizi.forEach(nesne.metot) da metodu koparır. Aradaki ok fonksiyonu çağrıyı yeniden nesne üzerinden yapar.",
        `
        const kutu = {
            toplam: 0,
            ekle(x) { this.toplam += x; },
        };
        [3, 4].forEach((x) => kutu.ekle(x));
        console.log(kutu.toplam);
        `,
        "7",
      ),
    ],
    ayrinti: [
      bolum(
        "bind: this'i sabitlemek",
        "f.bind(nesne), this değeri o nesne olan yeni bir fonksiyon verir. Asıl fonksiyon değişmez ve bind onu çağırmaz.",
        `
        const lamba = {
            acik: false,
            cevir() { this.acik = !this.acik; },
        };
        const dugme = lamba.cevir.bind(lamba);
        dugme();
        console.log(lamba.acik);
        `,
        "true",
      ),
      bolum(
        "call ve apply: bir kez seçmek",
        "f.call(nesne, a, b) fonksiyonu hemen çağırır ve this'i o çağrı için belirler. apply değerleri dizi olarak alır.",
        `
        function tasi(dx, dy) {
            this.x += dx;
            this.y += dy;
        }
        const nokta = { x: 1, y: 1 };
        tasi.call(nokta, 2, 3);
        tasi.apply(nokta, [10, 10]);
        console.log(nokta);
        `,
        "{ x: 13, y: 14 }",
      ),
      bolum(
        "Ok fonksiyonunun this'i yoktur",
        "Ok fonksiyonu this'i yazıldığı yerden alır. Bu yüzden metodun içindeki zamanlayıcıda işe yarar, ama nesnenin metodu olarak yazılınca nesneyi göstermez.",
        `
        const saat = {
            n: 0,
            basla() {
                setTimeout(() => {
                    this.n++;
                    console.log(this.n);
                }, 10);
            },
        };
        saat.basla();
        `,
        "1",
      ),
      bolum(
        "Bakılacak sıra",
        "Çağrıya şu sırayla bak; ilk uyan satır this değerini verir.",
        undefined,
        undefined,
        {
          table: {
            head: ["Çağrı", "this"],
            rows: [
              ["Ok fonksiyonu", "yazıldığı yerdeki this"],
              ["new Sinif()", "yeni kurulan nesne"],
              ["bind, call, apply", "verilen nesne"],
              ["nesne.metot()", "noktanın solundaki nesne"],
              ["f()", "undefined ya da eski betikte genel nesne"],
            ],
          },
        },
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta this her zaman metodun ait olduğu nesnenin adresidir ve metot nesneden koparılamaz. JavaScript'te fonksiyon bağımsız bir değerdir; this her çağrıda yeniden belirlenir.",
      ),
    ],
    terimler: [
      [
        "this değeri",
        "this binding",
        "Fonksiyonun içinde this'in o çağrıda gösterdiği nesne.",
      ],
      [
        "bağlamak",
        "bind",
        "Fonksiyonun this değerini sabitlemiş yeni bir fonksiyon üretmek.",
      ],
      [
        "katı kip",
        "strict mode",
        "Bazı sessiz hataları görünür yapan kurallar; modül ve sınıflarda kendiliğinden açıktır.",
      ],
    ],
    hatalar: [
      [
        "dugme.addEventListener('click', kutu.ekle) yazmak",
        "Metot koparılır; this kutu olmaz.",
        "() => kutu.ekle() ya da kutu.ekle.bind(kutu) ver.",
      ],
      [
        "Nesne metodunu ok fonksiyonuyla yazmak",
        "Ok fonksiyonu nesneyi değil dışarıdaki this'i görür.",
        "ad() { … } biçimini kullan.",
      ],
      [
        "bind sonucunu kullanmamak",
        "f.bind(x); tek başına bir şey değiştirmez.",
        "Sonucu sakla: const g = f.bind(x);",
      ],
    ],
    gercek: [
      "Sınıfla yazılmış bir bileşenin düğmesi tıklanınca “undefined” hatası veriyorsa ilk şüpheli koparılmış metottur.",
      "Kütüphaneler çoğu zaman this yerine değeri parametreyle verir; bu daha az şaşırtır.",
    ],
    kavram: [
      {
        s: "const f = kutu.yaz; f(); çağrısında (katı kipte) this nedir?",
        d: "undefined",
        y: {
          kutu: "Çağrıda noktanın solunda kutu yok.",
          f: "Fonksiyon kendi this'i olmaz.",
        },
        n: "this, fonksiyonun nereden geldiğine değil nasıl çağrıldığına bakar.",
        i: "Çağrı satırında nokta var mı?",
      },
      {
        s: "Hangisi fonksiyonu hemen çağırır?",
        d: "f.call(nesne)",
        y: {
          "f.bind(nesne)": "bind yalnız yeni fonksiyon verir.",
          "() => nesne.f()": "Bu yalnız bir fonksiyon tanımıdır.",
        },
        n: "call ve apply çağırır, bind hazırlar.",
        i: "“Call” ne demek?",
      },
      {
        s: "Metodun içindeki setTimeout'ta this'i korumanın en kısa yolu nedir?",
        d: "Ok fonksiyonu yazmak",
        y: {
          "function () { … } yazmak":
            "Zamanlayıcı onu nesnesiz çağırır; this değişir.",
          "this'i parametre yapmak": "this bir parametre adı olamaz.",
        },
        n: "Ok fonksiyonu this'i metottan alır.",
        i: "Kendi this'i olmayan fonksiyon hangisi?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 10, 19)];
        return {
          k: `
          function oku() { return this.v; }
          const x = { v: ${a}, oku };
          const y = { v: ${b}, oku: x.oku };
          console.log(y.oku());
          `,
          c: `${b}`,
          n: "Çağrı y üzerinden yapıldı; fonksiyonun x'ten gelmesi önemli değil.",
          i: "Noktanın solunda kim var?",
          t: [
            [`${a}`, "this, fonksiyonun alındığı değil çağrıldığı nesnedir."],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 2, 9), int(r, 10, 19)];
        return {
          k: `
          function oku() { return this.v; }
          const g = oku.bind({ v: ${a} });
          const y = { v: ${b}, g };
          console.log(y.g());
          `,
          c: `${a}`,
          n: "bind ile sabitlenen this, noktayla çağırınca da değişmez.",
          i: "Çizelgede bind, noktadan önce gelir.",
          t: [[`${b}`, "bind edilmiş fonksiyonda noktanın soluna bakılmaz."]],
        };
      },
      (r) => {
        const v = pick(r, ["dış", "kutu", "oda"]);
        return {
          k: `
        const o = {
            ad: '${v}',
            f() {
                return ['a'].map(() => this.ad)[0];
            },
        };
        console.log(o.f());
        `,
          c: v,
          n: "Ok fonksiyonu this'i f metodundan alır.",
          i: "Ok fonksiyonu nerede yazılmış?",
          t: [
            [
              "undefined",
              "function yazılsaydı böyle olurdu; ok fonksiyonu this'i dışarıdan alır.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      (r) => {
        const v = int(r, 2, 9);
        return {
          s: "Metodu nesnesine bağla.",
          k: `
        const s = { n: ${v}, oku() { return this.n; } };
        const f = s.oku.___(s);
        console.log(f());
        `,
          a: [["bind"]],
          c: `${v}`,
          n: "bind, this değeri s olan yeni fonksiyon verir.",
          i: "Bağlamak.",
          t: [
            [
              0,
              ["call"],
              "call hemen çağırır; f bir sayı olur ve f() hata verir.",
            ],
          ],
        };
      },
      (r) => {
        const v = pick(r, ["Ada", "Can", "Ece"]);
        return {
          s: "Fonksiyonu bu nesneyle bir kez çağır.",
          k: `
          function ad() { return this.ad; }
          console.log(ad.___({ ad: '${v}' }));
          `,
          a: [["call", "apply"]],
          c: v,
          n: "call ilk değeri this yapar ve fonksiyonu çağırır.",
          i: "Çağırmak.",
          t: [[0, ["bind"], "bind fonksiyon döndürür; ad yazılmaz."]],
        };
      },
      {
        s: "Metodun içinde nesnenin alanını artır.",
        k: `
        const s = { n: 1, artir() { ___.n++; } };
        s.artir();
        console.log(s.n);
        `,
        a: [["this", "s"]],
        c: "2",
        n: "Çağrı s üzerinden yapıldığı için this, s'dir.",
        i: "Çağrıda noktanın solundaki nesneyi gösteren sözcük.",
      },
    ],
    kaynaklar: [
      js("Operators/this", "this"),
      js("Global_Objects/Function/bind", "Function.prototype.bind()"),
      js("Global_Objects/Function/call", "Function.prototype.call()"),
    ],
  }),
  ders("j06-ozyineleme", {
    neden:
      "Klasör içinde klasör, yorumun yanıtına yanıt: derinliği önceden bilinmeyen yapıları kendini çağıran bir fonksiyon birkaç satırda gezer.",
    nerede: "Klasör ağacı, menü, yorum zinciri, sayfa öğeleri, JSON.",
    hedefler: [
      "Durma koşulu ve küçülen adımı olan bir özyineleme yazar.",
      "Çağrı yığınının nasıl büyüyüp boşaldığını anlatır.",
    ],
    on: ["j04-fonksiyonlar", "j06-nesneler"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "Kendini çağıran fonksiyon",
        "Özyinelemenin (recursion) iki parçası vardır: işin bittiği durum ve sorunu küçülten çağrı. Aşağıda her çağrı n'i bir azaltır, 0'da durur.",
        `
        function geriSay(n) {
            if (n === 0) {
                console.log('bitti');
                return;
            }
            console.log(n);
            geriSay(n - 1);
        }
        geriSay(3);
        `,
        `
        3
        2
        1
        bitti
        `,
      ),
      bolum(
        "Çağrılar üst üste birikir",
        "Her çağrının kendi n değişkeni vardır. İçteki çağrı bitmeden dıştaki bitmez; bekleyen çağrılar çağrı yığınında (call stack) üst üste durur ve sondan başa doğru tamamlanır.",
        `
        function topla(n) {
            if (n === 0) return 0;
            const kalan = topla(n - 1);
            console.log(n, '+', kalan);
            return n + kalan;
        }
        console.log(topla(3));
        `,
        `
        1 + 0
        2 + 1
        3 + 3
        6
        `,
      ),
      bolum(
        "Durma koşulu yoksa",
        "Yığının bir sınırı vardır. Hiç durmayan özyineleme bu sınırı aşar ve hatayla durur. Hata türü ve iletisi motora göre değişir.",
        `
        function sonsuz(n) {
            return sonsuz(n + 1);
        }
        try {
            sonsuz(0);
        } catch (e) {
            console.log('yığın doldu');
        }
        `,
        "yığın doldu",
      ),
    ],
    ayrinti: [
      bolum(
        "Ağaç gezmek",
        "Klasörün içindekiler yine klasör olabilir. Fonksiyon kendi işini yapar, alt klasörleri kendine devreder. Boş dizide döngü hiç dönmez; durma koşulu budur.",
        `
        const kok = {
            ad: 'proje',
            alt: [
                { ad: 'src', alt: [{ ad: 'ana.js', alt: [] }] },
                { ad: 'README.md', alt: [] },
            ],
        };
        function yaz(oge, derinlik = 0) {
            console.log('  '.repeat(derinlik) + oge.ad);
            for (const a of oge.alt) yaz(a, derinlik + 1);
        }
        yaz(kok);
        `,
        `
        proje
          src
            ana.js
          README.md
        `,
      ),
      bolum(
        "Sonucu birleştirmek",
        "Dallardan gelen sonuçlar toplanır. “Bu öğe ve altındakiler kaç tane?” sorusunun yanıtı 1 artı alt dalların toplamıdır.",
        `
        const say = (o) => 1 + o.alt.reduce((t, a) => t + say(a), 0);
        const yaprak = { alt: [] };
        console.log(say(yaprak));
        console.log(say({ alt: [yaprak, { alt: [yaprak] }] }));
        `,
        `
        1
        4
        `,
      ),
      bolum(
        "Döngü mü, özyineleme mi?",
        "Düz bir listeyi gezmek için döngü daha açık ve hızlıdır. Dallanan yapılarda özyineleme daha kısa olur. Çok derin veride (on binlerce kat) yığın dolabilir; o zaman bekleyenleri bir dizide tutan döngü yazılır.",
        `
        function derinSay(kok) {
            const bekleyen = [kok];
            let n = 0;
            while (bekleyen.length) {
                const o = bekleyen.pop();
                n++;
                bekleyen.push(...o.alt);
            }
            return n;
        }
        console.log(derinSay({ alt: [{ alt: [] }, { alt: [] }] }));
        `,
        "3",
      ),
      bolum(
        "C++ ile farkı",
        "Düşünce aynıdır. C++'ta yığın taşması tanımsız davranıştır ve program çöker; JavaScript yakalanabilir bir hata fırlatır.",
      ),
    ],
    terimler: [
      ["özyineleme", "recursion", "Fonksiyonun kendini çağırması."],
      [
        "durma koşulu",
        "base case",
        "Özyinelemenin yeni çağrı yapmadan döndüğü durum.",
      ],
      [
        "yığın taşması",
        "stack overflow",
        "Bitmemiş çağrıların yığın sınırını aşması.",
      ],
    ],
    hatalar: [
      [
        "Durma koşulunu çağrıdan sonra yazmak",
        "Koşula hiç sıra gelmez.",
        "Önce durma koşulunu denetle.",
      ],
      [
        "return topla(n - 1) yerine yalnız topla(n - 1) yazmak",
        "İçteki sonuç dışarı çıkmaz; undefined döner.",
        "Sonucu kullan ve döndür.",
      ],
      [
        "Sorunu küçültmeden çağırmak: f(n)",
        "Her çağrı aynıdır; yığın dolar.",
        "Çağrıda durma koşuluna yaklaş: f(n - 1).",
      ],
    ],
    gercek: [
      "Dosya gezgini, menü ve yorum zinciri ekrana özyinelemeyle çizilir.",
      "structuredClone ve JSON.stringify iç içe nesneleri aynı düşünceyle gezer.",
    ],
    kavram: [
      {
        s: "Özyinelemenin durması için ne gerekir?",
        d: "Durma koşulu ve ona yaklaşan bir çağrı",
        y: {
          "Yalnız bir if satırı":
            "Çağrı koşula yaklaşmıyorsa if hiç doğru olmaz.",
          "Bir döngü": "Özyineleme döngü olmadan da tekrarlar.",
        },
        n: "Her çağrı sorunu küçültmeli ve sonunda durma koşuluna varmalıdır.",
        i: "İki şey birlikte gerekir.",
      },
      {
        s: "topla(3), topla(2)'yi beklerken nerededir?",
        d: "Çağrı yığınında, bitmemiş olarak",
        y: {
          Silinmiştir: "n değeri dönüşte kullanılacak; silinemez.",
          "Görev kuyruğunda": "Kuyrukta zamanlayıcı ve olaylar bekler.",
        },
        n: "Bitmeyen çağrı, değişkenleriyle birlikte yığında durur.",
        i: "En son giren en önce çıkar.",
      },
      {
        s: "Hangi iş özyinelemeye en uygundur?",
        d: "İç içe klasörleri gezmek",
        y: {
          "On sayıyı toplamak": "Düz liste için döngü yeterlidir.",
          "Bir metni büyük harfe çevirmek": "Tek bir metot çağrısıdır.",
        },
        n: "Dallanan ve derinliği bilinmeyen yapılarda kısalık sağlar.",
        i: "Hangisinin içinden kendisi gibi bir şey çıkar?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 3, 5);
        let c = 1;
        for (let i = 2; i <= n; i++) c *= i;
        return {
          k: `
          const f = (n) => (n <= 1 ? 1 : n * f(n - 1));
          console.log(f(${n}));
          `,
          c: `${c}`,
          n: `Çarpma dönüşte yapılır: ${Array.from({ length: n }, (_, i) => n - i).join(" * ")}.`,
          i: "En içteki çağrı 1 döndürür.",
          t: [[`${(n * (n + 1)) / 2}`, "Toplama değil çarpma yapılıyor."]],
        };
      },
      (r) => {
        const n = int(r, 2, 3);
        const l = Array.from({ length: n }, (_, i) => i + 1);
        return {
          k: `
          function g(n) {
              if (n === 0) return;
              g(n - 1);
              console.log(n);
          }
          g(${n});
          `,
          c: l.join("\n"),
          n: "Yazdırma çağrıdan sonra; önce en içteki çağrı yazar.",
          i: "İlk yazan hangi çağrı?",
          t: [
            [
              [...l].reverse().join("\n"),
              "Yazdırma çağrıdan önce olsaydı böyle olurdu.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 3, 9);
        return {
          k: `
        const derin = (a) =>
            Array.isArray(a) ? 1 + Math.max(0, ...a.map(derin)) : 0;
        console.log(derin([1, [2, [${n}]]]));
        `,
          c: "3",
          n: "Her dizi bir kat ekler; en derindeki sayı, üç dizinin içindedir.",
          i: "Köşeli ayraçları say.",
        };
      },
    ],
    bosluk: [
      {
        s: "Durma koşulunu tamamla.",
        k: `
        function say(n) {
            if (n === ___) return 'bitti';
            return say(n - 1);
        }
        console.log(say(4));
        `,
        a: [["0", "1", "2", "3", "4"]],
        c: "bitti",
        n: "n azalarak bu değere varır ve durur. Alışılmış seçim 0'dır.",
        i: "n her çağrıda bir azalıyor; hangi değere mutlaka uğrar?",
        t: [[0, ["-1.5"], "n bu değere hiç uğramaz."]],
      },
      (r) => {
        const [a, b] = [pick(r, ["a", "src"]), pick(r, ["b", "test", "docs"])];
        return {
          s: "Alt öğeler için aynı fonksiyonu çağır.",
          k: `
        function adlar(o) {
            return [o.ad, ...o.alt.flatMap(___)];
        }
        console.log(adlar({ ad: '${a}', alt: [{ ad: '${b}', alt: [] }] }));
        `,
          a: [["adlar", "(x) => adlar(x)", "x => adlar(x)"]],
          c: `[ '${a}', '${b}' ]`,
          n: "Her alt öğe kendi adlarını dizi olarak verir.",
          i: "Fonksiyonun kendi adı.",
          t: [
            [
              0,
              ["adlar()"],
              "Ayraçlı yazım fonksiyonu hemen ve değersiz çağırır.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 3, 7);
        return {
          s: "Sorunu küçülten çağrıyı yaz.",
          k: `
        const us = (a, n) => (n === 0 ? 1 : a * us(a, ___));
        console.log(us(2, ${n}));
        `,
          a: [["n - 1", "n-1"]],
          c: `${2 ** n}`,
          n: "Üs her çağrıda bir azalır.",
          i: "0'a doğru bir adım.",
          t: [[0, ["n"], "n değişmezse durma koşuluna varılmaz."]],
        };
      },
    ],
    kaynaklar: [
      {
        title: "MDN: Recursion",
        where: "Recursion",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Recursion",
      },
      {
        title: "MDN: Call stack",
        where: "Call_stack",
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Call_stack",
      },
      rehber("Functions", "Functions"),
    ],
  }),
];
