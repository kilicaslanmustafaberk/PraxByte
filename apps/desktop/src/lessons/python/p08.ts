/** P08 Sınıflar: sınıf ve nesne, sınıf düzeyi, özel yöntemler, kapsülleme, kalıtım, veri sınıfı ve bileşim. */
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
  ders("p08-sinif-ve-nesne", {
    neden:
      "Hesabın sahibi, bakiyesi ve para çekme kuralı ayrı değişken ve fonksiyonlarda durursa birbirinden kopar. Sınıf, bir şeyin verisini ve yapabildiklerini aynı yerde tutar.",
    nerede:
      "Oyun karakterlerinde, sipariş ve hesaplarda, büyük kitaplıkların neredeyse tamamında.",
    hedefler: [
      "Sınıf yazar, ondan birden çok nesne oluşturur.",
      "self'in ne olduğunu ve neden gerektiğini açıklar.",
      "__init__ ile nesneyi geçerli başlatır.",
    ],
    on: ["p07-json", "p04-def-ve-return"],
    sure: 45,
    zorluk: 3,
    giris: [
      bolum(
        "Kalıp ve ondan çıkan nesneler",
        'class bir kalıp tanımlar. Hesap("Ada", 100) yazınca yeni bir nesne oluşur ve __init__ çalışıp ilk değerleri nesneye yazar. Her nesnenin değerleri kendisinindir.',
        `
        class Hesap:
            def __init__(self, sahip, bakiye=0):
                self.sahip = sahip
                self.bakiye = bakiye

        a = Hesap("Ada", 100)
        b = Hesap("Can")
        a.bakiye += 50
        print(a.sahip, a.bakiye)
        print(b.sahip, b.bakiye)
        `,
        `
        Ada 150
        Can 0
        `,
      ),
      bolum(
        "Yöntem ve self",
        "Sınıfın içindeki fonksiyona yöntem denir. a.cek(30) yazınca Python a'yı ilk parametreye, yani self'e verir. Yöntem hangi nesne için çağrıldığını böyle bilir.",
        `
        class Hesap:
            def __init__(self, sahip, bakiye=0):
                self.sahip = sahip
                self.bakiye = bakiye

            def cek(self, tutar):
                if tutar > self.bakiye:
                    raise ValueError("Bakiye yetersiz")
                self.bakiye -= tutar
                return self.bakiye

        h = Hesap("Ada", 100)
        print(h.cek(30))
        print(Hesap.cek(h, 20))
        `,
        `
        70
        50
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Yerel ad ile nesne alanı ayrıdır",
        "Yöntemde yalnız bakiye yazarsan yerel bir ad olur ve yöntem bitince kaybolur. Nesnede kalması gereken değer self. ile yazılır.",
        `
        class Kutu:
            def __init__(self):
                self.n = 0

            def yanlis(self):
                n = 5

            def dogru(self):
                self.n = 5

        k = Kutu()
        k.yanlis()
        print(k.n)
        k.dogru()
        print(k.n)
        `,
        `
        0
        5
        `,
      ),
      bolum(
        "self unutulursa",
        "Python nesneyi yine de gönderir; karşılayacak parametre yoksa sayı uyuşmaz. İletideki “1 was given” şaşırtıcıdır çünkü sen değer vermemişsindir: verilen, nesnenin kendisidir.",
        `
        class Zil:
            def cal():
                print("zırr")

        Zil().cal()
        `,
        undefined,
        {
          hata: "TypeError: Zil.cal() takes 0 positional arguments but 1 was given",
        },
      ),
      bolum(
        "Ne zaman sınıf yazılır?",
        "Yalnız birkaç değer bir arada taşınacaksa sözlük ya da ileride göreceğin veri sınıfı yeter. Değerler birlikte değişiyor ve uyması gereken kurallar varsa sınıf yerindedir. Tek yöntemi olan sınıf çoğu zaman bir fonksiyondur.",
      ),
    ],
    terimler: [
      [
        "sınıf",
        "class",
        "Nesnelerin alanlarını ve yöntemlerini tanımlayan kalıp.",
      ],
      [
        "nesne",
        "object",
        "Sınıftan oluşturulan, kendi değerlerini taşıyan örnek.",
      ],
      [
        "yöntem",
        "method",
        "Sınıfın içinde tanımlanan ve nesne üzerinden çağrılan fonksiyon.",
      ],
      [
        "başlatıcı",
        "initializer",
        "Nesne oluşurken çalışıp ilk değerleri veren __init__ yöntemi.",
      ],
    ],
    hatalar: [
      [
        "self yazmadan alan kullanmak",
        "Ad yerel sayılır ya da NameError çıkar.",
        "self.bakiye yaz.",
      ],
      [
        "_init_ ya da __int__ yazmak",
        "Python başlatıcıyı tanımaz: Hesap('Ada') TypeError verir, Hesap() ise alanları olmayan bir nesne oluşturur.",
        "İki alt çizgi, init, iki alt çizgi.",
      ],
      [
        "h = Hesap",
        "Nesne değil sınıfın kendisi bağlanır.",
        "Ayraçla oluştur: Hesap('Ada').",
      ],
    ],
    gercek: [
      "Bir oyunda her düşman aynı sınıftandır ama can ve konumu ayrıdır; birine vurunca ötekiler etkilenmez.",
      "Kargo programında Gonderi nesnesi numarasını, durumunu ve “teslim et” kuralını birlikte taşır.",
    ],
    kavram: [
      {
        s: "a.cek(30) çağrısında self nedir?",
        d: "a nesnesi",
        y: {
          "Hesap sınıfı": "Sınıf kalıptır; self o anki nesnedir.",
          "30": "30, tutar parametresine gider.",
        },
        n: "Noktanın solundaki nesne ilk parametre olur.",
        i: "Hesap.cek(h, 20) yazımında h nereye gitti?",
      },
      {
        s: "__init__ ne zaman çalışır?",
        d: "Hesap(...) ile nesne oluşturulurken",
        y: {
          "class satırı okunurken": "O sırada yalnız sınıf tanımlanır.",
          "İlk yöntem çağrılınca": "Nesne kullanılmadan önce hazır olmalıdır.",
        },
        n: "Bu yüzden yanlış ilk değer burada reddedilebilir.",
        i: "İlk değerleri kim yazıyor?",
      },
      {
        s: "İki nesneden birinin alanı değişince öteki değişir mi?",
        d: "Hayır, self alanları nesneye özeldir",
        y: {
          "Evet, sınıf ortaktır":
            "Ortak olan yöntemlerdir; self alanları ayrıdır.",
          "Yalnız sayı alanları değişir": "Tür fark etmez.",
        },
        n: "a 150 olurken b 0 kaldı.",
        i: "İlk örneğin çıktısına bak.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          class S:
              def __init__(self, n):
                  self.n = n

              def art(self):
                  self.n += 1

          x = S(${a})
          y = S(${b})
          x.art()
          x.art()
          print(x.n, y.n)
          `,
          c: `${a + 2} ${b}`,
          n: "art yalnız x için çağrıldı.",
          i: "y'nin n'si değişti mi?",
          t: [[`${a + 2} ${b + 2}`, "Her nesnenin n'si ayrıdır."]],
        };
      },
      (r) => {
        const a = int(r, 2, 9);
        return {
          k: `
          class K:
              def __init__(self, a):
                  self.a = a

              def alan(self):
                  return self.a * self.a

          k = K(${a})
          k.a = ${a + 1}
          print(k.alan())
          `,
          c: `${(a + 1) ** 2}`,
          n: "alan çağrıldığı anda self.a'nın yeni değeri okunur.",
          i: "alan ne zaman hesaplanıyor?",
          t: [[`${a * a}`, "Sonuç başta hesaplanıp saklanmadı."]],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          class P:
              def __init__(self):
                  self.l = []

          a = P()
          b = a
          b.l.append(${n})
          print(len(a.l), a is b)
          `,
          c: "1 True",
          n: "b = a yeni nesne oluşturmaz; iki ad aynı nesneyi gösterir.",
          i: "P() kaç kez çağrıldı?",
          t: [["0 False", "Yeni nesne ancak P() ile oluşur."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Başlatıcıyı ve alanı yaz.",
        k: `
        class Kedi:
            def ___(self, ad):
                ___.ad = ad

        print(Kedi("Duman").ad)
        `,
        a: [["__init__"], ["self"]],
        c: "Duman",
        n: "__init__ ilk değeri self üzerinden nesneye yazar.",
        i: "İki alt çizgili başlatıcı; nesnenin kendisi.",
      },
      {
        s: "Yöntem nesnenin puanını artırsın.",
        k: `
        class Oyuncu:
            def __init__(self):
                self.puan = 0

            def kazan(___, n):
                self.puan ___ n

        o = Oyuncu()
        o.kazan(5)
        o.kazan(3)
        print(o.puan)
        `,
        a: [["self"], ["+="]],
        c: "8",
        n: "Yöntemin ilk parametresi nesnedir; += eski değere ekler.",
        i: "İlk parametre her zaman odur.",
        t: [[1, ["="], "Yalnız son kazanılan kalır: 3."]],
      },
      {
        s: "Nesne oluştur ve yöntemini çağır.",
        k: `
        class Selam:
            def ver(self, ad):
                return "Merhaba " + ad

        s = Selam___
        print(s___ver("Ece"))
        `,
        a: [["()"], ["."]],
        c: "Merhaba Ece",
        n: "Ayraç nesneyi oluşturur, nokta yöntemine ulaşır.",
        i: "Sınıfı çağır, sonra içindekine ulaş.",
      },
    ],
    kaynaklar: [
      egitmen("classes.html", "Sınıflar"),
      belge("reference/datamodel.html", "Veri modeli"),
    ],
  }),
  ders("p08-sinif-duzeyi", {
    neden:
      "Bazı bilgiler tek tek nesnelere değil türün tamamına aittir: vergi oranı, üretilen nesne sayısı, metinden nesne kurma yolu gibi.",
    nerede: "Ortak ayarlarda, sayaçlarda, dosyadan nesne oluştururken.",
    hedefler: [
      "Sınıf alanı ile nesne alanını ayırır.",
      "Değişebilir sınıf alanı tuzağını tanır.",
      "classmethod ve staticmethod'u yerinde kullanır.",
    ],
    on: ["p08-sinif-ve-nesne"],
    sure: 35,
    zorluk: 4,
    giris: [
      bolum(
        "Ortak alan",
        "Yöntemlerin dışında yazılan alan sınıfındır ve bütün nesneler onu görür. Nesne üzerinden atama yaparsan ortak alan değişmez; o nesnede aynı adlı yeni bir alan oluşur.",
        `
        class Urun:
            kdv = 0.2

            def __init__(self, fiyat):
                self.fiyat = fiyat

        a, b = Urun(100), Urun(50)
        a.kdv = 0.1
        print(a.kdv, b.kdv)
        Urun.kdv = 0.25
        print(a.kdv, b.kdv)
        `,
        `
        0.1 0.2
        0.1 0.25
        `,
      ),
      bolum(
        "Paylaşılan liste tuzağı",
        "Sınıf düzeyindeki liste tektir. append listeyi değiştirdiği için bütün nesneler etkilenir. Nesneye özel liste __init__ içinde kurulur.",
        `
        class Sinif:
            ogrenciler = []

            def ekle(self, ad):
                self.ogrenciler.append(ad)

        x, y = Sinif(), Sinif()
        x.ekle("Ada")
        y.ekle("Can")
        print(x.ogrenciler)
        `,
        "['Ada', 'Can']",
      ),
    ],
    ayrinti: [
      bolum(
        "classmethod: başka yoldan oluşturmak",
        "@classmethod ile işaretlenen yöntemin ilk parametresi nesne değil sınıftır. En sık kullanımı, metin ya da sözlük gibi başka bir kaynaktan nesne kurmaktır.",
        `
        class Kisi:
            def __init__(self, ad, yas):
                self.ad, self.yas = ad, yas

            @classmethod
            def satirdan(cls, satir):
                ad, yas = satir.split(";")
                return cls(ad, int(yas))

        k = Kisi.satirdan("Ada;17")
        print(k.ad, k.yas + 1)
        `,
        "Ada 18",
      ),
      bolum(
        "staticmethod: yalnız yakın durduğu için",
        "Ne nesneye ne sınıfa ihtiyaç duyan ama konusu bu sınıf olan yardımcı, @staticmethod ile yazılır. Emin değilsen onu sınıf dışında sıradan bir fonksiyon yap.",
        `
        class Sicaklik:
            @staticmethod
            def fahrenheit(c):
                return c * 9 / 5 + 32

        print(Sicaklik.fahrenheit(100))
        `,
        "212.0",
      ),
    ],
    terimler: [
      [
        "sınıf alanı",
        "class attribute",
        "Sınıfta bir kez duran, bütün nesnelerin gördüğü alan.",
      ],
      [
        "nesne alanı",
        "instance attribute",
        "self ile yazılan, yalnız o nesnede duran alan.",
      ],
      [
        "bezeyici",
        "decorator",
        "Fonksiyonun üstüne @ ile yazılıp ona ek davranış veren ad.",
      ],
    ],
    hatalar: [
      [
        "Sınıf düzeyinde boş liste tutmak",
        "Bütün nesneler aynı listeye yazar.",
        "self.ogrenciler = [] satırını __init__ içine koy.",
      ],
      [
        "Ortak alanı self üzerinden değiştirmek",
        "Yalnız o nesnede yeni alan oluşur.",
        "Urun.kdv = … yaz.",
      ],
      [
        "classmethod'da sınıf adını sabit yazmak",
        "Alt sınıf kendi türünü üretemez.",
        "cls(...) kullan.",
      ],
    ],
    gercek: [
      "Mağazada KDV oranı değişince tek satır güncellenir; bütün ürünler yeni oranı görür.",
      "Dosyadan okunan her satır Kisi.satirdan ile nesneye çevrilir; ayrıştırma kuralı tek yerde durur.",
    ],
    kavram: [
      {
        s: "a.kdv = 0.1 yazınca Urun.kdv değişir mi?",
        d: "Hayır, a'da ayrı alan oluşur",
        y: {
          "Evet, alan ortaktır":
            "Atama her zaman noktanın solundaki nesneye yapılır.",
          "Hata çıkar": "Python yeni alan eklemeye izin verir.",
        },
        n: "Okurken önce nesneye, sonra sınıfa bakılır.",
        i: "b'nin kdv'si ne yazdı?",
      },
      {
        s: "Sınıf düzeyindeki listeye self.l.append(x) yazınca neden herkes etkilenir?",
        d: "append atama yapmaz, ortak listeyi değiştirir",
        y: {
          "append yeni liste oluşturur":
            "Yeni liste oluşsaydı ötekiler etkilenmezdi.",
          "self sınıfı gösterdiği için":
            "self nesnedir; ama listesi olmadığından sınıfınki bulunur.",
        },
        n: "Okunan liste sınıftakidir.",
        i: "Kaç liste var?",
      },
      {
        s: "classmethod'un ilk parametresi nedir?",
        d: "Sınıfın kendisi",
        y: {
          Nesne: "O, sıradan yöntemde öyledir.",
          "Hiçbir şey": "Hiçbir şey almayan staticmethod'dur.",
        },
        n: "Adı alışkanlıkla cls yazılır.",
        i: "return cls(...) ne üretti?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 5);
        return {
          k: `
          class S:
              adet = 0

              def __init__(self):
                  S.adet += 1

          for _ in range(${n}):
              S()
          print(S.adet)
          `,
          c: `${n}`,
          n: "Her oluşturma sınıftaki tek sayacı artırır.",
          i: "adet kaç yerde duruyor?",
          t: [["1", "Sayaç nesneye değil sınıfa ait."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 5), int(r, 6, 9)];
        return {
          k: `
          class A:
              x = ${a}

          p, q = A(), A()
          p.x = ${b}
          A.x = 0
          print(p.x, q.x)
          `,
          c: `${b} 0`,
          n: "p'nin kendi x'i var; q sınıftakini okur.",
          i: "q'da x alanı oluştu mu?",
          t: [
            ["0 0", "p.x nesne alanıdır, sınıf değişince değişmez."],
            [`${b} ${a}`, "q her okuyuşta sınıfa bakar."],
          ],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          class D:
              l = []

          a, b = D(), D()
          a.l.append(${n})
          b.l = [0]
          print(a.l, b.l, D.l)
          `,
          c: `[${n}] [0] [${n}]`,
          n: "append ortak listeyi değiştirir; atama yalnız b'ye yeni alan verir.",
          i: "append ile = farklı iş yapar.",
          t: [[`[${n}] [0] []`, "a.l ile D.l aynı listedir."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Metinden nesne kuran yöntemi tamamla.",
        k: `
        class Nokta:
            def __init__(self, x, y):
                self.x, self.y = x, y

            @___
            def metinden(cls, m):
                x, y = m.split(",")
                return ___(int(x), int(y))

        print(Nokta.metinden("3,4").y)
        `,
        a: [["classmethod"], ["cls", "Nokta"]],
        c: "4",
        n: "classmethod sınıfı cls olarak verir.",
        i: "İlk parametrenin adı ipucu.",
        t: [[0, ["staticmethod"], "cls yerine metin gider, m boş kalır."]],
      },
      {
        s: "Her nesnenin kendi listesi olsun.",
        k: `
        class Sepet:
            def __init__(self):
                ___.urunler = ___

        a, b = Sepet(), Sepet()
        a.urunler.append("su")
        print(len(a.urunler), len(b.urunler))
        `,
        a: [["self"], ["[]", "list()"]],
        c: "1 0",
        n: "Liste her oluşturmada yeniden kurulur.",
        i: "Sınıfa değil nesneye yaz.",
        t: [
          [0, ["Sepet"], "Alan sınıfa yazılır; iki sepet aynı listeyi görür."],
        ],
      },
      {
        s: "Ortak oranı herkes için değiştir.",
        k: `
        class U:
            kdv = 10

        a = U()
        ___.kdv = 20
        print(a.kdv, U().kdv)
        `,
        a: [["U"]],
        c: "20 20",
        n: "Sınıf üzerinden atama ortak alanı değiştirir.",
        i: "Noktanın solunda sınıf mı, nesne mi?",
        t: [[0, ["a"], "Yalnız a değişir: 20 10."]],
      },
    ],
    kaynaklar: [
      egitmen(
        "classes.html#class-and-instance-variables",
        "Sınıf ve nesne alanları",
      ),
      kitaplik("functions.html#classmethod", "classmethod"),
    ],
  }),
  ders("p08-ozel-yontemler", {
    neden:
      "Nesneyi yazdırınca <Hesap object at 0x…> görmek işe yaramaz. Özel yöntemler, kendi türünün print, ==, len ve + ile doğal çalışmasını sağlar.",
    nerede: "Ekrana yazılan, karşılaştırılan ya da toplanan her kendi türünde.",
    hedefler: [
      "__str__ ve __repr__ yazar, farklarını açıklar.",
      "__eq__ ile değerce eşitliği tanımlar.",
      "__len__, __add__ ve __contains__ ile hazır işlemleri destekler.",
    ],
    on: ["p08-sinif-duzeyi"],
    sure: 40,
    zorluk: 4,
    giris: [
      bolum(
        "Nesnenin yazıya dönüşmesi",
        "print, __str__ yöntemini çağırır: kullanıcı için yazılır. Liste içinde ve hata ararken __repr__ görünür: geliştirici için, nesneyi yeniden kurmaya yetecek kadar açık yazılır. Yalnız birini yazacaksan __repr__ yaz; __str__ yoksa o kullanılır.",
        `
        class Nokta:
            def __init__(self, x, y):
                self.x, self.y = x, y

            def __repr__(self):
                return f"Nokta({self.x}, {self.y})"

            def __str__(self):
                return f"({self.x}, {self.y})"

        n = Nokta(3, 4)
        print(n)
        print([n])
        `,
        `
        (3, 4)
        [Nokta(3, 4)]
        `,
      ),
      bolum(
        "Eşit olmak ne demek?",
        "Sen tanımlamazsan iki ayrı nesne, içleri aynı olsa bile eşit sayılmaz. __eq__ hangi alanların karşılaştırılacağını söyler.",
        `
        class Para:
            def __init__(self, kurus):
                self.kurus = kurus

            def __eq__(self, o):
                return isinstance(o, Para) and self.kurus == o.kurus

        a, b = Para(500), Para(500)
        print(a == b, a is b)
        print(a == 500)
        `,
        `
        True False
        False
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "İşlem işaretlerini desteklemek",
        "a + b yazınca Python a.__add__(b) çağırır. Yöntem yeni nesne döndürmeli, a'yı değiştirmemelidir. Bilmediği türle karşılaşırsa NotImplemented döndürür; Python uygun hatayı kendisi çıkarır.",
        `
        class Para:
            def __init__(self, kurus):
                self.kurus = kurus

            def __add__(self, o):
                if not isinstance(o, Para):
                    return NotImplemented
                return Para(self.kurus + o.kurus)

            def __repr__(self):
                return f"{self.kurus / 100:.2f} TL"

        print(Para(150) + Para(275))
        print(sum([Para(100), Para(50)], Para(0)))
        `,
        `
        4.25 TL
        1.50 TL
        `,
      ),
      bolum(
        "Topluluk gibi davranmak",
        "__len__ len için, __contains__ in için, __iter__ for için çalışır. İçteki listeye yönlendirmek çoğu zaman yeter.",
        `
        class Sepet:
            def __init__(self, *u):
                self._u = list(u)

            def __len__(self):
                return len(self._u)

            def __contains__(self, ad):
                return ad in self._u

            def __iter__(self):
                return iter(self._u)

        s = Sepet("çay", "su")
        print(len(s), "su" in s, [x.upper() for x in s])
        print(bool(Sepet()))
        `,
        `
        2 True ['ÇAY', 'SU']
        False
        `,
      ),
      bolum(
        "Dikkat: eşitlik ve küme",
        "__eq__ yazınca nesne kümeye konamaz ve sözlük anahtarı olamaz; çünkü eşit nesnelerin özet değeri de eşit olmalıdır. Değişmeyen türlerde __hash__ da yazılır ya da ileride göreceğin frozen veri sınıfı kullanılır.",
        `
        class E:
            def __eq__(self, o):
                return True

        {E()}
        `,
        undefined,
        { hata: "TypeError: unhashable type: 'E'" },
      ),
    ],
    terimler: [
      [
        "özel yöntem",
        "special method",
        "İki alt çizgiyle başlayıp biten, Python'un kendiliğinden çağırdığı yöntem.",
      ],
      [
        "işlem yükleme",
        "operator overloading",
        "Kendi türün için + ya da == gibi işaretlere anlam vermek.",
      ],
      [
        "özet değeri",
        "hash",
        "Nesneyi küme ve sözlükte hızla bulmaya yarayan sayı.",
      ],
    ],
    hatalar: [
      [
        "__str__ içinde print yazmak",
        "None döner; TypeError çıkar.",
        "Metni return ile döndür.",
      ],
      [
        "__add__ içinde self'i değiştirmek",
        "a + b yazan a'nın değişmesini beklemez.",
        "Yeni nesne döndür.",
      ],
      [
        "__eq__'te tür denetimi yapmamak",
        "Başka türle karşılaştırınca AttributeError çıkar.",
        "Önce isinstance ile bak.",
      ],
    ],
    gercek: [
      "Para türü farklı birimlerin toplanmasını reddeder; 100 TL + 5 USD hatası hesap defterine ulaşmadan yakalanır.",
      "Günlük kaydında Siparis(17, 'hazır') görmek, bellek adresi görmekten çok daha hızlı yol gösterir.",
    ],
    kavram: [
      {
        s: "print([n]) neden __repr__ kullanır?",
        d: "Topluluklar içindekileri __repr__ ile gösterir",
        y: {
          "__str__ yazılmadığı için":
            "Yazılmış olsa da liste __repr__ kullanır.",
          "Liste metne çevrilemediği için":
            "Liste çevrilir; öğelerini böyle yazar.",
        },
        n: "Metin listesinin tırnaklı görünmesinin nedeni de budur.",
        i: "print(['a']) ne yazar?",
      },
      {
        s: "__eq__ yazılmayan sınıfta iki ayrı nesne ne zaman eşittir?",
        d: "Hiçbir zaman; yalnız kendisine eşittir",
        y: {
          "Alanları aynıysa": "Bunu sen __eq__ ile söylersin.",
          "Aynı sınıftansa": "Tür aynı olsa da nesneler ayrıdır.",
        },
        n: "Varsayılan eşitlik kimlik karşılaştırmasıdır.",
        i: "is ile aynı davranır.",
      },
      {
        s: "Boş Sepet neden koşulda yanlış sayılır?",
        d: "__len__ 0 döndürdüğü için",
        y: {
          "Nesneler hep yanlıştır": "__len__ ve __bool__ yoksa nesne doğrudur.",
          "in desteklediği için": "__contains__ doğruluğu etkilemez.",
        },
        n: "bool önce __bool__, sonra __len__ arar.",
        i: "Boş liste nasıl davranır?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          class T:
              def __init__(self, n):
                  self.n = n

              def __repr__(self):
                  return f"T{self.n}"

          print(T(${n}), [T(${n})])
          `,
          c: `T${n} [T${n}]`,
          n: "__str__ yoksa print de __repr__ kullanır.",
          i: "İkisi de aynı yöntemi mi çağırıyor?",
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          class V:
              def __init__(self, x):
                  self.x = x

              def __add__(self, o):
                  return V(self.x + o.x)

          a, b = V(${a}), V(${b})
          c = a + b
          print(c.x, a.x)
          `,
          c: `${a + b} ${a}`,
          n: "Toplama yeni nesne üretir; a aynı kalır.",
          i: "__add__ self'i değiştiriyor mu?",
          t: [[`${a + b} ${a + b}`, "a'nın x alanına atama yapılmıyor."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 10, 19)];
        return {
          k: `
          class U:
              def __init__(self, kod, fiyat):
                  self.kod, self.fiyat = kod, fiyat

              def __eq__(self, o):
                  return self.kod == o.kod

          print(U("K1", ${a}) == U("K1", ${b}))
          print(U("K1", ${a}) != U("K2", ${a}))
          `,
          c: "True\nTrue",
          n: "Eşitlik yalnız koda bakar; != işareti __eq__ sonucunun tersini alır.",
          i: "Fiyat karşılaştırılıyor mu?",
          t: [["False\nTrue", "Fiyatın farklı olması eşitliği bozmaz."]],
        };
      },
    ],
    bosluk: [
      {
        s: "print nesneyi okunur yazsın.",
        k: `
        class Kitap:
            def __init__(self, ad):
                self.ad = ad

            def ___(self):
                ___ f"Kitap: {self.ad}"

        print(Kitap("Nutuk"))
        `,
        a: [["__str__", "__repr__"], ["return"]],
        c: "Kitap: Nutuk",
        n: "Yöntem metni döndürür, yazma işini print yapar.",
        i: "str + alt çizgiler; print değil dönüş.",
        t: [[1, ["print", "yield"], "Yöntem metin döndürmelidir."]],
      },
      {
        s: "len desteği ver.",
        k: `
        class Takim:
            def __init__(self, *a):
                self.a = a

            def ___(self):
                return len(self.a)

        print(len(Takim("x", "y", "z")))
        `,
        a: [["__len__"]],
        c: "3",
        n: "len(t), t.__len__() çağrısıdır.",
        i: "Fonksiyon adı, iki alt çizgi arasında.",
      },
      {
        s: "Aynı değerli nesneler eşit sayılsın.",
        k: `
        class R:
            def __init__(self, k):
                self.k = k

            def ___(self, o):
                return self.k == ___.k

        print(R(5) == R(5), R(5) == R(6))
        `,
        a: [["__eq__"], ["o"]],
        c: "True False",
        n: "eq, equal sözcüğünden gelir; o karşılaştırılan nesnedir.",
        i: "equal; ikinci nesne.",
        t: [[1, ["self"], "Nesne kendisiyle karşılaştırılır; her zaman True."]],
      },
    ],
    kaynaklar: [
      belge(
        "reference/datamodel.html#special-method-names",
        "Özel yöntem adları",
      ),
    ],
  }),
  ders("p08-kapsulleme", {
    neden:
      "Bakiyeyi dışarıdan eksiye çekebilen program er geç yanlış sonuç üretir. Kapsülleme, nesnenin kuralını nesnenin içinde korur.",
    nerede: "Kuralı olan her alanda: yaş, stok, sıcaklık, hesap bakiyesi.",
    hedefler: [
      "Alt çizginin anlamını ve sınırını bilir.",
      "@property ile hesaplanan ve denetlenen alan yazar.",
      "Python'da neden her alana get/set yazılmadığını açıklar.",
    ],
    on: ["p08-ozel-yontemler"],
    sure: 35,
    zorluk: 4,
    giris: [
      bolum(
        "Alt çizgi: “bu iç iştir”",
        "Python alanı zorla gizlemez. Başa konan tek alt çizgi okuyana “dışarıdan dokunma, yarın değişebilir” der. Sınıfı kullanan kişi açık yöntemleri çağırır.",
        `
        class Sayac:
            def __init__(self):
                self._n = 0

            def bas(self):
                self._n += 1
                return self._n

        s = Sayac()
        s.bas()
        print(s.bas())
        `,
        "2",
      ),
      bolum(
        "property: alan gibi okunan yöntem",
        "@property ile yazılan yöntem ayraçsız okunur. Değer her okunduğunda hesaplanır; böylece toplam ile kalemler hiç uyuşmazlığa düşmez.",
        `
        class Dikdortgen:
            def __init__(self, en, boy):
                self.en, self.boy = en, boy

            @property
            def alan(self):
                return self.en * self.boy

        d = Dikdortgen(3, 4)
        print(d.alan)
        d.en = 10
        print(d.alan)
        `,
        `
        12
        40
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Atamayı denetlemek",
        "setter, d.sicaklik = 500 gibi bir atamada çalışır ve değeri kabul eder ya da reddeder. Değerin kendisi alt çizgili alanda durur; aynı adı kullanırsan yöntem kendisini çağırır ve durmaz.",
        `
        class Termostat:
            def __init__(self, derece):
                self.derece = derece

            @property
            def derece(self):
                return self._derece

            @derece.setter
            def derece(self, d):
                if not 5 <= d <= 30:
                    raise ValueError("5 ile 30 arasında olmalı")
                self._derece = d

        t = Termostat(20)
        try:
            t.derece = 80
        except ValueError as e:
            print(e)
        print(t.derece)
        `,
        `
        5 ile 30 arasında olmalı
        20
        `,
      ),
      bolum(
        "Yalnız okunan alan",
        "setter yazılmayan property'ye atama yapılamaz.",
        `
        class Kare:
            def __init__(self, a):
                self.a = a

            @property
            def cevre(self):
                return 4 * self.a

        Kare(2).cevre = 10
        `,
        undefined,
        {
          hata: "AttributeError: property 'cevre' of 'Kare' object has no setter",
        },
      ),
      bolum(
        "Önce düz alan yaz",
        "Kural yoksa self.ad yeterlidir. Sonradan denetim gerekirse alanı property'ye çevirirsin ve sınıfı kullanan kod değişmez. Bu yüzden Python'da baştan ad_al ve ad_ver yöntemleri yazılmaz.",
      ),
    ],
    terimler: [
      [
        "kapsülleme",
        "encapsulation",
        "Verinin yalnız kendi kurallarını koruyan yollarla değiştirilmesi.",
      ],
      [
        "özellik",
        "property",
        "Alan gibi okunup yazılan, arkada yöntem çalıştıran üye.",
      ],
      [
        "değişmez kural",
        "invariant",
        "Nesne yaşadığı sürece hep doğru kalması gereken koşul.",
      ],
    ],
    hatalar: [
      [
        "setter içinde self.derece = d",
        "setter kendisini yeniden çağırır; RecursionError çıkar.",
        "self._derece = d yaz.",
      ],
      [
        "property'yi ayraçla çağırmak: d.alan()",
        "Dönen sayı çağrılamaz; TypeError çıkar.",
        "d.alan yaz.",
      ],
      [
        "Alt çizgili alanı dışarıdan değiştirmek",
        "Denetim atlanır, kural bozulur.",
        "Açık yöntemi ya da property'yi kullan.",
      ],
    ],
    gercek: [
      "Stok nesnesi eksiye düşmeyi reddeder; hangi ekran çağırırsa çağırsın kural aynıdır.",
      "Faturada toplam alanı property'dir: kalem silinince toplam kendiliğinden doğru kalır.",
    ],
    kavram: [
      {
        s: "_n alanına dışarıdan ulaşılabilir mi?",
        d: "Evet, ama ulaşmaman istenir",
        y: {
          "Hayır, hata çıkar": "Tek alt çizgi yasak değil, anlaşmadır.",
          "Yalnız okunabilir": "Yazılabilir de; kuralı koruyan disiplindir.",
        },
        n: "Python okuyana güvenir.",
        i: "Alt çizgi bir kilit mi, uyarı mı?",
      },
      {
        s: "alan property iken en değişince d.alan neden doğru kalır?",
        d: "Her okumada yeniden hesaplandığı için",
        y: {
          "en değişince Python alanı günceller":
            "Saklanan bir alan değeri yoktur.",
          "Kalmaz, elle güncellenir": "Çıktı 40 oldu; elle bir şey yapılmadı.",
        },
        n: "Saklanan değer olmadığından eskimez.",
        i: "return satırı ne zaman çalışıyor?",
      },
      {
        s: "Setter reddedince eski değer ne olur?",
        d: "Aynı kalır",
        y: {
          "None olur": "raise, atama satırına gelmeden çalışır.",
          "Yeni değer yazılır": "Atama satırı çalışmadı.",
        },
        n: "Nesne hiçbir an geçersiz duruma düşmez.",
        i: "Son print ne yazdı?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 2, 6), int(r, 7, 9)];
        return {
          k: `
          class F:
              def __init__(self, n):
                  self.n = n

              @property
              def iki(self):
                  return self.n * 2

          f = F(${a})
          x = f.iki
          f.n = ${b}
          print(x, f.iki)
          `,
          c: `${a * 2} ${b * 2}`,
          n: "x eski sonucu tuttu; f.iki yeniden hesaplandı.",
          i: "x bir sayı mı, hesap mı?",
          t: [[`${b * 2} ${b * 2}`, "x okunduğu andaki sayıdır."]],
        };
      },
      (r) => {
        const n = int(r, 11, 40);
        return {
          k: `
          class S:
              def __init__(self):
                  self._v = 1

              @property
              def v(self):
                  return self._v

              @v.setter
              def v(self, y):
                  self._v = min(y, 10)

          s = S()
          s.v = ${n}
          print(s.v)
          `,
          c: "10",
          n: "Setter değeri 10 ile sınırlar.",
          i: "Atama hangi yöntemi çalıştırır?",
          t: [[`${n}`, "Atama doğrudan alana değil setter'a gider."]],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          class K:
              @property
              def a(self):
                  return ${n}

          try:
              K().a = 0
          except AttributeError:
              print("yazılamaz")
          print(K().a)
          `,
          c: `yazılamaz\n${n}`,
          n: "Setter olmadığı için atama reddedilir.",
          i: "@a.setter var mı?",
          t: [["0", "Yalnız okunan özelliğe yazılamaz."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Tam adı alan gibi okut.",
        k: `
        class Kisi:
            def __init__(self, a, s):
                self.a, self.s = a, s

            @___
            def tam(self):
                return self.a + " " + self.s

        print(Kisi("Ada", "Ak").tam)
        `,
        a: [["property"]],
        c: "Ada Ak",
        n: "property yöntemi ayraçsız okunur yapar.",
        i: "“Özellik” sözcüğü.",
      },
      {
        s: "Eksi değeri reddeden atamayı yaz.",
        k: `
        class Stok:
            def __init__(self, n):
                self.n = n

            @property
            def n(self):
                return self._n

            @n.___
            def n(self, y):
                if y < 0:
                    raise ValueError("eksi stok")
                self.___ = y

        s = Stok(3)
        s.n = 1
        print(s.n)
        `,
        a: [["setter"], ["_n"]],
        c: "1",
        n: "Değer alt çizgili alanda saklanır.",
        i: "Atayan; saklanan alanın adı.",
        t: [[1, ["n"], "Setter kendisini çağırır, durmaz."]],
      },
      {
        s: "Özelliği doğru oku.",
        k: `
        class D:
            r = 2

            @property
            def cap(self):
                return self.r * 2

        print(D()___)
        `,
        a: [[".cap"]],
        c: "4",
        n: "property ayraçsız okunur.",
        i: "Yöntem gibi mi, alan gibi mi?",
        t: [[0, [".cap()"], "Sayı çağrılamaz; TypeError çıkar."]],
      },
    ],
    kaynaklar: [
      kitaplik("functions.html#property", "property"),
      egitmen("classes.html#private-variables", "İç alanlar"),
    ],
  }),
  ders("p08-kalitim", {
    neden:
      "Kısa sınavın, yazılının ve ödevin ortak yanları vardır; puan hesabı farklıdır. Kalıtım, ortak olanı bir kez yazıp farkı ayrı tutmayı sağlar.",
    nerede:
      "Hata türlerinde, arayüz öğelerinde, birbirinin çeşidi olan nesnelerde.",
    hedefler: [
      "Alt sınıf yazar, super ile üst sınıfı başlatır.",
      "Aynı çağrının nesneye göre farklı çalışmasını kullanır.",
      "Kalıtım ile bileşim arasında seçim yapar.",
    ],
    on: ["p08-kapsulleme"],
    sure: 40,
    zorluk: 4,
    giris: [
      bolum(
        "Ortak olanı devral, farkı yaz",
        "class Kedi(Hayvan) satırı Kedi'nin bir Hayvan olduğunu söyler. Alt sınıf yöntemleri devralır; aynı adla yazdığı yöntem üsttekinin yerine geçer.",
        `
        class Hayvan:
            def __init__(self, ad):
                self.ad = ad

            def tanit(self):
                return f"{self.ad}: {self.ses()}"

            def ses(self):
                return "..."

        class Kedi(Hayvan):
            def ses(self):
                return "miyav"

        for h in [Hayvan("Bir şey"), Kedi("Duman")]:
            print(h.tanit())
        `,
        `
        Bir şey: ...
        Duman: miyav
        `,
      ),
      bolum(
        "super ile üsttekini çağır",
        "Alt sınıf kendi __init__ yöntemini yazarsa üstteki kendiliğinden çalışmaz. super().__init__(...) ortak alanları kurar, sonra alt sınıf kendininkini ekler.",
        `
        class Calisan:
            def __init__(self, ad, maas):
                self.ad, self.maas = ad, maas

            def yillik(self):
                return self.maas * 12

        class Satici(Calisan):
            def __init__(self, ad, maas, prim):
                super().__init__(ad, maas)
                self.prim = prim

            def yillik(self):
                return super().yillik() + self.prim

        print(Satici("Ece", 1000, 500).yillik())
        `,
        "12500",
      ),
    ],
    ayrinti: [
      bolum(
        "Çok biçimlilik",
        "Çağıran, nesnenin tam türünü sormaz; hepsinde aynı adlı yöntem olması yeter. Yeni tür eklemek için döngüyü değiştirmek gerekmez.",
        `
        class Kare:
            def __init__(self, a):
                self.a = a

            def alan(self):
                return self.a ** 2

        class Daire:
            def __init__(self, r):
                self.r = r

            def alan(self):
                return round(3.14 * self.r ** 2, 1)

        print([s.alan() for s in (Kare(3), Daire(2))])
        `,
        "[9, 12.6]",
      ),
      bolum(
        "Bu türden mi?",
        "isinstance alt sınıfları da kabul eder. type(x) == Hayvan yalnız tam türe bakar ve alt sınıfta yanlış çıkar.",
        `
        class A:
            pass

        class B(A):
            pass

        b = B()
        print(isinstance(b, A), type(b) == A)
        print([s.__name__ for s in B.__mro__])
        `,
        `
        True False
        ['B', 'A', 'object']
        `,
      ),
      bolum(
        "“Bir … dır” mı, “…sı var” mı?",
        "Kalıtım yalnız “Satıcı bir çalışandır” cümlesi doğruysa kullanılır. Araba bir motor değildir, motoru vardır; motor alanda tutulur. Buna bileşim denir ve kararsız kaldığında daha güvenli seçimdir.",
        `
        class Motor:
            def calistir(self):
                return "vınn"

        class Araba:
            def __init__(self):
                self.motor = Motor()

            def git(self):
                return self.motor.calistir()

        print(Araba().git())
        `,
        "vınn",
      ),
    ],
    terimler: [
      [
        "kalıtım",
        "inheritance",
        "Bir sınıfın başka sınıfın alan ve yöntemlerini devralması.",
      ],
      [
        "geçersiz kılma",
        "overriding",
        "Alt sınıfın üstteki yöntemi aynı adla yeniden yazması.",
      ],
      [
        "çok biçimlilik",
        "polymorphism",
        "Aynı çağrının nesnenin türüne göre farklı çalışması.",
      ],
      [
        "bileşim",
        "composition",
        "Nesnenin başka nesneleri alan olarak taşıması.",
      ],
    ],
    hatalar: [
      [
        "super().__init__ çağırmamak",
        "Üst sınıfın alanları oluşmaz; AttributeError çıkar.",
        "Alt __init__'in ilk satırında çağır.",
      ],
      [
        "Kod paylaşmak için kalıtım kullanmak",
        "Alt sınıf ilgisiz yöntemleri de taşır.",
        "Ortak işi fonksiyona ya da alana koy.",
      ],
      [
        "Uzun if tür == ... zinciri",
        "Her yeni tür için aynı zincir yeniden düzenlenir.",
        "Her sınıfa aynı adlı yöntem yaz.",
      ],
    ],
    gercek: [
      "Ödeme ekranı kart, havale ve kapıda ödemenin ode() yöntemini çağırır; yeni yöntem eklemek ekranı değiştirmez.",
      "requests gibi kitaplıklar bütün hatalarını tek üst türden çıkarır; istersen hepsini, istersen birini yakalarsın.",
    ],
    kavram: [
      {
        s: "Kedi'de tanit yazılmadı. Kedi('x').tanit() nasıl çalışır?",
        d: "Hayvan'dan devralınan tanit çalışır, ses Kedi'ninkidir",
        y: {
          "Hata çıkar": "Yöntem üst sınıfta aranır ve bulunur.",
          "Hayvan'ın ses'i çalışır":
            "self bir Kedi'dir; ses önce Kedi'de aranır.",
        },
        n: "Yöntem önce nesnenin sınıfında, bulunmazsa üst sınıfta aranır. Nesneye doğrudan atanmış aynı adlı bir değer varsa o öne geçer.",
        i: "self.ses() hangi sınıftan aranır?",
      },
      {
        s: "Kütüphane ve Kitap arasında hangi ilişki uygundur?",
        d: "Bileşim: kütüphanenin kitapları vardır",
        y: {
          "Kitap Kütüphane'den türer": "Kitap bir kütüphane değildir.",
          "Kütüphane Kitap'tan türer": "Kütüphane bir kitap değildir.",
        },
        n: "“Bir … dır” cümlesi kurulamıyorsa kalıtım yanlıştır.",
        i: "Cümleyi sesli kur.",
      },
      {
        s: "isinstance(b, A) neden True?",
        d: "B, A'dan türediği için",
        y: {
          "b'nin alanı olmadığı için": "Alanların etkisi yoktur.",
          "A boş olduğu için": "Dolu olsaydı da sonuç aynıydı.",
        },
        n: "Alt sınıf nesnesi üst türden de sayılır.",
        i: "class B(A) ne diyordu?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          class A:
              def f(self):
                  return ${n}

              def g(self):
                  return self.f() * 10

          class B(A):
              def f(self):
                  return ${n + 1}

          print(A().g(), B().g())
          `,
          c: `${n * 10} ${(n + 1) * 10}`,
          n: "g ortaktır ama self.f nesnenin sınıfından aranır.",
          i: "B nesnesinde self.f hangisi?",
          t: [[`${n * 10} ${n * 10}`, "B kendi f'ini kullanır."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          class U:
              def __init__(self):
                  self.x = ${a}

          class V(U):
              def __init__(self):
                  super().__init__()
                  self.y = ${b}

          v = V()
          print(v.x + v.y)
          `,
          c: `${a + b}`,
          n: "super üstteki alanı kurar, V kendininkini ekler.",
          i: "x'i kim oluşturdu?",
          t: [[`${b}`, "x de super sayesinde vardır."]],
        };
      },
      (r) => {
        const s = pick(r, ["tık", "bip", "vız"]);
        return {
          k: `
          class A:
              def ses(self):
                  return "${s}"

          class B(A):
              def ses(self):
                  return super().ses() + "!"

          class C(B):
              pass

          print(C().ses())
          `,
          c: `${s}!`,
          n: "C'de yok, B'dekine gidilir; o da A'nınkini çağırır.",
          i: "Aramayı C'den başlat.",
          t: [[s, "Önce B bulunur; A'ya B üzerinden ulaşılır."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Kare'yi Sekil'den türet, üst sınıfı başlat.",
        k: `
        class Sekil:
            def __init__(self, ad):
                self.ad = ad

        class Kare(___):
            def __init__(self, a):
                ___().__init__("kare")
                self.a = a

        k = Kare(3)
        print(k.ad, k.a)
        `,
        a: [["Sekil"], ["super"]],
        c: "kare 3",
        n: "Ayraçta üst sınıf yazılır; super ona ulaşır.",
        i: "Üst sınıfın adı; “üst” anlamına gelen fonksiyon.",
      },
      {
        s: "Alt türleri de kabul eden denetimi yaz.",
        k: `
        class H:
            pass

        class K(H):
            pass

        print(___(K(), H))
        `,
        a: [["isinstance"]],
        c: "True",
        n: "isinstance kalıtımı hesaba katar.",
        i: "“Örneği mi?”",
        t: [[0, ["issubclass"], "issubclass nesne değil sınıf ister."]],
      },
      {
        s: "Üstteki sonucu kullanıp artır.",
        k: `
        class A:
            def ucret(self):
                return 100

        class B(A):
            def ucret(self):
                return ___().ucret() + 20

        print(B().ucret())
        `,
        a: [["super", "A"]],
        c: "120",
        n: "super aynı nesneyle üst sınıfın yöntemine ulaşır. A() da burada aynı sonucu verir ama yeni bir nesne oluşturur; bu nesnenin alanlarını göremez.",
        i: "self yazarsan kendini çağırır.",
        t: [[0, ["B"], "Yöntem kendisini çağırır ve durmaz."]],
      },
    ],
    kaynaklar: [
      egitmen("classes.html#inheritance", "Kalıtım"),
      kitaplik("functions.html#super", "super"),
    ],
  }),
  ders("p08-veri-sinifi", {
    neden:
      "Yalnız değer taşıyan sınıflarda __init__, __repr__ ve __eq__ hep aynı biçimde yazılır. Veri sınıfı bunları alan listesinden kendisi üretir.",
    nerede:
      "Kayıtlarda, ayarlarda, dosyadan okunan satırları nesneye çevirirken.",
    hedefler: [
      "@dataclass ile kısa ve okunur tür tanımlar.",
      "Liste alanı için field(default_factory=...) kullanır.",
      "Sınıfları birlikte kullanarak küçük bir uygulama kurar.",
    ],
    on: ["p08-kalitim", "p07-json"],
    sure: 45,
    zorluk: 4,
    giris: [
      bolum(
        "Alanları yaz, gerisi gelsin",
        "Tür notları alanları belirtir. @dataclass bunlardan başlatıcı, okunur yazım ve değerce eşitlik üretir. Tür notu bilgi içindir; Python yanlış türde değer verilmesini engellemez.",
        `
        from dataclasses import dataclass

        @dataclass
        class Urun:
            ad: str
            fiyat: float
            adet: int = 1

        a = Urun("defter", 25.5)
        print(a)
        print(a == Urun("defter", 25.5, 1))
        `,
        `
        Urun(ad='defter', fiyat=25.5, adet=1)
        True
        `,
      ),
      bolum(
        "Liste alanı",
        "Varsayılan olarak [] yazmak bütün nesnelere aynı listeyi verirdi; Python buna izin vermez. default_factory her nesne için yeni liste oluşturur.",
        `
        from dataclasses import dataclass, field

        @dataclass
        class Sepet:
            sahip: str
            urunler: list = field(default_factory=list)

        a, b = Sepet("Ada"), Sepet("Can")
        a.urunler.append("su")
        print(a.urunler, b.urunler)
        `,
        "['su'] []",
      ),
    ],
    ayrinti: [
      bolum(
        "Yöntem ve denetim eklemek",
        "Veri sınıfı sıradan bir sınıftır; yöntem ve property yazılabilir. __post_init__ alanlar dolduktan sonra çalışır, denetim oraya konur.",
        `
        from dataclasses import dataclass

        @dataclass
        class Kalem:
            ad: str
            fiyat: float
            adet: int

            def __post_init__(self):
                if self.adet < 1:
                    raise ValueError("adet en az 1 olmalı")

            @property
            def tutar(self):
                return self.fiyat * self.adet

        print(Kalem("çay", 15, 3).tutar)
        `,
        "45",
      ),
      bolum(
        "Değişmeyen kayıt",
        "frozen=True alanlara sonradan atama yapılmasını engeller ve nesneyi sözlük anahtarı ya da küme öğesi olabilecek duruma getirir. Değiştirilmiş kopya için replace kullanılır.",
        `
        from dataclasses import dataclass, replace

        @dataclass(frozen=True)
        class Konum:
            x: int
            y: int

        k = Konum(1, 2)
        print(replace(k, y=9), k)
        print(len({Konum(1, 2), k}))
        `,
        `
        Konum(x=1, y=9) Konum(x=1, y=2)
        1
        `,
      ),
      bolum(
        "JSON'a kaydet, geri kur",
        "asdict nesneyi sözlüğe çevirir. Geri okurken ** işareti sözlüğü adlı parametrelere açar.",
        `
        import json
        from dataclasses import asdict, dataclass

        @dataclass
        class Not:
            ad: str
            puan: int

        metin = json.dumps([asdict(n) for n in [Not("Ada", 90), Not("Can", 70)]])
        geri = [Not(**d) for d in json.loads(metin)]
        print(geri[0])
        print(max(geri, key=lambda n: n.puan).ad)
        `,
        `
        Not(ad='Ada', puan=90)
        Ada
        `,
      ),
    ],
    terimler: [
      [
        "veri sınıfı",
        "data class",
        "Alan listesinden başlatıcı ve karşılaştırma üretilen sınıf.",
      ],
      [
        "tür notu",
        "type hint",
        "Değişkenin ya da alanın beklenen türünü belirten yazım.",
      ],
      [
        "donmuş nesne",
        "frozen object",
        "Oluştuktan sonra alanları değiştirilemeyen nesne.",
      ],
    ],
    hatalar: [
      [
        "urunler: list = []",
        "Veri sınıfında ValueError çıkar.",
        "field(default_factory=list) yaz.",
      ],
      [
        "Varsayılanlı alanı öne koymak",
        "Sonraki zorunlu alan TypeError verir.",
        "Zorunlu alanları önce yaz.",
      ],
      [
        "Tür notunun denetlediğini sanmak",
        "Urun(5, 'x') hata vermeden oluşur.",
        "Gerekiyorsa __post_init__ içinde denetle.",
      ],
    ],
    gercek: [
      "CSV'den gelen her satış bir Satis nesnesine dönüşür; kalan kod sütun adlarıyla değil alanlarla çalışır.",
      "Harita uygulaması konumları donmuş nesneyle tutar; aynı yer sözlükte tek anahtar olur.",
    ],
    kavram: [
      {
        s: "@dataclass hangisini kendiliğinden üretmez?",
        d: "Dosyaya kaydetme",
        y: {
          __init__: "Alanlardan başlatıcı üretilir.",
          __eq__: "Alan değerlerini karşılaştıran eşitlik üretilir.",
        },
        n: "Kaydetmek için asdict ile sözlüğe çevirirsin.",
        i: "print ve == çalıştı; ya kalan?",
      },
      {
        s: "default_factory=list neden ayraçsız yazılır?",
        d: "Her nesnede yeniden çağrılsın diye",
        y: {
          "Ayraç yazım hatasıdır":
            "Yazım geçerlidir ama fonksiyon yerine boş bir liste verilmiş olur; nesne oluşurken TypeError çıkar.",
          "Liste boş kalmasın diye": "Liste zaten boş başlar.",
        },
        n: "Fonksiyonun kendisi verilir, sonucu değil.",
        i: "key=len yazımını hatırla.",
      },
      {
        s: "frozen nesnede k.x = 5 ne yapar?",
        d: "Hata çıkarır",
        y: {
          "Yeni nesne oluşturur": "Onu replace yapar.",
          "Sessizce yok sayar": "FrozenInstanceError çıkar.",
        },
        n: "Değişmezlik böyle korunur.",
        i: "“Donmuş” ne demek?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          from dataclasses import dataclass

          @dataclass
          class P:
              x: int
              y: int = ${b}

          print(P(${a}))
          `,
          c: `P(x=${a}, y=${b})`,
          n: "Verilmeyen alan varsayılanı alır; yazım alan adlarını gösterir.",
          i: "Üretilen __repr__ nasıl yazıyordu?",
          t: [[`P(${a}, ${b})`, "Üretilen yazım alan adlarını da içerir."]],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          from dataclasses import dataclass

          @dataclass
          class A:
              n: int

          a, b = A(${n}), A(${n})
          print(a == b, a is b)
          b.n += 1
          print(a == b)
          `,
          c: "True False\nFalse",
          n: "Eşitlik değere bakar; nesneler yine de ayrıdır.",
          i: "Kaç nesne var?",
          t: [["False False\nFalse", "Veri sınıfı __eq__ üretir."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          from dataclasses import dataclass, asdict

          @dataclass
          class K:
              en: int
              boy: int

              def alan(self):
                  return self.en * self.boy

          k = K(**{"boy": ${a}, "en": ${b}})
          print(asdict(k), k.alan())
          `,
          c: `{'en': ${b}, 'boy': ${a}} ${a * b}`,
          n: "** adla eşleştirir; asdict tanım sırasını kullanır.",
          i: "Sözlüğün sırası mı, sınıfın sırası mı?",
          ...(a !== b
            ? {
                t: [
                  [
                    `{'en': ${a}, 'boy': ${b}} ${a * b}`,
                    "Eşleşme sırayla değil adla yapılır.",
                  ],
                ] as [string, string][],
              }
            : {}),
        };
      },
    ],
    bosluk: [
      {
        s: "Sınıfı veri sınıfına çevir.",
        k: `
        from dataclasses import dataclass

        @___
        class Renk:
            ad: ___

        print(Renk("mavi"))
        `,
        a: [["dataclass"], ["str"]],
        c: "Renk(ad='mavi')",
        n: "Bezeyici alanlardan başlatıcıyı üretir.",
        i: "İçe alınan ad; metin türü.",
      },
      {
        s: "Her nesneye ayrı liste ver.",
        k: `
        from dataclasses import dataclass, field

        @dataclass
        class G:
            l: list = field(___=list)

        a, b = G(), G()
        a.l.append(1)
        print(b.l)
        `,
        a: [["default_factory"]],
        c: "[]",
        n: "default_factory nesne oluşurken çağrılır.",
        i: "Varsayılan + üreten.",
        t: [
          [
            0,
            ["default"],
            "default ile list türünün kendisi verilir, liste oluşmaz.",
          ],
        ],
      },
      {
        s: "Sözlükten nesne kur.",
        k: `
        from dataclasses import dataclass

        @dataclass
        class K:
            ad: str
            yas: int

        print(K(___{"ad": "Ece", "yas": 16}).yas)
        `,
        a: [["**"]],
        c: "16",
        n: "** anahtarları parametre adı yapar.",
        i: "İki yıldız.",
        t: [
          [
            0,
            ["*"],
            "Tek yıldız değerleri değil anahtarları sırayla verir; yas 'yas' olur.",
          ],
        ],
      },
    ],
    kaynaklar: [
      kitaplik("dataclasses.html", "dataclasses"),
      kitaplik("typing.html", "Tür notları"),
    ],
  }),
);
