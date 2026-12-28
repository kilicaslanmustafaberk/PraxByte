/** J02 İşleçler: aritmetik ve atama, eşitlik, mantıksal işleçler. */
import { EK } from "./j02-ek.ts";
import {
  bolum,
  ders,
  dersler,
  int,
  js,
  mdn,
  pick,
  rehber,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("j02-operatorler", {
    neden:
      "Sepet toplamı, kalan stok, yüzde hesabı: hepsi birkaç işleçle yazılır. İşlem önceliğini bilmek, doğru görünen ama yanlış sonuç veren satırları önler.",
    nerede:
      "Fiyat, süre, sayfa sayısı, tek-çift ayrımı gibi her hesapta kullanılır.",
    hedefler: [
      "Aritmetik işleçleri ve önceliklerini kullanır.",
      "Kalan işlecini (%) ve ++ işlecinin iki biçimini açıklar.",
    ],
    on: ["j01-tur-donusumleri"],
    sure: 30,
    zorluk: 1,
    giris: [
      bolum(
        "Dört işlem ve kalan",
        "+, -, *, / bildiğin gibi çalışır. % bölmeden kalanı verir: 17 kişi dörderli gruplara ayrılınca 1 kişi kalır. ** üs alır.",
        `
        console.log(17 / 4);
        console.log(Math.floor(17 / 4), 17 % 4);
        console.log(2 ** 10);
        `,
        `
        4.25
        4 1
        1024
        `,
      ),
      bolum(
        "Öncelik ve parantez",
        "Çarpma ve bölme toplamadan önce yapılır. Aynı düzeydeki işlemler soldan sağa gider. Emin olmadığın yerde parantez kullan; okuyan da kolay anlar.",
        `
        const fiyat = 100;
        const kargo = 30;
        console.log(fiyat + kargo * 2);
        console.log((fiyat + kargo) * 2);
        `,
        `
        160
        260
        `,
      ),
      bolum(
        "Kalan işlecinin kullanımları",
        "Bir sayı 2'ye bölününce kalan 0 ise çifttir. Kalan, bir sayacı belli aralıkta döndürmek için de kullanılır: 12 saatlik kadranda 10'dan 5 saat sonrası 3'tür.",
        `
        console.log(8 % 2 === 0);
        console.log((10 + 5) % 12);
        `,
        `
        true
        3
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Kısa atamalar",
        "+=, -=, *=, /= ve %= işlemi yapıp sonucu aynı ada yazar.",
        `
        let stok = 20;
        stok -= 3;
        stok *= 2;
        console.log(stok);
        `,
        "34",
      ),
      bolum(
        "++ önce mi, sonra mı?",
        "sayi++ ile ++sayi ikisi de bir artırır. Fark, ifadenin verdiği değerdedir: sayi++ eski değeri, ++sayi yeni değeri verir. Tek başına bir satırdaysa fark kalmaz; karıştırmamak için artırmayı ayrı satıra yaz.",
        `
        let a = 5;
        console.log(a++);
        console.log(a);
        console.log(++a);
        `,
        `
        5
        6
        7
        `,
      ),
      bolum(
        "Yuvarlama",
        "Math.round en yakına, Math.floor aşağıya, Math.ceil yukarıya yuvarlar. 23 ürün sayfada 10'ar gösterilecekse sayfa sayısı yukarı yuvarlanır.",
        `
        console.log(Math.round(4.5), Math.floor(4.9), Math.ceil(4.1));
        console.log(Math.ceil(23 / 10), 'sayfa');
        `,
        `
        5 4 5
        3 sayfa
        `,
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta 17 / 4 iki tam sayı arasında 4 verir ve % yalnız tam sayılarla çalışır. JavaScript'te 17 / 4 sonucu 4.25'tir, % ondalık sayılarla da çalışır. İkisinde de kalanın işareti soldaki sayınınkidir.",
        "console.log(-7 % 3, 5.5 % 2);",
        "-1 1.5",
      ),
      bolum(
        "Rastgele sayı",
        [
          "Math.random() 0 ile 1 arasında bir sayı verir; 0 çıkabilir, 1 çıkmaz. 6 ile çarpıp aşağı yuvarlayınca 0-5, 1 ekleyince 1-6 aralığı elde edilir. Math.round kullanırsan uçtaki sayılar ötekilerin yarısı kadar çıkar.",
          "Sonuç her çalıştırmada değişir; bu yüzden örnek, sayıyı değil aralıkta olup olmadığını yazar. Math.random parola ya da güvenlik kodu üretmek için uygun değildir.",
        ],
        `
        const zar = Math.floor(Math.random() * 6) + 1;
        console.log(zar >= 1 && zar <= 6);
        console.log(Number.isInteger(zar));
        `,
        `
        true
        true
        `,
      ),
    ],
    terimler: [
      [
        "işleç",
        "operator",
        "Değerler üzerinde işlem yapan işaret: +, *, % gibi.",
      ],
      [
        "kalan işleci",
        "remainder operator",
        "Bölmeden kalanı veren % işareti.",
      ],
      [
        "işlem önceliği",
        "operator precedence",
        "Parantez yoksa hangi işlemin önce yapılacağı.",
      ],
    ],
    hatalar: [
      [
        "Ortalamayı a + b / 2 yazmak",
        "Önce b / 2 yapılır; yalnız ikinci sayı bölünür.",
        "(a + b) / 2 yaz.",
      ],
      [
        "Sayfa sayısını Math.round ile bulmak",
        "23 / 10 = 2.3 yuvarlanınca 2 olur; son 3 ürün görünmez.",
        "Math.ceil kullan.",
      ],
      [
        "^ ile üs almak",
        "^ bit düzeyinde bir işlemdir; 2 ^ 3 sonucu 1'dir.",
        "2 ** 3 yaz.",
      ],
    ],
    gercek: [
      "Video oynatıcı 367 saniyeyi 6 dakika 7 saniye olarak gösterir: Math.floor(367 / 60) ve 367 % 60.",
      "Tablo satırlarını sırayla farklı renge boyamak için satır numarasının 2'ye bölümünden kalana bakılır.",
    ],
    kavram: [
      {
        s: "Üç notun ortalaması için hangisi doğrudur?",
        d: "(a + b + c) / 3",
        y: {
          "a + b + c / 3": "Yalnız c üçe bölünür.",
          "(a + b + c) % 3": "% ortalamayı değil kalanı verir.",
        },
        n: "Bölme toplamadan önce yapılır; toplamı parantez öne alır.",
        i: "Hangi işlem önce yapılmalı?",
      },
      {
        s: "367 saniyenin dakikaya sığmayan saniye kısmını hangi ifade verir?",
        d: "367 % 60",
        y: {
          "367 / 60": "Bu 6.11… verir; kalanı değil bölümü.",
          "Math.floor(367 / 60)": "Bu dakika sayısıdır.",
        },
        n: "% bölmeden kalanı verir: 367 = 6 × 60 + 7.",
        i: "Kalanı veren işleç hangisi?",
      },
      {
        s: "48 ürün sayfada 10'ar gösterilecek. Sayfa sayısını hangisi verir?",
        d: "Math.ceil(48 / 10)",
        y: {
          "Math.floor(48 / 10)": "4 sayfa olur; son 8 ürün açıkta kalır.",
          "48 % 10": "Bu son sayfadaki ürün sayısıdır.",
        },
        n: "Artan ürünler için bir sayfa daha gerekir; bu yüzden yukarı yuvarlanır.",
        i: "Son sayfanın dolu olması şart değil.",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 2, 9);
        const b = int(r, 2, 9);
        const c = int(r, 2, 5);
        return {
          k: `
          console.log(${a} + ${b} * ${c});
          console.log((${a} + ${b}) * ${c});
          `,
          c: `
          ${a + b * c}
          ${(a + b) * c}
          `,
          n: "Parantez yoksa çarpma önce yapılır.",
          i: "İlk satırda parantez yok.",
          t: [
            [
              `${(a + b) * c}\n${(a + b) * c}`,
              "İlk satırda önce çarpma yapılır.",
            ],
          ],
        };
      },
      (r) => {
        const s = int(r, 2, 9) * 60 + int(r, 1, 59);
        return {
          k: `
          const saniye = ${s};
          console.log(Math.floor(saniye / 60), saniye % 60);
          `,
          c: `${Math.floor(s / 60)} ${s % 60}`,
          n: `${s} = ${Math.floor(s / 60)} × 60 + ${s % 60}.`,
          i: "İlki tam dakika, ikincisi kalan saniye.",
        };
      },
      (r) => {
        const a = int(r, 3, 12);
        return {
          k: `
          let sayi = ${a};
          const x = sayi++;
          console.log(x, sayi);
          `,
          c: `${a} ${a + 1}`,
          n: "sayi++ önce eski değeri verir, sonra artırır.",
          i: "++ adın arkasında yazılmış.",
          t: [
            [
              `${a + 1} ${a + 1}`,
              "Yeni değeri vermesi için ++sayi yazılmalıydı.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      (r) => {
        const n = int(r, 11, 49);
        return {
          s: "Sayının tek mi çift mi olduğunu anlamak için kalanı bul.",
          k: `
          const sayi = ${n};
          console.log(sayi ___ 2);
          `,
          a: [["%"]],
          c: String(n % 2),
          n: "2'ye bölümden kalan 0 ise çift, 1 ise tektir.",
          i: "Yüzde işaretine benzeyen işleç.",
          t: [[0, ["/"], "/ bölümü verir, kalanı değil."]],
        };
      },
      (r) => {
        const a = int(r, 40, 60);
        const b = int(r, 61, 99);
        return {
          s: "İki notun ortalamasını doğru hesapla.",
          k: `console.log(___${a} + ${b}___ / 2);`,
          a: [["("], [")"]],
          c: String((a + b) / 2),
          n: "Parantez toplamı öne alır.",
          i: "Önce toplam yapılmalı.",
        };
      },
      (r) => {
        const n = int(r, 21, 95);
        return {
          s: "Kitaplar 10'arlı kolilere konacak. Gereken koli sayısını bul.",
          k: `
          const kitap = ${n % 10 === 0 ? n + 1 : n};
          console.log(Math.___(kitap / 10));
          `,
          a: [["ceil"]],
          c: String(Math.ceil((n % 10 === 0 ? n + 1 : n) / 10)),
          n: "Artan kitaplar için bir koli daha gerekir; yukarı yuvarlanır.",
          i: "Yukarı yuvarlayan metodun adı “tavan” anlamına gelir.",
          t: [[0, ["floor"], "Aşağı yuvarlarsan artan kitaplar açıkta kalır."]],
        };
      },
    ],
    kaynaklar: [
      rehber("Expressions_and_operators", "Expressions and operators"),
      js("Operators/Operator_precedence", "Operator precedence"),
      js("Global_Objects/Math", "Math"),
    ],
  }),

  ders("j02-esitlik", {
    neden:
      "JavaScript'te eşitlik sormanın iki yolu vardır. == karşılaştırmadan önce türleri kendi kurallarıyla çevirir ve şaşırtıcı sonuçlar verir. === çevirme yapmaz; ne yazdıysan onu sorar.",
    nerede:
      "Parola denetimi, menü seçimi, filtreleme: koşul yazdığın her yerde eşitlik sorarsın.",
    hedefler: [
      "=== ile == arasındaki farkı açıklar ve === kullanır.",
      "Nesnelerin eşitliğinin neyi sorduğunu bilir.",
    ],
    on: ["j02-operatorler"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "=== türü de sorar",
        "=== iki değerin hem türü hem kendisi aynıysa true verir. Tek istisna NaN'dır: NaN === NaN false verir. == ise '5' metnini sayıya çevirip karşılaştırır. Karşıtları !== ve != işleçleridir.",
        `
        console.log(5 === 5);
        console.log(5 === '5');
        console.log(5 == '5');
        console.log(5 !== '5');
        `,
        `
        true
        false
        true
        true
        `,
      ),
      bolum(
        "== neden güvenilmez?",
        "Çevirme kuralları sezgiye uymaz. Aşağıdaki satırların hepsi true yazar. Kuralları ezberlemek yerine === kullan.",
        `
        console.log(0 == '');
        console.log(0 == '0');
        console.log(false == '0');
        console.log(null == undefined);
        `,
        `
        true
        true
        true
        true
        `,
      ),
      bolum(
        "Büyüklük karşılaştırması",
        "<, >, <=, >= sayılarda beklediğin gibidir. İki metin karşılaştırılırsa sözlük sırasına bakılır: '10', '9'dan küçüktür, çünkü 1 karakteri 9'dan önce gelir. Formdan gelen sayıları önce çevir.",
        `
        console.log(10 > 9);
        console.log('10' > '9');
        console.log(Number('10') > Number('9'));
        `,
        `
        true
        false
        true
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Nesnelerde eşitlik kimlik sorar",
        "İki dizi ya da nesne, içerikleri aynı olsa da ayrı yerde duruyorsa eşit değildir. === “bu ikisi aynı nesne mi?” diye sorar.",
        `
        const a = [1, 2];
        const b = [1, 2];
        const c = a;
        console.log(a === b);
        console.log(a === c);
        console.log(a.join() === b.join());
        `,
        `
        false
        true
        true
        `,
      ),
      bolum(
        "== için tek yaygın kullanım",
        "deger == null, değerin null ya da undefined olup olmadığını tek seferde sorar. Bazı ekipler yalnız bunu kabul eder. Aynı iş deger === null || deger === undefined ile de yazılır.",
        `
        let sehir;
        console.log(sehir == null, sehir === null);
        `,
        "true false",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta yalnız == vardır ve uyumsuz türler çoğu zaman derlenmez. std::string ve std::vector için == içeriği karşılaştırır. JavaScript'te metinler içerikle, diziler ise kimlikle karşılaştırılır.",
        undefined,
        undefined,
        tablo(
          ["Karşılaştırma", "C++", "JavaScript (===)"],
          ["İki metin", "İçerik", "İçerik"],
          ["İki dizi", "vector: içerik", "Aynı nesne mi?"],
          ['5 ile "5"', "Derlenmez", "false"],
        ),
      ),
    ],
    terimler: [
      [
        "sıkı eşitlik",
        "strict equality",
        "=== : tür çevirmeden karşılaştırma.",
      ],
      [
        "gevşek eşitlik",
        "loose equality",
        "== : gerekirse türleri çevirip karşılaştırma.",
      ],
    ],
    hatalar: [
      [
        "if (secim = 1) yazmak",
        "Tek = atama yapar; koşul her zaman doğru olur ve secim değişir.",
        "if (secim === 1) yaz.",
      ],
      [
        "Formdan gelen metni sayıyla === karşılaştırmak",
        "'1' === 1 false verir; menü hiçbir seçeneğe girmez.",
        "Önce Number ile çevir ya da '1' ile karşılaştır.",
      ],
      [
        "İki dizinin içeriğini === ile sormak",
        "Ayrı diziler içerikleri aynı olsa da eşit çıkmaz.",
        "Öğeleri tek tek ya da join ile karşılaştır.",
      ],
    ],
    gercek: [
      "Kod denetim araçları (örneğin ESLint) == kullanımını varsayılan ayarda uyarı olarak gösterebilir.",
      "Stok kutusu boş bırakılınca '' == 0 true olduğu için ekran girilmemiş alanı “stok yok” diye gösterir.",
    ],
    kavram: [
      {
        s: "Hangisi true verir?",
        d: "'5' == 5",
        y: {
          "'5' === 5": "=== türleri de karşılaştırır.",
          "[5] === [5]": "İki ayrı dizi aynı nesne değildir.",
          "NaN === NaN": "NaN kendisine eşit değildir.",
        },
        n: "== metni sayıya çevirip karşılaştırdığı için true olur.",
        i: "Hangi işleç tür çevirir?",
      },
      {
        s: "if (yas = 18) satırında ne olur?",
        d: "yas değişkenine 18 atanır ve koşul doğru sayılır",
        y: {
          "yas'ın 18 olup olmadığı sorulur": "Eşitlik sormak için === gerekir.",
          "Yazım hatası oluşur":
            "Koşulda atama geçerli bir yazımdır; bu yüzden fark edilmesi zordur.",
        },
        n: "Tek = atamadır. Atamanın değeri 18'dir ve 0 olmayan sayı doğru sayılır.",
        i: "Eşittir işaretlerini say.",
      },
      {
        s: "'10' > '9' neden false?",
        d: "Metinler sözlük sırasıyla karşılaştırılır",
        y: {
          "10 sayısı 9'dan küçük olduğu için":
            "Sayı olarak 10 büyüktür; ama bunlar metin.",
          "Metinler karşılaştırılamadığı için":
            "Karşılaştırılır, sonuç false olur.",
        },
        n: "İlk karakterlere bakılır: '1', '9'dan önce gelir.",
        i: "İki değerin türü nedir?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          const girilen = '${n}';
          console.log(girilen == ${n});
          console.log(girilen === ${n});
          console.log(Number(girilen) === ${n});
          `,
          c: `
          true
          false
          true
          `,
          n: "== çevirir, === çevirmez. Number ile çevrilen değer === ile de eşittir.",
          i: "girilen bir metin.",
        };
      },
      {
        k: `
        const a = { x: 1 };
        const b = { x: 1 };
        const c = b;
        console.log(a === b, b === c);
        `,
        c: "false true",
        n: "a ile b ayrı nesnelerdir. c, b'nin gösterdiği nesneyi gösterir.",
        i: "=== nesnelerin içine bakmaz.",
        t: [
          [
            "true true",
            "İçeriklerin aynı olması yetmez; aynı nesne olmaları gerekir.",
          ],
        ],
      },
      (r) => {
        const [a, b] = pick(r, [
          ["100", "20"],
          ["15", "9"],
          ["30", "4"],
        ]);
        return {
          k: `
          console.log('${a}' > '${b}');
          console.log(${a} > ${b});
          `,
          c: `
          false
          true
          `,
          n: "Metinlerde ilk karakterlere, sayılarda büyüklüğe bakılır.",
          i: "İlk satırdaki değerler tırnak içinde.",
        };
      },
    ],
    bosluk: [
      (r) => {
        const n = int(r, 1, 9);
        return {
          s: "Türü de aynı olan eşitliği sor; sonuç false olmalı.",
          k: `console.log('${n}' ___ ${n});`,
          a: [["==="]],
          c: "false",
          n: "=== tür çevirmez; metin ile sayı eşit çıkmaz.",
          i: "Üç işaretten oluşan işleç.",
          t: [[0, ["=="], "== metni sayıya çevirir ve true verir."]],
        };
      },
      {
        s: "Yanlış parolayı yakala: eşit değilse true yazılmalı.",
        k: `
        const dogru = 'k1rm1z1';
        const girilen = 'mavi';
        console.log(girilen ___ dogru);
        `,
        a: [["!==", "!="]],
        c: "true",
        n: "!== iki değer farklıysa true verir.",
        i: "“Eşit değil” işleci ünlemle başlar.",
        t: [[0, ["==="], "Bu, eşit olup olmadığını sorar; sonuç false olur."]],
      },
      {
        s: "Metin gelen iki sayıyı büyüklükle karşılaştır.",
        k: `
        const a = '12';
        const b = '7';
        console.log(___(a) > ___(b));
        `,
        a: [
          ["Number", "parseInt", "parseFloat"],
          ["Number", "parseInt", "parseFloat"],
        ],
        c: "true",
        n: "Sayıya çevrilince 12 > 7 doğru olur; metin olarak '12' < '7' çıkardı.",
        i: "İki metni de önce sayıya çevir.",
      },
    ],
    kaynaklar: [
      js("Operators/Strict_equality", "Strict equality"),
      rehber(
        "Equality_comparisons_and_sameness",
        "Equality comparisons and sameness",
      ),
    ],
  }),

  ders("j02-mantiksal", {
    neden:
      "Gerçek koşullar tek soruyla bitmez: “18 yaşından büyük ve üye” ya da “öğrenci veya 65 yaş üstü”. Mantıksal işleçler küçük soruları birleştirir.",
    nerede:
      "İndirim kuralları, yetki denetimi, form doğrulama ve varsayılan değer verme.",
    hedefler: [
      "&&, || ve ! ile birleşik koşul yazar.",
      "|| ile ?? arasındaki farkı 0 ve boş metin üzerinden açıklar.",
    ],
    on: ["j02-esitlik"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Ve, veya, değil",
        "&& iki yanı da doğruysa, || en az biri doğruysa true verir. ! sonucu tersine çevirir. && işlemi ||'den önce yapılır; karışınca parantez koy.",
        `
        const yas = 20;
        const uye = false;
        console.log(yas >= 18 && uye);
        console.log(yas >= 18 || uye);
        console.log(!uye);
        `,
        `
        false
        true
        true
        `,
      ),
      bolum(
        "Aralık sormak",
        "“1 ile 100 arasında” iki ayrı soru ister. Matematikteki 1 <= x <= 100 yazımı JavaScript'te hata vermez ama yanlış sonuç verir: önce 1 <= x hesaplanır, çıkan true 1 sayılıp 100 ile karşılaştırılır.",
        `
        const x = 500;
        console.log(x >= 1 && x <= 100);
        console.log(1 <= x <= 100);
        `,
        `
        false
        true
        `,
      ),
      bolum(
        "Varsayılan değer: ??",
        "a ?? b, a null ya da undefined ise b'yi verir. Kullanıcı bir ayarı hiç seçmediyse varsayılanı koymak için uygundur.",
        `
        const secilen = undefined;
        const ses = 0;
        console.log(secilen ?? 50);
        console.log(ses ?? 50);
        console.log(ses || 50);
        `,
        `
        50
        0
        50
        `,
        {
          not: "|| yanlış sayılan her değerde sağa geçer. Sesi bilerek 0 yapan kullanıcının seçimi || ile kaybolur.",
        },
      ),
    ],
    ayrinti: [
      bolum(
        "Kısa devre",
        "&& solu yanlışsa, || solu doğruysa sağ tarafa hiç bakmaz. Bu yüzden sağdaki çağrı çalışmayabilir. Güvenli erişim bu özelliğe dayanır. Örnekteki () => { … }, çağrılınca çalışan küçük bir fonksiyon tanımlar; fonksiyonlar J04 modülünde işlenir.",
        `
        const kullanici = null;
        console.log(kullanici && kullanici.ad);
        const denetle = () => {
          console.log('çalıştı');
          return true;
        };
        console.log(true || denetle());
        `,
        `
        null
        true
        `,
      ),
      bolum(
        "İşleçler değerin kendisini verir",
        "&& ve || her zaman true ya da false vermez; durduğu yandaki değeri verir. Kesin mantıksal değer gerekiyorsa Boolean(...) ya da !! kullanılır.",
        `
        console.log('Ada' || 'Misafir');
        console.log('' || 'Misafir');
        console.log('Ada' && 5);
        console.log(!!'Ada');
        `,
        `
        Ada
        Misafir
        5
        true
        `,
      ),
      bolum(
        "Üçlü işleç",
        "kosul ? a : b, koşul doğruysa a'yı, değilse b'yi verir. Kısa seçimlerde if yerine kullanılır. İç içe yazma; okunması zorlaşır.",
        `
        const stok = 0;
        console.log(stok > 0 ? 'Sepete ekle' : 'Tükendi');
        `,
        "Tükendi",
      ),
      bolum(
        "C++ ile farkı",
        "C++'ta && ve || her zaman bool verir ve ?? yoktur. JavaScript'te sonuç değerin kendisidir; bu yüzden ad || 'Misafir' yazılabilir. Kısa devre iki dilde de vardır.",
      ),
    ],
    terimler: [
      [
        "kısa devre",
        "short-circuit evaluation",
        "Sonuç belli olunca sağ tarafın hiç hesaplanmaması.",
      ],
      [
        "boş birleştirme",
        "nullish coalescing",
        "?? : yalnız null ve undefined için yedek değer verme.",
      ],
      [
        "üçlü işleç",
        "conditional operator",
        "kosul ? a : b biçimindeki seçim ifadesi.",
      ],
    ],
    hatalar: [
      [
        "gun === 'Cumartesi' || 'Pazar' yazmak",
        "Sağdaki metin tek başına doğru sayılır; koşul her gün doğru olur.",
        "gun === 'Cumartesi' || gun === 'Pazar' yaz.",
      ],
      [
        "1 <= x <= 100 yazmak",
        "Ara sonuç true sayıya çevrilir; koşul her zaman doğru çıkar.",
        "x >= 1 && x <= 100 yaz.",
      ],
      [
        "Varsayılan için her yerde || kullanmak",
        "0 ve '' geçerli değerse kaybolur.",
        "?? kullan.",
      ],
    ],
    gercek: [
      "Bir müzik uygulamasında sessize alınan ses sonraki açılışta yüzde elliye dönerse nedeni büyük olasılıkla kayitliSes || 50 gibi bir satırdır.",
      "“Kargo bedava” kuralı: tutar >= 500 || uyelik === 'altın'.",
    ],
    kavram: [
      {
        s: "Hafta sonunu doğru soran satır hangisi?",
        d: "gun === 'Cumartesi' || gun === 'Pazar'",
        y: {
          "gun === 'Cumartesi' || 'Pazar'":
            "'Pazar' metni doğru sayılır; koşul her gün doğru olur.",
          "gun === 'Cumartesi' && gun === 'Pazar'":
            "Bir gün aynı anda ikisi olamaz; hep yanlış.",
        },
        n: "Her karşılaştırma tam yazılır ve || ile bağlanır.",
        i: "|| işlecinin sağındaki parça tek başına anlamlı bir soru mu?",
      },
      {
        s: "Kullanıcı bildirim sayısını 0 seçebiliyor. Varsayılan 5 için hangisi doğru?",
        d: "secim ?? 5",
        y: {
          "secim || 5": "0 yanlış sayılır; kullanıcının 0 seçimi 5'e döner.",
          "secim && 5": "Seçim yapılmışsa 5 verir; tam tersi.",
        },
        n: "?? yalnız null ve undefined için sağa geçer; 0 korunur.",
        i: "0 geçerli bir seçim.",
      },
      {
        s: "a && b() ifadesinde b ne zaman çalışır?",
        d: "a doğru sayılan bir değerse",
        y: {
          "Her zaman": "Kısa devre nedeniyle sağ taraf atlanabilir.",
          "a yanlış sayılan bir değerse":
            "O durumda sonuç belli olur ve b çalışmaz.",
        },
        n: "&& solu yanlışsa sonuç bellidir; sağ taraf hesaplanmaz.",
        i: "“Ve” için solun yanlış olması yeter mi?",
      },
    ],
    cikti: [
      (r) => {
        const y = int(r, 10, 70);
        return {
          k: `
          const yas = ${y};
          const ogrenci = true;
          console.log(yas < 18 || ogrenci);
          console.log(yas >= 18 && !ogrenci);
          `,
          c: `
          true
          false
          `,
          n: "İlk koşulda ogrenci doğru olduğu için sonuç true. İkincide !ogrenci yanlış olduğu için sonuç false.",
          i: "ogrenci değeri iki satırın da sonucunu belirliyor.",
        };
      },
      (r) => {
        const v = int(r, 10, 90);
        return {
          k: `
          const parlaklik = 0;
          console.log(parlaklik || ${v});
          console.log(parlaklik ?? ${v});
          `,
          c: `
          ${v}
          0
          `,
          n: "|| için 0 yanlış sayılır; ?? yalnız null ve undefined'a bakar.",
          i: "0, null ya da undefined değildir.",
          t: [
            [`${v}\n${v}`, "?? sıfırı geçerli bir değer kabul eder."],
            [`0\n0`, "|| yanlış sayılan 0'da sağa geçer."],
          ],
        };
      },
      (r) => {
        const p = int(r, 30, 95);
        return {
          k: `
          const puan = ${p};
          const sonuc = puan >= 50 ? 'geçti' : 'kaldı';
          console.log(sonuc);
          `,
          c: p >= 50 ? "geçti" : "kaldı",
          n: `${p} >= 50 ${p >= 50 ? "doğru; ? işaretinden sonraki" : "yanlış; : işaretinden sonraki"} değer seçilir.`,
          i: "Koşul doğruysa ilk değer, yanlışsa ikinci değer seçilir.",
        };
      },
    ],
    bosluk: [
      (r) => {
        const x = int(r, 1, 100);
        return {
          s: "x değerinin 1 ile 100 arasında olup olmadığını sor.",
          k: `
          const x = ${x};
          const y = 250;
          const uygun = (n) => n >= 1 ___ n <= 100;
          console.log(uygun(x), uygun(y));
          `,
          a: [["&&"]],
          c: "true false",
          n: "Aralık için iki koşulun da doğru olması gerekir.",
          i: "İki sorunun ikisi de doğru olmalı.",
          t: [
            [0, ["||"], "“Veya” ile 250 de uygun çıkar; çünkü 1'den büyüktür."],
          ],
        };
      },
      {
        s: "Ad girilmemişse (null) 'Misafir' yazdır.",
        k: `
        const ad = null;
        console.log(ad ___ 'Misafir');
        `,
        a: [["??", "||"]],
        c: "Misafir",
        n: "?? null için yedek değeri verir. Boş metni de yakalamak istersen || kullanırsın.",
        i: "İki soru işareti.",
        t: [[0, ["&&"], "&& soldaki null değerini verir."]],
      },
      (r) => {
        const s = int(r, 1, 9);
        return {
          s: "Stok varsa 'var', yoksa 'yok' yazdır.",
          k: `
          const stok = ${s};
          console.log(stok > 0 ___ 'var' ___ 'yok');
          `,
          a: [["?"], [":"]],
          c: "var",
          n: "Üçlü işleç: koşul ? doğruysa : yanlışsa.",
          i: "Bir soru işareti ve bir iki nokta gerekir.",
        };
      },
    ],
    kaynaklar: [
      js("Operators/Logical_AND", "Logical AND"),
      js("Operators/Nullish_coalescing", "Nullish coalescing"),
      mdn("Glossary/Truthy", "Truthy"),
    ],
  }),
  ...EK,
);
