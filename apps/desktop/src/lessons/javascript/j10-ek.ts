/** J10 ek dersi: yineleyiciler ve üreteçler. */
import { bolum, ders, int, js, pick, rehber } from "./ortak.ts";

export const EK = [
  ders("j10-uretecler", {
    neden:
      "for...of dizide, metinde, Map'te aynı biçimde çalışır. Bunun arkasında küçük bir anlaşma vardır; onu öğrenince kendi nesneni de gezilebilir yaparsın.",
    nerede: "Büyük listeyi parça parça işlemek, kimlik üretmek, sayfalı veri.",
    hedefler: [
      "next, value ve done üçlüsünü okur.",
      "function* ve yield ile bir üreteç yazar.",
      "Değerlerin istendikçe üretildiğini gösterir.",
    ],
    on: ["j04-closure", "j06-map-ve-set"],
    sure: 40,
    zorluk: 4,
    giris: [
      bolum(
        "Üreteç duraklayabilen fonksiyondur",
        "function* ile yazılan fonksiyon çağrılınca gövdesi hemen çalışmaz; bir üreteç nesnesi döner. for...of her değer istediğinde gövde bir sonraki yield'e kadar ilerler ve orada durur.",
        `
        function* say(son) {
            for (let i = 1; i <= son; i++) yield i;
        }
        for (const n of say(3)) console.log(n);
        console.log([...say(4)]);
        `,
        `
        1
        2
        3
        [ 1, 2, 3, 4 ]
        `,
      ),
      bolum(
        "Elle ilerletmek",
        "next() bir adım ilerletir ve iki alanlı bir nesne verir: value üretilen değer, done ise bitti mi sorusunun yanıtıdır.",
        `
        function* iki() {
            yield 'a';
            yield 'b';
        }
        const u = iki();
        console.log(u.next());
        console.log(u.next());
        console.log(u.next());
        `,
        `
        { value: 'a', done: false }
        { value: 'b', done: false }
        { value: undefined, done: true }
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "İstendikçe üretmek",
        "Üreteç yalnız istenen kadar çalışır. Bu yüzden sonu olmayan bir dizi bile yazılabilir; gezen taraf break ile durur.",
        `
        function* tekler() {
            let n = 1;
            while (true) {
                yield n;
                n += 2;
            }
        }
        for (const t of tekler()) {
            if (t > 7) break;
            console.log(t);
        }
        `,
        `
        1
        3
        5
        7
        `,
      ),
      bolum(
        "Kendi nesneni gezilebilir yapmak",
        "Symbol.iterator adlı metodu olan her nesne for...of ve yayma ile gezilir. Metodu üreteç olarak yazmak en kısa yoldur.",
        `
        const aralik = {
            bas: 2,
            son: 5,
            *[Symbol.iterator]() {
                for (let i = this.bas; i <= this.son; i++) yield i;
            },
        };
        console.log([...aralik]);
        console.log(Math.max(...aralik));
        `,
        `
        [ 2, 3, 4, 5 ]
        5
        `,
      ),
      bolum(
        "Parça parça işlemek",
        "Bin kayıtlık listeyi yüzer yüzer göndermek istiyorsan üreteç parçaları sırayla verir; bütün parçalar aynı anda bellekte durmaz.",
        `
        function* parcala(l, n) {
            for (let i = 0; i < l.length; i += n) yield l.slice(i, i + n);
        }
        console.log([...parcala(['a', 'b', 'c', 'd', 'e'], 2)]);
        `,
        "[ [ 'a', 'b' ], [ 'c', 'd' ], [ 'e' ] ]",
      ),
      bolum(
        "Üreteç bir kez gezilir",
        "Biten üreteç başa dönmez. Yeniden gezmek için fonksiyonu yeniden çağır.",
        `
        function* g() { yield 1; yield 2; }
        const u = g();
        console.log([...u], [...u]);
        `,
        "[ 1, 2 ] []",
      ),
      bolum(
        "yield* ile devretmek",
        "yield* başka bir gezilebilir değerin öğelerini tek tek üretir.",
        `
        function* hepsi(...l) {
            for (const x of l) yield* x;
        }
        console.log([...hepsi([1, 2], 'ab')]);
        `,
        "[ 1, 2, 'a', 'b' ]",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta gezilebilir olmak begin ve end yineleyicileri demektir. C++23'teki std::generator ve co_yield, JavaScript'teki function* ve yield ile aynı düşüncedir.",
      ),
    ],
    terimler: [
      ["yineleyici", "iterator", "next metoduyla sıradaki değeri veren nesne."],
      [
        "üreteç",
        "generator",
        "yield satırlarında duraklayan ve istendikçe değer üreten fonksiyonun sonucu.",
      ],
      [
        "gezilebilir",
        "iterable",
        "Symbol.iterator metodu olan, for...of ile gezilen değer.",
      ],
    ],
    hatalar: [
      [
        "Yıldızı unutmak: function say()",
        "yield yalnız üreteçte kullanılabilir; yazım hatası çıkar.",
        "function* say() yaz.",
      ],
      [
        "Sonsuz üreteci yaymak: [...tekler()]",
        "Bitmeyen dizi kurulmaya çalışılır, program durdurulur.",
        "for...of ile gez ve break ile dur.",
      ],
      [
        "Biten üreteci yeniden gezmek",
        "Boş gelir.",
        "Fonksiyonu yeniden çağır.",
      ],
    ],
    gercek: [
      "Sayfalı bir sunucudan bütün kayıtları çeken kod, sayfaları üreteçle tek listeymiş gibi verir.",
      "Kütüphanelerin büyük dosyaları satır satır okuyan araçları aynı anlaşmayı kullanır.",
    ],
    kavram: [
      {
        s: "const u = say(3); satırında üretecin gövdesi ne kadar çalışır?",
        d: "Hiç; ilk next'i bekler",
        y: {
          "Sonuna kadar": "Olağan fonksiyon böyle çalışır.",
          "İlk yield'e kadar": "Bunun için bir değer istenmelidir.",
        },
        n: "Çağrı yalnız üreteç nesnesini kurar.",
        i: "Henüz değer isteyen var mı?",
      },
      {
        s: "next() sonucundaki done ne zaman true olur?",
        d: "Gövde bitince",
        y: {
          "Son yield'de": "Son yield'de değer gelir ve done false'tur.",
          "Her adımda": "Değer geldikçe false kalır.",
        },
        n: "Son değerden sonraki istekte value undefined, done true olur.",
        i: "Örnekteki üçüncü next'e bak.",
      },
      {
        s: "Bir nesnenin for...of ile gezilmesi için ne gerekir?",
        d: "Symbol.iterator metodu",
        y: {
          "length özelliği": "length sayı verir, sıradaki değeri vermez.",
          "Sayı adlı özellikler": "Tek başına yetmez.",
        },
        n: "for...of bu metodu çağırıp yineleyici alır.",
        i: "Anlaşmanın adı.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 5), int(r, 6, 9)];
        return {
          k: `
          function* g() {
              yield ${a};
              yield ${b};
          }
          const u = g();
          u.next();
          console.log(u.next().value, u.next().done);
          `,
          c: `${b} true`,
          n: "İlk değer atlandı; ikinci değer yazıldı, sonra üreteç bitti.",
          i: "Kaç kez next çağrıldı?",
          t: [
            [`${a} true`, "İlk next'in sonucu kullanılmadı."],
            [`${b} false`, "Üçüncü istekte değer kalmadı."],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          k: `
          function* kat() {
              let x = 1;
              while (true) { yield x; x *= ${n}; }
          }
          const l = [];
          for (const x of kat()) {
              if (l.length === 3) break;
              l.push(x);
          }
          console.log(l);
          `,
          c: `[ 1, ${n}, ${n * n} ]`,
          n: "Üç değer alınınca döngü durdu; üreteç daha fazla ilerlemedi.",
          i: "break ne zaman çalışıyor?",
        };
      },
      {
        k: `
        function* g() {
            console.log('başladı');
            yield 1;
        }
        const u = g();
        console.log('hazır');
        u.next();
        `,
        c: `
        hazır
        başladı
        `,
        n: "Gövde ilk next ile çalışmaya başlar.",
        i: "Üreteci çağırmak gövdeyi çalıştırır mı?",
        t: [["başladı\nhazır", "Olağan fonksiyonda böyle olurdu."]],
      },
    ],
    bosluk: [
      (r) => {
        const v = pick(r, ["K", "A", "no-"]);
        return {
          s: "Değeri üret ve duraklat.",
          k: `
        function* kimlik() {
            for (let n = 1; ; n++) ___ '${v}' + n;
        }
        const k = kimlik();
        k.next();
        console.log(k.next().value);
        `,
          a: [["yield"]],
          c: `${v}2`,
          n: "yield değeri verir ve gövdeyi orada bekletir.",
          i: "“Vermek, üretmek” anlamında sözcük.",
          t: [
            [
              0,
              ["return"],
              "return üreteci bitirir; ikinci next undefined verir.",
            ],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 4), int(r, 5, 9)];
        return {
          s: "Fonksiyonu üreteç yap.",
          k: `
        function___ iki() { yield ${a}; yield ${b}; }
        console.log([...iki()]);
        `,
          a: [["*"]],
          c: `[ ${a}, ${b} ]`,
          n: "Yıldız, fonksiyonun üreteç olduğunu söyler.",
          i: "Tek karakter.",
        };
      },
      (r) => {
        const v = pick(r, ["ev", "su", "ay"]);
        return {
          s: "Metnin harflerini tek tek üret.",
          k: `
          function* harfler(m) { ___ m; }
          console.log([...harfler('${v}')]);
          `,
          a: [["yield*", "yield *"]],
          c: `[ '${v[0]}', '${v[1]}' ]`,
          n: "yield* gezilebilir değerin öğelerini sırayla üretir.",
          i: "Devretmek: yield ve bir işaret.",
          t: [
            [
              0,
              ["yield"],
              `Yıldızsız yield metni bütün olarak verir: [ '${v}' ].`,
            ],
          ],
        };
      },
    ],
    kaynaklar: [
      rehber("Iterators_and_generators", "Iterators and generators"),
      js("Statements/function*", "function*"),
      js("Iteration_protocols", "Iteration protocols"),
    ],
  }),
];
