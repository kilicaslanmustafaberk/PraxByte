/** J02 ek dersi: koşulda doğru ve yanlış sayılan değerler. */
import { bolum, ders, int, js, pick } from "./ortak.ts";

export const EK = [
  ders("j02-dogru-ve-yanlis-sayilanlar", {
    neden:
      "if (ad) yazınca ad bir metindir, true ya da false değildir. JavaScript koşuldaki her değeri kendisi doğru ya da yanlış sayar; kuralı bilmezsen 0 puan “puan yok” sanılır.",
    nerede:
      "Boş alan denetimi, listede öğe var mı sorusu, isteğe bağlı ayarlar.",
    hedefler: [
      "Yanlış sayılan sekiz değeri tanır.",
      "0 ve boş metni “değer yok” durumundan ayırır.",
    ],
    on: ["j02-mantiksal"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "Koşul her değeri kabul eder",
        "Koşula mantıksal olmayan bir değer koyarsan motor onu önce true ya da false'a çevirir. Boolean(değer) aynı çevirmeyi elle yapar.",
        `
        const ad = 'Ada';
        if (ad) console.log('ad yazılmış');
        console.log(Boolean(ad), Boolean(''));
        `,
        `
        ad yazılmış
        true false
        `,
      ),
      bolum(
        "Yanlış sayılanlar kısa bir listedir",
        "false, 0, -0, 0n, boş metin, null, undefined ve NaN yanlış sayılır (falsy). Bunların dışındaki her şey doğru sayılır (truthy).",
        `
        const degerler = [0, '', null, undefined, NaN, 'a', 5];
        console.log(degerler.filter(Boolean));
        `,
        "[ 'a', 5 ]",
      ),
      bolum(
        "Şaşırtan doğrular",
        "Boş dizi ve boş nesne doğru sayılır, çünkü ortada bir nesne vardır. '0' ve 'false' da doludur: içinde karakter olan her metin doğru sayılır.",
        `
        console.log(Boolean([]), Boolean({}));
        console.log(Boolean('0'), Boolean('false'));
        const sepet = [];
        console.log(sepet.length > 0 ? 'dolu' : 'boş');
        `,
        `
        true true
        true true
        boş
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "0 geçerli bir değerse",
        "if (puan) sorusu 0 alan öğrenciyi de eler. Asıl sorun “değer var mı?” ise null ve undefined ile karşılaştır.",
        `
        function yaz(puan) {
            if (puan === undefined) return 'girilmemiş';
            return 'puan ' + puan;
        }
        console.log(yaz(0));
        console.log(yaz());
        `,
        `
        puan 0
        girilmemiş
        `,
      ),
      bolum(
        "|| ve ?? farkı",
        "|| soldaki değer yanlış sayılıyorsa sağdakini verir. ?? yalnız null ve undefined için sağa geçer. 0, boş metin ve false geçerli birer ayarsa ?? kullan.",
        `
        const ayar = { ses: 0, ad: '' };
        console.log(ayar.ses || 50, ayar.ses ?? 50);
        console.log(ayar.hiz ?? 1);
        `,
        `
        50 0
        1
        `,
        {
          table: {
            head: ["Soldaki değer", "sol || 50", "sol ?? 50"],
            rows: [
              ["0", "50", "0"],
              ["''", "50", "''"],
              ["false", "50", "false"],
              ["null", "50", "50"],
              ["undefined", "50", "50"],
            ],
          },
        },
      ),
      bolum(
        "&& ve || değer döndürür",
        "Bu işleçler true ya da false değil, durdukları yerdeki değeri verir. && ilk yanlış sayılanda, || ilk doğru sayılanda durur.",
        `
        console.log('a' && 'b');
        console.log(0 && 'b');
        console.log(null || 'varsayılan');
        `,
        `
        b
        0
        varsayılan
        `,
      ),
      bolum(
        "Çift ünlem",
        "!!değer, değeri true ya da false'a çevirmenin kısa yoludur. İlk ünlem çevirip tersini alır, ikincisi yeniden ters çevirir. Boolean(değer) aynı işi daha açık anlatır.",
        `
        const liste = ['elma'];
        console.log(!!liste.length, !!'');
        `,
        "true false",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta da 0 ve nullptr koşulda yanlıştır. Ama std::string koşula yazılamaz; empty() ile sorulur. JavaScript'te boş metin doğrudan yanlış sayılır.",
      ),
    ],
    terimler: [
      [
        "doğru sayılan",
        "truthy",
        "Koşulda true gibi davranan, ama true olması gerekmeyen değer.",
      ],
      [
        "yanlış sayılan",
        "falsy",
        "Koşulda false gibi davranan değer: false, 0, -0, 0n, '', null, undefined, NaN.",
      ],
    ],
    hatalar: [
      [
        "if (dizi) ile dizinin dolu olduğunu sınamak",
        "Boş dizi de doğru sayılır.",
        "dizi.length > 0 yaz.",
      ],
      [
        "0 geçerliyken sayi || 10 yazmak",
        "0 yanlış sayılır ve 10 ile değişir.",
        "sayi ?? 10 yaz.",
      ],
      [
        "'false' metnini yanlış sanmak",
        "İçi dolu metin doğru sayılır.",
        "metin === 'true' diye karşılaştır.",
      ],
    ],
    gercek: [
      "Ses düzeyi 0'a çekilince uygulamanın %50'ye dönmesi, çoğu zaman ?? yerine || yazılmasındandır.",
      "Form alanı boş mu sorusu: if (!ad.trim()).",
    ],
    kavram: [
      {
        s: "Hangisi koşulda yanlış sayılır?",
        d: "''",
        y: {
          "'0'": "İçinde bir karakter var; doludur.",
          "[]": "Boş dizi de bir nesnedir ve doğru sayılır.",
          "{}": "Boş nesne doğru sayılır.",
        },
        n: "Yanlış sayılan tek metin, boş metindir.",
        i: "Metnin uzunluğuna bak.",
      },
      {
        s: "Ses düzeyi 0 olabiliyor. Ayar yoksa 50 kullanılacak. Hangisi doğru?",
        d: "ses ?? 50",
        y: {
          "ses || 50": "0 yanlış sayılır ve 50'ye döner.",
          "ses && 50": "Ses doluyken 50 verir, boşken boş kalır.",
        },
        n: "?? yalnız null ve undefined için sağdakine geçer.",
        i: "0 kaybolmamalı.",
      },
      {
        s: "if (liste) koşulu boş dizi için ne yapar?",
        d: "Gövdeyi çalıştırır",
        y: {
          "Gövdeyi atlar": "Boş dizi yanlış sayılmaz.",
          "Hata verir": "Her değer koşula yazılabilir.",
        },
        n: "Dizinin kendisi değil, uzunluğu sorulmalıdır: liste.length > 0.",
        i: "Dizi bir nesnedir.",
      },
    ],
    cikti: [
      (r) => {
        const v = int(r, 10, 90);
        return {
          k: `
          const adet = 0;
          console.log(adet || ${v});
          console.log(adet ?? ${v});
          `,
          c: `
          ${v}
          0
          `,
          n: "|| 0'ı yanlış sayar; ?? ise 0'ı geçerli değer olarak bırakır.",
          i: "0, null ya da undefined değildir.",
          t: [
            [`${v}\n${v}`, "?? yalnız null ve undefined için sağa geçer."],
            ["0\n0", "|| yanlış sayılan 0'ı atlar."],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          const l = [${a}, 0, '', 'ev', null, ${b}];
          console.log(l.filter(Boolean).length);
          `,
          c: "3",
          n: `${a}, 'ev' ve ${b} doğru sayılır; 0, '' ve null elenir.`,
          i: "Yanlış sayılan öğeleri çiz.",
          t: [["4", "0 da yanlış sayılır."]],
        };
      },
      (r) => {
        const v = pick(r, ["dolu", "var", "ürün var"]);
        return {
          k: `
        console.log(Boolean([]));
        console.log([].length ? '${v}' : 'boş');
        `,
          c: `
        true
        boş
        `,
          n: "Dizinin kendisi doğru sayılır, uzunluğu olan 0 ise yanlış.",
          i: "İki satırda sorulan değer aynı değil.",
          t: [["false\nboş", "Boş dizi nesnedir; doğru sayılır."]],
        };
      },
    ],
    bosluk: [
      (r) => {
        const v = pick(r, [5, 10, 20]);
        return {
          s: `Ayar yoksa ${v} kullanılsın; 0 geçerli bir ayardır.`,
          k: `
          const satir = 0;
          console.log(satir ___ ${v});
          `,
          a: [["??"]],
          c: "0",
          n: "?? 0 değerini korur.",
          i: "Yalnız null ve undefined'a bakan işleç.",
          t: [[0, ["||"], `|| 0'ı atlar ve ${v} verir.`]],
        };
      },
      {
        s: "Dizinin dolu olup olmadığını yazdır.",
        k: `
        const l = [];
        if (l.___) console.log('dolu');
        else console.log('boş');
        `,
        a: [["length", "length > 0", "length !== 0"]],
        c: "boş",
        n: "Uzunluk 0 ise yanlış sayılır.",
        i: "Dizinin kaç öğesi olduğunu veren özellik.",
      },
      (r) => {
        const [a, b] = [pick(r, ["a", "k", "su"]), pick(r, ["b", "ev", "ay"])];
        return {
          s: "Boş metinleri at.",
          k: `console.log(['${a}', '', '${b}', ''].filter(___));`,
          a: [["Boolean", "(x) => x", "x => x", "(x) => x !== ''"]],
          c: `[ '${a}', '${b}' ]`,
          n: "filter, Boolean'ın doğru verdiği öğeleri bırakır.",
          i: "Değeri true ya da false'a çeviren hazır fonksiyon.",
        };
      },
    ],
    kaynaklar: [
      {
        ...js("Glossary/Falsy", "Falsy"),
        url: "https://developer.mozilla.org/en-US/docs/Glossary/Falsy",
      },
      js("Operators/Nullish_coalescing", "Nullish coalescing operator (??)"),
      js("Operators/Logical_OR", "Logical OR (||)"),
    ],
  }),
];
