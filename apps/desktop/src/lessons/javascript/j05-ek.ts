/** J05 ek dersi: iç içe diziler. */
import { bolum, ders, int, js, pick } from "./ortak.ts";

export const EK = [
  ders("j05-ic-ice-diziler", {
    neden:
      "Oyun tahtası, koltuk planı ve hesap tablosu satır ve sütundan oluşur. JavaScript'te bunun yolu, öğeleri de dizi olan bir dizidir.",
    nerede: "Tahta oyunları, takvim, tablo, gruplanmış sonuçlar.",
    hedefler: [
      "Satır ve sütunla öğe okur, değiştirir.",
      "İç içe diziyi flat ve flatMap ile düzleştirir.",
      "Aynı satırın yinelenmesi tuzağını tanır.",
    ],
    on: ["j05-dizi-metotlari"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Önce satır, sonra sütun",
        "tahta[1] ikinci satırdır ve kendisi bir dizidir. tahta[1][2] o satırın üçüncü öğesidir.",
        `
        const tahta = [
            ['a', 'b', 'c'],
            ['d', 'e', 'f'],
        ];
        console.log(tahta[1]);
        console.log(tahta[1][2]);
        console.log(tahta.length, tahta[0].length);
        `,
        `
        [ 'd', 'e', 'f' ]
        f
        2 3
        `,
      ),
      bolum(
        "Hepsini gezmek",
        "Dıştaki döngü satırları, içteki döngü o satırın öğelerini gezer.",
        `
        const puan = [[5, 3], [4, 4]];
        for (const [i, satir] of puan.entries()) {
            let t = 0;
            for (const p of satir) t += p;
            console.log(i + 1 + '. satır:', t);
        }
        `,
        `
        1. satır: 8
        2. satır: 8
        `,
      ),
      bolum(
        "Boş tahta kurmak",
        "Array.from her satır için fonksiyonu yeniden çalıştırır, böylece satırlar birbirinden bağımsız olur.",
        `
        const t = Array.from({ length: 2 }, () => Array(3).fill(0));
        t[0][1] = 9;
        console.log(t);
        `,
        "[ [ 0, 9, 0 ], [ 0, 0, 0 ] ]",
      ),
    ],
    ayrinti: [
      bolum(
        "Aynı satırı yinelemek",
        "fill verilen tek diziyi her yere koyar. Satırlar aynı dizinin başvurusu olduğundan birini değiştirince hepsi değişir.",
        `
        const t = Array(2).fill([0, 0]);
        t[0][0] = 7;
        console.log(t);
        console.log(t[0] === t[1]);
        `,
        `
        [ [ 7, 0 ], [ 7, 0 ] ]
        true
        `,
      ),
      bolum(
        "Olmayan satır",
        "tahta[5] undefined verir; tahta[5][0] ise hata verir. Kenar denetiminde ?. kısa bir yoldur.",
        `
        const t = [[1, 2]];
        console.log(t[5]);
        console.log(t[5]?.[0]);
        `,
        `
        undefined
        undefined
        `,
      ),
      bolum(
        "Düzleştirmek",
        "flat bir kat açar; flat(Infinity) bütün katları açar. flatMap, map yapıp sonucu bir kat düzleştirir.",
        `
        console.log([1, [2, [3]]].flat());
        console.log([1, [2, [3]]].flat(Infinity));
        console.log(['a b', 'c'].flatMap((s) => s.split(' ')));
        `,
        `
        [ 1, 2, [ 3 ] ]
        [ 1, 2, 3 ]
        [ 'a', 'b', 'c' ]
        `,
      ),
      bolum(
        "Tahtanın kopyası",
        "[...tahta] yalnız dış diziyi kopyalar; satırlar ortak kalır. Satırları da kopyala ya da structuredClone kullan.",
        `
        const eski = [[1], [2]];
        const yeni = eski.map((s) => [...s]);
        yeni[0][0] = 9;
        console.log(eski[0][0], yeni[0][0]);
        `,
        "1 9",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta int t[2][3] tek parça bellektir ve boyutu sabittir. JavaScript'te her satır ayrı bir dizidir; satırların uzunlukları farklı olabilir.",
      ),
    ],
    terimler: [
      [
        "iç içe dizi",
        "nested array",
        "Öğeleri de dizi olan dizi; satır ve sütunları anlatır.",
      ],
      [
        "düzleştirmek",
        "flatten",
        "İç içe dizilerin öğelerini tek bir diziye almak.",
      ],
    ],
    hatalar: [
      [
        "Array(3).fill([]) ile tahta kurmak",
        "Üç satır da aynı dizidir.",
        "Array.from({ length: 3 }, () => []) yaz.",
      ],
      [
        "t[1, 2] yazmak",
        "Virgül son değeri verir; t[2] okunur.",
        "t[1][2] yaz.",
      ],
      [
        "Satır ile sütunu karıştırmak",
        "t[x][y] yazınca tahta yan döner.",
        "Önce satır: t[y][x].",
      ],
    ],
    gercek: [
      "Üç taş oyununda kazanan, satır, sütun ve çapraz gezilerek bulunur.",
      "Takvim ekranı, her satırı yedi günlük bir dizi olan tablodur.",
    ],
    kavram: [
      {
        s: "t = [[1, 2], [3, 4]] için 3 nasıl okunur?",
        d: "t[1][0]",
        y: {
          "t[0][1]": "Bu, ilk satırın ikinci öğesi olan 2'dir.",
          "t[1, 0]": "Virgül yüzünden t[0] okunur.",
        },
        n: "İkinci satır, ilk sütun.",
        i: "3 kaçıncı satırda?",
      },
      {
        s: "Array(3).fill([]) neden sorunludur?",
        d: "Üç yerde de aynı dizi vardır",
        y: {
          "Hata verir": "Çalışır; sorun değiştirince görünür.",
          "Satırlar undefined olur": "fill hepsini doldurur.",
        },
        n: "fill değeri kopyalamaz, aynı başvuruyu yazar.",
        i: "Kaç kez [] çalıştı?",
      },
      {
        s: "[[1], [2, 3]].flat() ne verir?",
        d: "[ 1, 2, 3 ]",
        y: {
          "[ [ 1 ], [ 2, 3 ] ]": "flat bir kat açar.",
          "6": "flat toplama yapmaz.",
        },
        n: "Bir kat düzleşir.",
        i: "İç ayraçları sil.",
      },
    ],
    cikti: [
      (r) => {
        const v = int(r, 5, 9);
        return {
          k: `
          const t = Array(2).fill([1, 2]);
          t[1][0] = ${v};
          console.log(t[0][0]);
          `,
          c: `${v}`,
          n: "İki satır aynı dizidir; değişiklik ikisinde de görünür.",
          i: "Kaç ayrı satır dizisi oluştu?",
          t: [["1", "Satırlar bağımsız olsaydı 1 kalırdı."]],
        };
      },
      (r) => {
        const [a, b, c, d] = [
          int(r, 1, 9),
          int(r, 1, 9),
          int(r, 1, 9),
          int(r, 1, 9),
        ];
        return {
          k: `
          const t = [[${a}, ${b}], [${c}, ${d}]];
          console.log(t.map((s) => s[0]));
          `,
          c: `[ ${a}, ${c} ]`,
          n: "Her satırdan ilk öğe alınır: ilk sütun.",
          i: "map kaç öğe görür?",
          t: [[`[ ${a}, ${b} ]`, "Bu ilk satır; sorulan ilk sütun."]],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
        console.log([[${n}, 2], [3]].flatMap((s) => s.length));
        console.log([[1, [2]], [3]].flat().length);
        `,
          c: `
        [ 2, 1 ]
        3
        `,
          n: "İlkinde her iç dizinin uzunluğu alınır: 2 ve 1. İkincisinde bir kat açılınca 1, [2] ve 3 kalır.",
          i: "flat yalnız bir kat açar.",
        };
      },
    ],
    bosluk: [
      {
        s: "Bağımsız satırları olan 2x2 tahta kur.",
        k: `
        const t = Array.from({ length: 2 }, ___);
        t[0][0] = 1;
        console.log(t[1][0]);
        `,
        a: [["() => [0, 0]", "() => Array(2).fill(0)", "()=>[0,0]"]],
        c: "0",
        n: "Fonksiyon her satır için yeniden çalışır.",
        i: "Yeni bir dizi döndüren fonksiyon.",
      },
      (r) => {
        const v = pick(r, [6, 7, 8]);
        return {
          s: `İkinci satırın üçüncü öğesini (${v}) yazdır.`,
          k: `
          const t = [[1, 2, 3], [4, 5, ${v}]];
          console.log(t___);
          `,
          a: [["[1][2]", "[1].at(2)", "[1].at(-1)", ".at(1).at(2)"]],
          c: `${v}`,
          n: "Sıra numaraları 0'dan başlar: satır 1, sütun 2.",
          i: "İki köşeli ayraç gerekir.",
          t: [[0, ["[2][3]"], "Numaralar 0'dan başlar."]],
        };
      },
      (r) => {
        const n = int(r, 5, 9);
        return {
          s: "Bütün katları aç.",
          k: `console.log([1, [2, [3, [${n}]]]].flat(___));`,
          a: [["Infinity", "3"]],
          c: `[ 1, 2, 3, ${n} ]`,
          n: "Infinity, kaç kat olursa olsun hepsini açar.",
          i: "Sınırsız kat.",
          t: [[0, ["1", "2"], "Bu kadar kat en içteki diziye ulaşmaz."]],
        };
      },
    ],
    kaynaklar: [
      js("Global_Objects/Array/flat", "Array.prototype.flat()"),
      js("Global_Objects/Array/flatMap", "Array.prototype.flatMap()"),
      js("Global_Objects/Array/from", "Array.from()"),
    ],
  }),
];
