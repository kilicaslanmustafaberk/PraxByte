/** P09 Yineleyiciler ve üreteçler. */
import {
  belge,
  bolum,
  ders,
  dersler,
  egitmen,
  int,
  kitaplik,
  pick,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("p09-yineleyici", {
    neden:
      "for döngüsü listede de dosyada da sözlükte de aynı biçimde çalışır. Bunun nedenini bilirsen “ikinci kez gezince neden boş geldi?” sorusunu çözer, kendi türünü de gezilebilir yaparsın.",
    nerede:
      "Dosya, zip, map ve veritabanı sonucu gibi bir kez gezilen her kaynakta.",
    hedefler: [
      "Yinelenebilir ile yineleyiciyi ayırır.",
      "iter ve next ile döngünün arkasını izler.",
      "Tükenen yineleyici tuzağını tanır.",
    ],
    on: ["p08-veri-sinifi"],
    sure: 35,
    zorluk: 4,
    giris: [
      bolum(
        "for arkada ne yapar?",
        "Python önce iter ile bir yineleyici alır, sonra next ile sıradaki değeri ister. Değer kalmayınca StopIteration çıkar ve döngü biter. Aynı işi elle yapabilirsin.",
        `
        renkler = ["mavi", "sarı"]
        y = iter(renkler)
        print(next(y))
        print(next(y))
        print(next(y, "bitti"))
        `,
        `
        mavi
        sarı
        bitti
        `,
      ),
      bolum(
        "Bir kez gezilenler",
        "Liste her for'da yeni yineleyici verir. zip, map ve dosya ise yineleyicinin kendisidir: bir kez tükenir. İkinci geziş hata vermez, sessizce boş geçer.",
        `
        ikili = zip("ab", [1, 2])
        print(list(ikili))
        print(list(ikili))

        l = [1, 2]
        print(sum(l), max(l))
        `,
        `
        [('a', 1), ('b', 2)]
        []
        3 2
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Kendi yineleyicin",
        "__iter__ gezilecek nesneyi, __next__ sıradaki değeri verir. İş bitince StopIteration çıkarılır. Bir sonraki derste aynı işi çok daha kısa yazacaksın.",
        `
        class GeriSay:
            def __init__(self, n):
                self.n = n

            def __iter__(self):
                return self

            def __next__(self):
                if self.n == 0:
                    raise StopIteration
                self.n -= 1
                return self.n + 1

        print(list(GeriSay(3)))
        `,
        "[3, 2, 1]",
      ),
      bolum(
        "Gezerken listeyi değiştirme",
        "Yineleyici listede kaçıncı sırada kaldığını tutar. Gezerken eleman silersen sonrakiler kayar ve biri atlanır. Yeni liste üretmek hem kısa hem doğrudur.",
        `
        l = [1, 2, 2, 3]
        for x in l:
            if x == 2:
                l.remove(x)
        print(l)

        l = [x for x in [1, 2, 2, 3] if x != 2]
        print(l)
        `,
        `
        [1, 2, 3]
        [1, 3]
        `,
      ),
    ],
    terimler: [
      [
        "yinelenebilir",
        "iterable",
        "for ile gezilebilen her nesne: liste, metin, sözlük, dosya.",
      ],
      [
        "yineleyici",
        "iterator",
        "next ile sıradaki değeri veren ve nerede kaldığını bilen nesne.",
      ],
      ["tükenmek", "exhaustion", "Yineleyicinin verecek değerinin kalmaması."],
    ],
    hatalar: [
      [
        "zip sonucunu iki kez gezmek",
        "İkincisi boştur; hata iletisi de yoktur.",
        "Birden çok gezilecekse list(...) ile sakla.",
      ],
      [
        "len(map(...))",
        "Yineleyicinin uzunluğu bilinmez; TypeError çıkar.",
        "Önce listeye çevir.",
      ],
      [
        "Gezerken remove çağırmak",
        "Elemanlar atlanır.",
        "Süzülmüş yeni liste kur.",
      ],
    ],
    gercek: [
      "Dosyayı bir kez sayıp sonra gezen program ikinci adımda hiçbir satır bulamaz: dosya yineleyicidir.",
      "Veritabanı bir milyon satırı yineleyici olarak verir; program her seferinde bir satırı bellekte tutar.",
    ],
    kavram: [
      {
        s: "Liste bir yineleyici midir?",
        d: "Hayır, yinelenebilirdir; iter ondan yineleyici üretir",
        y: {
          Evet: "next(liste) TypeError verir.",
          "Yalnız sayı listesiyse": "İçeriğin etkisi yoktur.",
        },
        n: "Bu yüzden liste istediğin kadar gezilir.",
        i: "next doğrudan listeye uygulanabilir mi?",
      },
      {
        s: "for döngüsü nerede duracağını nasıl bilir?",
        d: "StopIteration çıkınca durur",
        y: {
          "Uzunluğu önceden sorar": "Dosyanın ve üretecin uzunluğu bilinmez.",
          "None gelince": "None geçerli bir değer olabilir.",
        },
        n: "Bu hata ekrana yansımaz; for onu kendisi karşılar.",
        i: "GeriSay iş bitince ne yaptı?",
      },
      {
        s: "m = map(int, ['1', '2']); sum(m); sum(m) sonunda ikinci toplam kaçtır?",
        d: "0",
        y: {
          "3": "map ilk toplamada tükendi.",
          Hata: "Boş yineleyicinin toplamı 0'dır.",
        },
        n: "Sessiz yanlış sonuç, hata iletisinden daha tehlikelidir.",
        i: "İkinci geziş ne buldu?",
      },
    ],
    cikti: [
      (r) => {
        const l: [number, number, number] = [
          int(r, 1, 9),
          int(r, 1, 9),
          int(r, 1, 9),
        ];
        return {
          k: `
          y = iter([${l.join(", ")}])
          next(y)
          print(sum(y))
          `,
          c: `${l[1] + l[2]}`,
          n: "next ilk değeri aldı; toplam kalanlardan oluşur.",
          i: "Yineleyici nerede kaldı?",
          t: [[`${l[0] + l[1] + l[2]}`, "Alınan değer geri gelmez."]],
        };
      },
      (r) => {
        const n = int(r, 2, 6);
        return {
          k: `
          m = map(lambda x: x * 2, range(${n}))
          a = len(list(m))
          b = len(list(m))
          print(a, b)
          `,
          c: `${n} 0`,
          n: "map ilk list ile tükenir.",
          i: "map liste mi, yineleyici mi?",
          t: [[`${n} ${n}`, "İkinci kez verecek değer kalmadı."]],
        };
      },
      (r) => {
        const s = pick(r, ["kod", "bit", "ses"]);
        return {
          k: `
          y = iter("${s}")
          print(next(y) + next(y))
          print(next(y), next(y, "-"))
          `,
          c: `${s.slice(0, 2)}\n${s[2]} -`,
          n: "Üç harf üç next ile biter; dördüncüsü verilen yedeği döndürür.",
          i: "Kaç harf var?",
          t: [[`${s.slice(0, 2)}\n${s[0]} -`, "Yineleyici başa dönmez."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Sıradaki değeri al, yoksa 0 olsun.",
        k: `
        y = ___([7])
        print(___(y), next(y, 0))
        `,
        a: [["iter"], ["next"]],
        c: "7 0",
        n: "iter yineleyici üretir, next değer ister.",
        i: "Döngünün iki adımı.",
      },
      {
        s: "Birden çok kez gezebilmek için sakla.",
        k: `
        c = ___(zip([1, 2], [3, 4]))
        print(len(c), len(c))
        `,
        a: [["list", "tuple"]],
        c: "2 2",
        n: "Liste her seferinde baştan gezilir.",
        i: "Uzunluğu olan bir topluluk gerekiyor.",
        t: [[0, ["iter"], "Yineleyicinin len değeri yoktur."]],
      },
      {
        s: "Bitince döngüyü durdur.",
        k: `
        class Bir:
            def __init__(self):
                self.b = False

            def __iter__(self):
                return self

            def ___(self):
                if self.b:
                    raise ___
                self.b = True
                return 1

        print(list(Bir()))
        `,
        a: [["__next__"], ["StopIteration"]],
        c: "[1]",
        n: "__next__ değer verir, StopIteration bitişi bildirir.",
        i: "next'in özel adı; “yineleme dursun”.",
      },
    ],
    kaynaklar: [
      egitmen("classes.html#iterators", "Yineleyiciler"),
      kitaplik("stdtypes.html#iterator-types", "Yineleyici türleri"),
    ],
  }),
  ders("p09-uretec", {
    neden:
      "On milyon satırlık dosyayı listeye almak belleği doldurur. Üreteç, değerleri istenince tek tek üretir; sonsuz diziyi bile küçük bellekle gezersin.",
    nerede:
      "Büyük dosyalarda, sayfa sayfa gelen verilerde, birbirine bağlı işlem adımlarında.",
    hedefler: [
      "yield ile üreteç yazar, çalışma sırasını izler.",
      "Üreteç ifadesi ile listeyi karşılaştırır.",
      "Adımları birbirine bağlayıp yalnız gerekeni işler.",
    ],
    on: ["p09-yineleyici"],
    sure: 40,
    zorluk: 4,
    giris: [
      bolum(
        "yield duraklatır",
        "İçinde yield olan fonksiyon çağrılınca gövde çalışmaz; bir üreteç döner. Her next, gövdeyi bir sonraki yield'a kadar sürdürür. Yerel değişkenler bekleme boyunca korunur. Adım adım izleyerek gidip gelmeyi gör.",
        `
        def say(n):
            print("başladı")
            i = 1
            while i <= n:
                yield i
                i += 1
            print("bitti")

        for x in say(2):
            print("değer", x)
        `,
        `
        başladı
        değer 1
        değer 2
        bitti
        `,
      ),
      bolum(
        "Üreteç ifadesi",
        "Liste üretiminin köşeli ayracını yuvarlak yaparsan değerler hemen değil, istendikçe hesaplanır. sum ve max gibi fonksiyonlara verirken ikinci ayraç gerekmez.",
        `
        kareler = (x * x for x in range(1000000))
        print(next(kareler), next(kareler), next(kareler))
        print(sum(x for x in [3, 4, 5] if x > 3))
        `,
        `
        0 1 4
        9
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Tembel hesap: yalnız gereken kadar",
        "Aranan ilk değer bulununca gerisi hiç hesaplanmaz. Liste kurulsaydı bütün değerler önce üretilirdi.",
        `
        def pahali(x):
            print("hesap", x)
            return x * 10

        ilk = next(y for y in (pahali(x) for x in range(100)) if y > 15)
        print(ilk)
        `,
        `
        hesap 0
        hesap 1
        hesap 2
        20
        `,
      ),
      bolum(
        "Boru hattı kurmak",
        "Her üreteç bir iş yapar ve sonucu sonrakine verir. Bellekte aynı anda tek kayıt durur; adımlar ayrı ayrı denenebilir.",
        `
        def temiz(satirlar):
            for s in satirlar:
                s = s.strip()
                if s and not s.startswith("#"):
                    yield s

        def sayi(satirlar):
            for s in satirlar:
                yield int(s)

        ham = ["# not", " 4 ", "", "6"]
        print(sum(sayi(temiz(ham))))
        `,
        "10",
      ),
      bolum(
        "Sonsuz dizi ve islice",
        "Üreteç hiç bitmeyebilir. itertools.islice istediğin kadarını alır; list(sonsuz) yazarsan program durmaz.",
        `
        from itertools import islice

        def cift():
            n = 0
            while True:
                yield n
                n += 2

        print(list(islice(cift(), 4)))
        `,
        "[0, 2, 4, 6]",
      ),
    ],
    terimler: [
      [
        "üreteç",
        "generator",
        "yield ile değerlerini tek tek üreten fonksiyonun döndürdüğü yineleyici.",
      ],
      [
        "üreteç ifadesi",
        "generator expression",
        "Yuvarlak ayraçla yazılan, değerleri istendikçe hesaplayan ifade.",
      ],
      [
        "tembel hesaplama",
        "lazy evaluation",
        "Değeri ancak gerektiği anda hesaplama.",
      ],
    ],
    hatalar: [
      [
        "say(3) çağrısının hemen çalıştığını sanmak",
        "Yalnız üreteç oluşur; gövde ilk next'e kadar bekler.",
        "for ile gez ya da list ile al.",
      ],
      [
        "Üreteci iki kez kullanmak",
        "Tükenmiştir; ikinci sonuç boş gelir.",
        "Fonksiyonu yeniden çağır.",
      ],
      [
        "return ile liste döndürüp yield'ı karıştırmak",
        "return üreteci bitirir, değerleri vermez.",
        "Her değer için yield yaz.",
      ],
    ],
    gercek: [
      "Sunucu günlüğünü inceleyen betik 20 GB dosyayı satır satır işler; bellekte tek satır durur.",
      "Web servisi 50'şer kayıt gönderir; üreteç sayfa değişimini gizler, kullanan yalnız for yazar.",
    ],
    kavram: [
      {
        s: "g = say(3) satırı çalışınca “başladı” yazılır mı?",
        d: "Hayır, ilk next'e kadar gövde çalışmaz",
        y: {
          "Evet, fonksiyon çağrıldı":
            "yield olan fonksiyonda çağrı yalnız üreteç oluşturur.",
          "Yalnız n büyükse": "n'nin etkisi yoktur.",
        },
        n: "Bu yüzden içindeki hata da ancak gezerken görünür.",
        i: "Çağrı ne döndürüyor?",
      },
      {
        s: "yield ile return'ün farkı nedir?",
        d: "yield değer verip bekler, return fonksiyonu bitirir",
        y: {
          "İkisi aynıdır": "return'den sonra gövdeye dönülmez.",
          "yield yalnız sayı verir": "Her tür değer verilebilir.",
        },
        n: "Yerel değişkenler yield'lar arasında yaşar.",
        i: "say(2) kaç kez değer verdi?",
      },
      {
        s: "Listenin tamamı birkaç kez gezilecekse hangisi uygundur?",
        d: "Liste",
        y: {
          Üreteç: "Bir kez tükenir; her seferinde yeniden hesaplamak gerekir.",
          "Fark etmez": "Bellek ve yeniden kullanım açısından fark vardır.",
        },
        n: "Üreteç tek geçiş ve büyük veri içindir.",
        i: "Tükenme neyi engeller?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 5);
        return {
          k: `
          def u(n):
              while n:
                  yield n
                  n -= 1

          print(list(u(${n})))
          `,
          c: `[${Array.from({ length: n }, (_, i) => n - i).join(", ")}]`,
          n: "n sıfır olunca koşul yanlış olur ve üreteç biter.",
          i: "0 verilir mi?",
          t: [
            [
              `[${Array.from({ length: n + 1 }, (_, i) => n - i).join(", ")}]`,
              "while 0 döngüye girmez.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          def g():
              print("A")
              yield ${n}
              print("B")

          x = g()
          print("C")
          print(next(x))
          `,
          c: `C\nA\n${n}`,
          n: "Gövde ilk next ile başlar, yield'da durur; B'ye ulaşılmaz.",
          i: "g() çağrısı A yazar mı?",
          t: [
            [`A\nC\n${n}`, "Çağrı gövdeyi çalıştırmaz."],
            [`C\nA\n${n}\nB`, "B için ikinci bir next gerekir."],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 2, 4), int(r, 5, 9)];
        return {
          k: `
          g = (x for x in [${a}, ${b}, 1])
          print(max(g))
          print(list(g))
          `,
          c: `${b}\n[]`,
          n: "max bütün değerleri aldı, üreteç boş kaldı.",
          i: "Yuvarlak ayraç liste kurar mı?",
          t: [[`${b}\n[${a}, ${b}, 1]`, "Üreteç başa dönmez."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Tek sayıları birer birer ver.",
        k: `
        def tek(l):
            for x in l:
                if x % 2:
                    ___ x

        print(list(tek([1, 2, 3, 4, 5])))
        `,
        a: [["yield"]],
        c: "[1, 3, 5]",
        n: "yield her uygun değeri verip döngüye devam eder.",
        i: "Değer verip bekleyen sözcük.",
        t: [
          [
            0,
            ["return"],
            "İlk tek sayıda fonksiyon biter; list(1) hata verir.",
          ],
        ],
      },
      {
        s: "Sonsuz üreteçten ilk üçünü al.",
        k: `
        from itertools import ___, count
        print(list(islice(count(5), ___)))
        `,
        a: [["islice"], ["3"]],
        c: "[5, 6, 7]",
        n: "islice istenen sayıda değer alıp durur.",
        i: "Dilim alan araç; kaç değer?",
      },
      {
        s: "Belleği doldurmadan karelerin toplamını al.",
        k: `
        print(sum(x * x ___ x ___ range(4)))
        `,
        a: [["for"], ["in"]],
        c: "14",
        n: "Üreteç ifadesi değerleri sum'a tek tek verir.",
        i: "Üretim yazımının iki sözcüğü.",
      },
    ],
    kaynaklar: [
      egitmen("classes.html#generators", "Üreteçler"),
      belge("howto/functional.html", "İşlevsel yazım rehberi"),
    ],
  }),
  ders("p09-itertools-ve-with", {
    neden:
      "Gruplama, ikişerli gezme ve kaynak bırakma işleri küçük farklarla sürekli yeniden yazılır. Standart kitaplık bunların denenmiş hâlini verir.",
    nerede:
      "Rapor üretirken, art arda gelen kayıtları karşılaştırırken, kaynak açıp kapatırken.",
    hedefler: [
      "chain, groupby, pairwise ve accumulate'i yerinde kullanır.",
      "groupby'dan önce neden sıralandığını açıklar.",
      "contextmanager ile kendi with bloğunu yazar.",
    ],
    on: ["p09-uretec"],
    sure: 40,
    zorluk: 4,
    giris: [
      bolum(
        "Art arda gelenler",
        "pairwise komşu değerleri ikişer verir; fark hesabı için biçilmiştir. accumulate birikimli toplamı üretir.",
        `
        from itertools import accumulate, pairwise

        sicaklik = [12, 15, 14, 18]
        print([b - a for a, b in pairwise(sicaklik)])
        print(list(accumulate([100, -30, 50])))
        `,
        `
        [3, -1, 4]
        [100, 70, 120]
        `,
      ),
      bolum(
        "groupby yalnız komşuları gruplar",
        "groupby, ölçütü değişince yeni grup açar. Aynı değerler dağınıksa birden çok grup oluşur; bu yüzden önce aynı ölçüte göre sıralanır.",
        `
        from itertools import groupby

        s = [("9A", 80), ("9B", 60), ("9A", 90)]
        print([k for k, g in groupby(s, key=lambda x: x[0])])

        s.sort()
        for sinif, g in groupby(s, key=lambda x: x[0]):
            print(sinif, [n for _, n in g])
        `,
        `
        ['9A', '9B', '9A']
        9A [80, 90]
        9B [60]
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Zincirlemek ve birleşimler",
        "chain birkaç topluluğu tek seferde gezdirir. product bütün eşleşmeleri, combinations sırasız ikilileri verir. Eleman sayısı arttıkça sonuç çok hızlı büyür.",
        `
        from itertools import chain, combinations, product

        print(list(chain([1, 2], (3,), "ab")))
        print(["".join(p) for p in product("AB", "12")])
        print(len(list(combinations(range(10), 2))))
        `,
        `
        [1, 2, 3, 'a', 'b']
        ['A1', 'A2', 'B1', 'B2']
        45
        `,
      ),
      bolum(
        "Kendi with bloğun",
        "contextmanager, üreteci with ile kullanılır yapar: yield'dan önce hazırlık, sonra temizlik çalışır. Temizliği finally'ye koyarsan içeride hata çıksa da yapılır.",
        `
        from contextlib import contextmanager

        @contextmanager
        def bolum(ad):
            print("[", ad)
            try:
                yield ad.upper()
            finally:
                print("]")

        with bolum("rapor") as b:
            print(b)
        `,
        `
        [ rapor
        RAPOR
        ]
        `,
      ),
      bolum(
        "Bezeyici yazmak",
        "Bezeyici, fonksiyonu alıp onu saran yeni bir fonksiyon döndürür. @ yazımı f = sayan(f) demenin kısasıdır. wraps, özgün adın korunmasını sağlar.",
        `
        from functools import wraps

        def sayan(f):
            @wraps(f)
            def ic(*a):
                ic.kac += 1
                return f(*a)

            ic.kac = 0
            return ic

        @sayan
        def kare(x):
            return x * x

        kare(2)
        print(kare(3), kare.kac, kare.__name__)
        `,
        "9 2 kare",
      ),
    ],
    terimler: [
      [
        "gruplama",
        "grouping",
        "Aynı ölçütü taşıyan kayıtları bir araya toplama.",
      ],
      [
        "birikimli toplam",
        "cumulative sum",
        "Her adımda o ana kadarki toplamı veren dizi.",
      ],
      [
        "sarmalayıcı",
        "wrapper",
        "Başka bir fonksiyonu çağırıp öncesine ya da sonrasına iş ekleyen fonksiyon.",
      ],
    ],
    hatalar: [
      [
        "Sıralamadan groupby kullanmak",
        "Aynı anahtar için birden çok grup çıkar.",
        "Önce aynı key ile sırala.",
      ],
      [
        "groupby grubunu sonra gezmek",
        "Sonraki gruba geçince önceki tükenir.",
        "Hemen list(g) yap.",
      ],
      [
        "contextmanager'da finally yazmamak",
        "İçeride hata çıkarsa temizlik atlanır.",
        "yield'ı try içine al, temizliği finally'ye koy.",
      ],
    ],
    gercek: [
      "Kasa raporu satışları güne göre sıralayıp gruplar ve her günün birikimli toplamını yazar.",
      "Test aracı her denemeyi geçici klasör açan bir with bloğunda çalıştırır; hata olsa da klasör silinir.",
    ],
    kavram: [
      {
        s: "groupby('aabba') kaç grup verir?",
        d: "3",
        y: {
          "2": "Sondaki a yeni grup açar; önce sıralanmadı.",
          "5": "Yan yana aynı harfler tek gruptur.",
        },
        n: "aa, bb, a.",
        i: "Ölçüt kaç kez değişiyor?",
      },
      {
        s: "contextmanager ile yazılan fonksiyonda yield neyi temsil eder?",
        d: "with bloğunun gövdesinin çalıştığı yeri",
        y: {
          "Fonksiyonun bittiği yeri": "yield'dan sonrası da çalışır.",
          "Hata olup olmadığını": "Hata finally ile ele alınır.",
        },
        n: "Öncesi hazırlık, sonrası temizliktir.",
        i: "Çıktının sırasına bak.",
      },
      {
        s: "@sayan yazımı neye eşittir?",
        d: "kare = sayan(kare)",
        y: {
          "sayan(kare(x))": "Fonksiyonun sonucu değil kendisi verilir.",
          "kare = sayan": "sayan'ın dışa verdiği iç fonksiyon bağlanır.",
        },
        n: "Bezeme, tanımlandığı anda bir kez yapılır.",
        i: "sayan ne alıp ne döndürüyor?",
      },
    ],
    cikti: [
      (r) => {
        const l: [number, number, number] = [
          int(r, 1, 9),
          int(r, 1, 9),
          int(r, 1, 9),
        ];
        return {
          k: `
          from itertools import accumulate
          print(list(accumulate([${l.join(", ")}])))
          `,
          c: `[${l[0]}, ${l[0] + l[1]}, ${l[0] + l[1] + l[2]}]`,
          n: "Her adım o ana kadarki toplamdır.",
          i: "İlk değer aynen gelir.",
          t: [[`[${l[0] + l[1] + l[2]}]`, "Ara toplamların hepsi verilir."]],
        };
      },
      (r) => {
        const s = pick(r, ["aabba", "xxyx", "112211"]);
        const g = s.match(/(.)\1*/g) ?? [];
        return {
          k: `
          from itertools import groupby
          print([len(list(g)) for k, g in groupby("${s}")])
          `,
          c: `[${g.map((x) => x.length).join(", ")}]`,
          n: "Yalnız yan yana duran aynı harfler bir grup olur.",
          i: "Harf değiştikçe çizgi çek.",
        };
      },
      (r) => {
        const n = int(r, 3, 6);
        return {
          k: `
          from itertools import pairwise
          print(len(list(pairwise(range(${n})))))
          `,
          c: `${n - 1}`,
          n: "n değerin n - 1 komşu çifti vardır.",
          i: "Üç değerde kaç aralık olur?",
          t: [[`${n}`, "Son değerin sağında komşu yoktur."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Günlük değişimi hesapla.",
        k: `
        from itertools import pairwise
        k = [10, 13, 9]
        print([b ___ a for a, b in ___(k)])
        `,
        a: [["-"], ["pairwise"]],
        c: "[3, -4]",
        n: "Sonrakinden önceki çıkarılır.",
        i: "Komşu ikililer.",
        t: [[0, ["+"], "Değişim değil toplam olur."]],
      },
      {
        s: "Gruplamadan önce hazırla.",
        k: `
        from itertools import groupby
        h = ["b", "a", "b"]
        h.___()
        print([k for k, g in ___(h)])
        `,
        a: [["sort"], ["groupby"]],
        c: "['a', 'b']",
        n: "Sıralama aynı değerleri yan yana getirir.",
        i: "Komşuluk nasıl sağlanır?",
        t: [[0, ["reverse"], "Ters çevirmek b'leri yan yana getirmez."]],
      },
      {
        s: "Temizlik her durumda yapılsın.",
        k: `
        from contextlib import contextmanager

        @contextmanager
        def ac():
            try:
                ___
            ___:
                print("kapandı")

        with ac():
            print("iş")
        `,
        a: [["yield"], ["finally"]],
        c: "iş\nkapandı",
        n: "yield gövdeye yer açar, finally her durumda çalışır.",
        i: "Bekleyen sözcük; her durumda çalışan bölüm.",
      },
    ],
    kaynaklar: [
      kitaplik("itertools.html", "itertools"),
      kitaplik("contextlib.html", "contextlib"),
      kitaplik("functools.html", "functools"),
    ],
  }),
);
