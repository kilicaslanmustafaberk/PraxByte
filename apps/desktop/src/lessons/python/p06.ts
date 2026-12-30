/** P06 Modüller ve hata yönetimi: kapsam, modül, standart kitaplık, hata türleri, kendi hatan. */
import {
  bolum,
  ders,
  dersler,
  egitmen,
  int,
  kitaplik,
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("p06-kapsam", {
    neden:
      "Program büyüdükçe aynı adı birden çok yerde kullanırsın. Python'un adı nerede aradığını bilmezsen “neden değişmedi?” sorusuna yanıt bulamazsın.",
    nerede:
      "Fonksiyonların birlikte çalıştığı her programda, sayaç ve ayar tutarken.",
    hedefler: [
      "Adın sırayla nerede arandığını açıklar.",
      "UnboundLocalError iletisinin nedenini bulur.",
      "global yerine değer döndürmeyi seçer; iç fonksiyonda nonlocal kullanır.",
    ],
    on: ["p05-ic-ice-veri", "p04-def-ve-return"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Ad önce içeride aranır",
        "Python bir adı okurken önce çalışan fonksiyona, sonra onu saran fonksiyona, sonra dosyanın düzeyine, en son hazır adlara bakar. İlk bulduğunu kullanır.",
        `
        oran = 0.2

        def vergi(tutar):
            return tutar * oran

        def indirimli(tutar):
            oran = 0.5
            return tutar * oran

        print(vergi(100), indirimli(100), oran)
        `,
        "20.0 50.0 0.2",
      ),
      bolum(
        "Atama adı yerel yapar",
        "Fonksiyonun herhangi bir yerinde atama yapılan ad, o fonksiyonun tamamında yerel sayılır. Bu yüzden dışarıdaki sayacı artırmak isteyen satır, henüz değeri olmayan yerel adı okumaya çalışır.",
        `
        sayac = 0

        def artir():
            sayac = sayac + 1

        artir()
        `,
        undefined,
        {
          hata: "UnboundLocalError: cannot access local variable 'sayac' where it is not associated with a value",
        },
      ),
    ],
    ayrinti: [
      bolum(
        "Önerilen çözüm: al ve döndür",
        "Fonksiyon değeri parametreyle alıp yenisini döndürürse neyin değiştiği çağrı satırında görünür. Test etmek de kolaylaşır.",
        `
        def artir(sayac):
            return sayac + 1

        sayac = 0
        sayac = artir(sayac)
        sayac = artir(sayac)
        print(sayac)
        `,
        "2",
      ),
      bolum(
        "global ne zaman?",
        "global sözcüğü atamayı dosya düzeyindeki ada yöneltir. Çalışır ama her fonksiyonun her değeri değiştirebildiği program zor izlenir. Yalnız okumak için global gerekmez.",
        `
        acilis = 0

        def kaydet():
            global acilis
            acilis += 1

        kaydet()
        kaydet()
        print(acilis)
        `,
        "2",
      ),
      bolum(
        "Değerini hatırlayan fonksiyon",
        "İçteki fonksiyon, onu saran fonksiyonun değişkenini iş bittikten sonra da görebilir. Buna kapanış denir. O değişkene atama yapmak için nonlocal yazılır.",
        `
        def sayac_kur():
            n = 0

            def sonraki():
                nonlocal n
                n += 1
                return n

            return sonraki

        bilet = sayac_kur()
        print(bilet(), bilet(), bilet())
        `,
        "1 2 3",
      ),
    ],
    terimler: [
      ["kapsam", "scope", "Bir adın geçerli olduğu program bölümü."],
      [
        "genel değişken",
        "global variable",
        "Dosya düzeyinde tanımlanan ve fonksiyonlardan okunabilen ad.",
      ],
      [
        "kapanış",
        "closure",
        "Kendisini saran fonksiyonun değişkenlerini hatırlayan iç fonksiyon.",
      ],
    ],
    hatalar: [
      [
        "Dışarıdaki sayacı fonksiyonda artırmak",
        "Atama adı yerel yapar; UnboundLocalError çıkar.",
        "Değeri parametreyle al, sonucu döndür.",
      ],
      [
        "Her şeyi global yapmak",
        "Değeri hangi fonksiyonun değiştirdiği izlenemez.",
        "Birlikte değişen değerleri sözlükte ya da sınıfta topla.",
      ],
      [
        "list ya da sum adlı değişken",
        "Hazır ad gizlenir; sonraki sum(...) çağrısı hata verir.",
        "toplam, liste gibi başka ad seç.",
      ],
    ],
    gercek: [
      "Bilet makinesi her basışta sıradaki numarayı verir; numara bir kapanışta ya da nesnede saklanır.",
      "Bir raporda vergi oranı yanlışlıkla fonksiyon içinde yeniden tanımlanınca yalnız o fonksiyon farklı hesap yapar.",
    ],
    kavram: [
      {
        s: "Fonksiyonda yalnız okunan, dışarıda tanımlı x için global gerekir mi?",
        d: "Hayır, okumak serbesttir",
        y: {
          "Evet, her zaman": "global yalnız atama için gerekir.",
          "Yalnız x sayıysa": "Tür fark etmez.",
        },
        n: "vergi fonksiyonu oran değerini global yazmadan okudu.",
        i: "İlk örnekte global var mıydı?",
      },
      {
        s: "Fonksiyonda print(x) ve sonraki satırda x = 5 var. Dışarıda da x var. Ne olur?",
        d: "print satırında UnboundLocalError çıkar",
        y: {
          "Dışarıdaki x yazılır":
            "Alttaki atama x'i bütün fonksiyonda yerel yapar.",
          "5 yazılır": "Atama print'ten sonra çalışır.",
        },
        n: "Bir adın yerel olup olmadığı fonksiyonun tamamına bakılarak belirlenir.",
        i: "Atamanın sırası değil, varlığı önemlidir.",
      },
      {
        s: "a = sayac_kur() ve b = sayac_kur() yazılırsa sayaçlar ortak mıdır?",
        d: "Hayır, her çağrı ayrı n oluşturur",
        y: {
          "Evet, n tektir": "n her sayac_kur çağrısında yeniden oluşur.",
          "Yalnız ilk çağrıda":
            "İlk çağrı da ikinci çağrı da kendi n değerini taşır.",
        },
        n: "Kapanış, oluşturulduğu çağrının değişkenini tutar.",
        i: "n = 0 satırı kaç kez çalışır?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 2, 9), int(r, 10, 20)];
        return {
          k: `
          x = ${a}

          def f():
              return x * 2

          x = ${b}
          print(f())
          `,
          c: `${b * 2}`,
          n: "x, fonksiyon çağrıldığı anda aranır; o sırada yeni değeri taşır.",
          i: "f hangi satırda çalışıyor?",
          t: [[`${a * 2}`, "Tanım anındaki değer saklanmaz."]],
        };
      },
      (r) => {
        const a = int(r, 2, 9);
        return {
          k: `
          def dis():
              n = ${a}

              def ic():
                  n = 0
                  return n

              ic()
              return n

          print(dis())
          `,
          c: `${a}`,
          n: "nonlocal yazılmadığı için içteki atama ayrı bir n oluşturur.",
          i: "İçteki n hangi n?",
          t: [["0", "Dıştaki n'yi değiştirmek için nonlocal gerekirdi."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 2, 6), int(r, 2, 6)];
        return {
          k: `
          def carpan(k):
              return lambda x: x * k

          kat = carpan(${a})
          print(kat(${b}) + kat(1))
          `,
          c: `${a * b + a}`,
          n: `kat, k'nin ${a} olduğunu hatırlar.`,
          i: "carpan çağrısından ne döner?",
          t: [[`${a * b + 1}`, "kat(1) de k ile çarpılır."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Dosya düzeyindeki toplamı fonksiyondan değiştir.",
        k: `
        toplam = 0

        def ekle(n):
            ___ toplam
            toplam += n

        ekle(4)
        ekle(5)
        print(toplam)
        `,
        a: [["global"]],
        c: "9",
        n: "global, atamayı dosya düzeyindeki ada yöneltir.",
        i: "Dosya düzeyini belirten sözcük.",
        t: [
          [0, ["nonlocal"], "nonlocal saran bir fonksiyon ister; burada yok."],
        ],
      },
      {
        s: "Saran fonksiyonun değişkenini artır.",
        k: `
        def kur():
            n = 10

            def f():
                ___ n
                n += 1
                return n

            return f

        g = kur()
        g()
        print(g())
        `,
        a: [["nonlocal"]],
        c: "12",
        n: "nonlocal bir üst fonksiyondaki adı gösterir.",
        i: "Yerel değil ama genel de değil.",
        t: [[0, ["global"], "Dosya düzeyinde n yok; NameError çıkar."]],
      },
      {
        s: "Fonksiyon yeni değeri geri versin.",
        k: `
        def ikile(n):
            ___ n * 2

        n = 4
        n = ikile(___)
        print(n)
        `,
        a: [["return"], ["n", "4"]],
        c: "8",
        n: "Değer parametreyle girer, return ile çıkar.",
        i: "Global kullanmadan sonucu taşı.",
      },
    ],
    kaynaklar: [
      egitmen(
        "classes.html#python-scopes-and-namespaces",
        "Kapsam ve ad alanları",
      ),
      egitmen("controlflow.html#defining-functions", "Fonksiyon tanımlama"),
    ],
  }),
  ders("p06-modul-ve-import", {
    neden:
      "Tek dosyada binlerce satır aranmaz. Modül, işi konularına göre dosyalara ayırır ve başka programda yeniden kullanmanı sağlar.",
    nerede: "Tek ekrana sığmayan her projede ve hazır kitaplık kullanırken.",
    hedefler: [
      "import biçimlerini okur ve uygun olanı seçer.",
      "Kendi modülünü yazar ve __name__ denetiminin nedenini açıklar.",
      "ModuleNotFoundError ile AttributeError'ı ayırır.",
    ],
    on: ["p06-kapsam"],
    sure: 35,
    zorluk: 2,
    giris: [
      bolum(
        "Üç import biçimi",
        "import math modülü adıyla getirir; kullanırken math. yazılır. from math import sqrt yalnız bir adı getirir. as kısa bir ad verir. Modül adının görünmesi, fonksiyonun nereden geldiğini belli eder.",
        `
        import math
        from math import sqrt
        import statistics as ist

        print(math.ceil(4.2))
        print(sqrt(81))
        print(ist.mean([70, 80, 90]))
        `,
        `
        5
        9.0
        80
        `,
      ),
      bolum(
        "Her Python dosyası bir modüldür",
        "hesap.py dosyası import hesap ile kullanılır; .py yazılmaz. Aşağıdaki program dosyayı kendisi oluşturur ki laboratuvarda da denenebilsin. sys.path.insert satırı, modülün arandığı yerlere bu klasörü ekler. Gerçek projede iki dosyayı editörde yan yana yazarsın ve bu satır gerekmez.",
        `
        import sys

        with open("hesap.py", "w", encoding="utf-8") as d:
            d.write("KDV = 0.2\\n")
            d.write("def kdvli(t):\\n")
            d.write("    return t * (1 + KDV)\\n")

        sys.path.insert(0, ".")
        import hesap

        print(hesap.kdvli(50))
        print(hesap.KDV)
        `,
        `
        60.0
        0.2
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Doğrudan mı çalıştı, içe mi alındı?",
        'import, modülün bütün satırlarını bir kez çalıştırır. Dosya doğrudan başlatıldıysa __name__ değeri "__main__" olur; içe alındıysa modülün adıdır. Deneme satırlarını bu koşulun içine koyarsan içe alan programda çalışmazlar.',
        `
        def selam(ad):
            return f"Merhaba {ad}"

        if __name__ == "__main__":
            print(selam("deneme"))
        `,
        "Merhaba deneme",
      ),
      bolum(
        "Modülde neler var?",
        "dir bir modülün adlarını listeler, help açıklamasını yazar. Alt çizgiyle başlayan adlar modülün iç işidir; dışarıdan kullanılmaması beklenir.",
        `
        import math

        print([a for a in dir(math) if a.startswith("is")])
        `,
        "['isclose', 'isfinite', 'isinf', 'isnan', 'isqrt']",
      ),
      bolum(
        "İki ayrı hata",
        "ModuleNotFoundError: modülün kendisi bulunamadı; ad yanlış, dosya başka klasörde ya da paket kurulu değil. AttributeError: modül bulundu ama istediğin ad içinde yok.",
        `
        import math

        print(math.karekok(9))
        `,
        undefined,
        { hata: "AttributeError: module 'math' has no attribute 'karekok'" },
      ),
    ],
    terimler: [
      ["modül", "module", "Başka programların içe alabildiği Python dosyası."],
      [
        "içe alma",
        "import",
        "Bir modülü çalıştırıp adlarını programa getirmek.",
      ],
      ["paket", "package", "Modülleri bir klasör altında toplayan yapı."],
    ],
    hatalar: [
      [
        "Dosyaya random.py adı vermek",
        "import random kendi dosyanı bulur, hazır modülü değil.",
        "Dosyana hazır modül adı verme.",
      ],
      [
        "from modul import *",
        "Hangi adın nereden geldiği görünmez; adlar birbirini ezebilir.",
        "Gereken adları tek tek yaz.",
      ],
      [
        "import hesap.py",
        "Uzantı modül adının parçası değildir.",
        "import hesap yaz.",
      ],
    ],
    gercek: [
      "Bir okul programında ogrenci.py, notlar.py ve rapor.py ayrı durur; rapor hatası yalnız rapor.py içinde aranır.",
      "Aynı kdv modülünü hem kasa hem fatura programı içe alır; oran değişince tek dosya düzeltilir.",
    ],
    kavram: [
      {
        s: "import math yazdın. sqrt(9) neden NameError verir?",
        d: "Ad math.sqrt olarak gelir",
        y: {
          "sqrt math içinde yoktur": "Vardır; başına modül adı yazılmalıdır.",
          "9 ondalık olmalıdır": "sqrt tam sayı da kabul eder.",
        },
        n: "Yalnız sqrt yazabilmek için from math import sqrt gerekir.",
        i: "Hangi ad içe alındı?",
      },
      {
        s: "Aynı modül iki yerde içe alınırsa kodu kaç kez çalışır?",
        d: "Bir kez",
        y: {
          "Her import satırında": "Python modülü ilk seferde saklar.",
          "Hiç, yalnız adlar okunur":
            "Adların oluşması için dosyanın çalışması gerekir.",
        },
        n: "Sonraki import'lar hazır modülü kullanır.",
        i: "Python yüklenen modülleri tutar.",
      },
      {
        s: 'if __name__ == "__main__": bloğu ne zaman çalışır?',
        d: "Dosya doğrudan çalıştırılınca",
        y: {
          "Dosya içe alınınca": "O zaman __name__ modülün adıdır.",
          "Her zaman": "İçe alınınca koşul yanlış olur.",
        },
        n: "Deneme ve başlangıç satırları buraya konur.",
        i: "İki durumda __name__ ne olur?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          from math import sqrt, floor
          print(sqrt(${n * n}), floor(${n}.9))
          `,
          c: `${n}.0 ${n}`,
          n: "sqrt ondalık, floor tam sayı verir.",
          i: "sqrt'ün sonucu hangi türdür?",
          t: [
            [`${n} ${n}`, "sqrt her zaman ondalık sayı döndürür."],
            [`${n}.0 ${n + 1}`, "floor aşağı yuvarlar."],
          ],
        };
      },
      (r) => {
        const l = [int(r, 1, 5), int(r, 6, 9), int(r, 10, 15)];
        return {
          k: `
          import statistics as s
          print(s.median([${l[2]}, ${l[0]}, ${l[1]}]))
          `,
          c: `${l[1]}`,
          n: "Ortanca, sıralanmış değerlerin ortasındakidir.",
          i: "Önce sırala, sonra ortadakini al.",
          t: [
            [
              `${l[0]}`,
              "Yazılış sırasının ortası değil, sıralı hâlin ortası alınır.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          def f():
              return ${n}

          print("yükleniyor")
          if __name__ == "__main__":
              print(f())
          `,
          c: `yükleniyor\n${n}`,
          n: "Program doğrudan çalıştığı için koşul doğrudur.",
          i: "Bu program içe mi alındı?",
          t: [
            ["yükleniyor", 'Doğrudan çalıştırmada __name__ "__main__" olur.'],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Yalnız ceil fonksiyonunu getir.",
        k: `
        ___ math ___ ceil
        print(ceil(2.1))
        `,
        a: [["from"], ["import"]],
        c: "3",
        n: "from modülü, import adı belirtir.",
        i: "“math'tan ceil'i al”.",
      },
      {
        s: "Modüle kısa ad ver.",
        k: `
        import statistics ___ st
        print(st.mean([4, 6]))
        `,
        a: [["as"]],
        c: "5",
        n: "as takma ad verir.",
        i: "“olarak” anlamına gelen sözcük.",
      },
      {
        s: "Deneme satırı yalnız doğrudan çalıştırınca işlesin.",
        k: `
        def kare(x):
            return x * x

        if ___ == "___":
            print(kare(5))
        `,
        a: [["__name__"], ["__main__"]],
        c: "25",
        n: "Doğrudan başlatılan dosyanın adı __main__ olur.",
        i: "İki alt çizgiyle başlayıp biten iki ad.",
      },
    ],
    kaynaklar: [
      egitmen("modules.html", "Modüller"),
      kitaplik("math.html", "math"),
    ],
  }),
  ders("p06-standart-kitaplik", {
    neden:
      "Rastgele sayı, tarih farkı ve sayma gibi işler yıllardır çözülmüştür. Hazır ve denenmiş kodu kullanmak, kendin yazmaktan hem hızlı hem güvenlidir.",
    nerede:
      "Tarihli kayıtlarda, oyunlarda, istatistikte, her günlük programda.",
    hedefler: [
      "datetime ile tarih hesaplar ve biçimler.",
      "random'ı yinelenebilir biçimde kullanır; parola için neden kullanılmadığını bilir.",
      "Counter ve defaultdict ile sayma ve gruplama yapar.",
    ],
    on: ["p06-modul-ve-import"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "Tarih hesaplamak",
        "date takvim gününü, timedelta iki tarih arasındaki süreyi tutar. İki tarih çıkarılınca süre, tarihe süre eklenince yeni tarih elde edilir. Artık yılı Python hesaba katar.",
        `
        from datetime import date, timedelta

        teslim = date(2028, 2, 27) + timedelta(days=3)
        print(teslim)
        print((date(2028, 12, 31) - date(2028, 1, 1)).days)
        print(teslim.strftime("%d.%m.%Y"))
        `,
        `
        2028-03-01
        365
        01.03.2028
        `,
      ),
      bolum(
        "Saymak: Counter",
        "Counter bir topluluktaki her değerin kaç kez geçtiğini sayar ve sözlük gibi davranır. Olmayan değer için hata vermez, 0 döndürür.",
        `
        from collections import Counter

        oylar = Counter(["mavi", "sarı", "mavi", "yeşil", "mavi"])
        print(oylar["mavi"], oylar["mor"])
        print(oylar.most_common(1))
        `,
        `
        3 0
        [('mavi', 3)]
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Gruplamak: defaultdict",
        "defaultdict, anahtar ilk kez kullanıldığında verdiğin türden boş bir değer oluşturur. “Yoksa boş liste aç” satırı ortadan kalkar.",
        `
        from collections import defaultdict

        kayitlar = [("9A", "Ada"), ("9B", "Can"), ("9A", "Efe")]
        siniflar = defaultdict(list)
        for sinif, ad in kayitlar:
            siniflar[sinif].append(ad)
        print(dict(siniflar))
        `,
        "{'9A': ['Ada', 'Efe'], '9B': ['Can']}",
      ),
      bolum(
        "Rastgelelik ve tohum",
        "random gerçek bir zar değildir; bir başlangıç sayısından, yani tohumdan sayı üretir. Aynı tohum aynı sırayı verir: test yaparken bu işe yarar. Parola ve güvenlik kodu için tahmin edilemeyen secrets modülü kullanılır.",
        `
        import random

        a = random.Random(7)
        b = random.Random(7)
        print([a.randint(1, 6) for _ in range(5)] == [b.randint(1, 6) for _ in range(5)])
        print(1 <= random.randint(1, 6) <= 6)
        `,
        `
        True
        True
        `,
      ),
      bolum(
        "Para için Decimal",
        "Ondalık sayı ikilik sistemde tutulduğu için 0.1 + 0.2 tam 0.3 etmez. Kuruşun önemli olduğu yerde Decimal kullanılır ve değer metin olarak verilir.",
        `
        from decimal import Decimal

        print(0.1 + 0.2)
        print(Decimal("0.1") + Decimal("0.2"))
        `,
        `
        0.30000000000000004
        0.3
        `,
      ),
    ],
    terimler: [
      [
        "standart kitaplık",
        "standard library",
        "Python ile birlikte gelen hazır modüllerin tamamı.",
      ],
      ["tohum", "seed", "Rastgele sayı dizisinin başlangıç değeri."],
      ["süre", "timedelta", "İki tarih ya da saat arasındaki fark."],
    ],
    hatalar: [
      [
        "Tarihleri metin olarak karşılaştırmak",
        "'9.1.2026', '10.1.2026' değerinden büyük çıkar.",
        "date ile karşılaştır.",
      ],
      [
        "random ile parola üretmek",
        "Üretilen sıra tahmin edilebilir.",
        "secrets.choice kullan.",
      ],
      [
        "Decimal(0.1) yazmak",
        "Ondalık sayı hatasını olduğu gibi taşır.",
        "Decimal('0.1') yaz.",
      ],
    ],
    gercek: [
      "Kütüphane programı iade tarihini timedelta(days=15) ile bulur; ay sonu ve artık yıl kendiliğinden doğru çıkar.",
      "Destek ekibi kayıtlardaki hata adlarını Counter ile sayar, en sık üç hatayı öne alır.",
    ],
    kavram: [
      {
        s: "İki date çıkarılınca ne elde edilir?",
        d: "timedelta",
        y: {
          "Tam sayı": "Gün sayısı sonucun .days alanındadır.",
          "Yeni bir date": "Tarihe süre eklenince date çıkar.",
        },
        n: "Süreyi güne çevirmek için .days okunur.",
        i: "İlk örnekte sonucun ardından ne yazıldı?",
      },
      {
        s: "Counter'da bulunmayan bir değer sorulursa?",
        d: "0 döner",
        y: {
          "KeyError çıkar": "Sıradan sözlükte öyle olur; Counter 0 verir.",
          "None döner": "Sayım sonucu her zaman sayıdır.",
        },
        n: "Hiç geçmeyen değerin sayısı sıfırdır.",
        i: "oylar['mor'] ne yazdı?",
      },
      {
        s: "Testte random için neden sabit tohum verilir?",
        d: "Sonuç her çalıştırmada aynı olsun diye",
        y: {
          "Sayılar daha rastgele olsun diye": "Tam tersi: sıra belirli olur.",
          "Program hızlansın diye": "Tohum hızı etkilemez.",
        },
        n: "Hata çıkarsa aynı koşulda yeniden üretebilirsin.",
        i: "a ve b aynı tohumla ne verdi?",
      },
    ],
    cikti: [
      (r) => {
        const g = int(r, 1, 9);
        return {
          k: `
          from datetime import date, timedelta
          t = date(2026, 4, 28) + timedelta(days=${g + 2})
          print(t.day, t.month)
          `,
          c: `${g} 5`,
          n: "Nisan 30 gündür; iki gün ayı bitirir, kalanı mayısa geçer.",
          i: "Nisan kaç gün?",
          t: [
            [
              `${g + 30} 4`,
              "Tarih ayın gün sayısını aşınca sonraki aya geçer.",
            ],
          ],
        };
      },
      (r) => {
        const s = pick(r, ["banana", "kasa", "arama", "papatya"]);
        const n = [...s].filter((x) => x === "a").length;
        return {
          k: `
          from collections import Counter
          c = Counter("${s}")
          print(c["a"], c["z"])
          `,
          c: `${n} 0`,
          n: "Counter metnin harflerini sayar; z hiç yoktur.",
          i: "Metin gezilince ne elde edilir?",
          t: [
            [
              `1 0`,
              "Harfin bulunup bulunmadığı değil, kaç kez geçtiği sayılır.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 5);
        return {
          k: `
          from collections import defaultdict
          d = defaultdict(int)
          for h in "${"x".repeat(n)}y":
              d[h] += 1
          print(d["x"], d["y"], len(d))
          `,
          c: `${n} 1 2`,
          n: "int() 0 verir; her harf 0'dan başlayıp artar.",
          i: "defaultdict(int) ilk değeri kaç yapar?",
          t: [[`${n} 1 ${n + 1}`, "len anahtar sayısıdır, toplam değil."]],
        };
      },
    ],
    bosluk: [
      {
        s: "İki tarih arasındaki gün sayısını yaz.",
        k: `
        from datetime import date
        fark = date(2026, 5, 10) - date(2026, 5, 3)
        print(fark.___)
        `,
        a: [["days"]],
        c: "7",
        n: "timedelta'nın gün sayısı days alanındadır.",
        i: "“gün”ün çoğulu.",
      },
      {
        s: "En çok geçen değeri bul.",
        k: `
        from collections import ___
        c = Counter([3, 1, 3, 2, 3])
        print(c.___(1)[0][0])
        `,
        a: [["Counter"], ["most_common"]],
        c: "3",
        n: "most_common(1) en sık olan çifti liste içinde verir.",
        i: "“en yaygın”.",
      },
      {
        s: "Anahtar yoksa boş liste açılsın.",
        k: `
        from collections import defaultdict
        d = defaultdict(___)
        d["a"].append(1)
        print(d["a"], d["b"])
        `,
        a: [["list"]],
        c: "[1] []",
        n: "list ayraçsız verilir; Python gerektikçe çağırır.",
        i: "Hangi tür append destekler?",
        t: [[0, ["int"], "int'in append yöntemi yoktur."]],
      },
    ],
    kaynaklar: [
      egitmen("stdlib.html", "Standart kitaplık turu"),
      kitaplik("collections.html", "collections"),
      kitaplik("datetime.html", "datetime"),
    ],
  }),
  ders("p06-hata-turleri-ve-finally", {
    neden:
      "Her hatayı aynı biçimde yutan program sorunu gizler. Doğru hatayı doğru yerde yakalamak, hem kullanıcıyı bilgilendirir hem gerçek yanlışı görünür bırakır.",
    nerede: "Kullanıcı girdisi, dosya ve dış veriyle çalışan her yerde.",
    hedefler: [
      "Birden çok hata türünü ayrı ayrı ele alır.",
      "else ve finally bölümlerinin ne zaman çalıştığını bilir.",
      "Çıplak except'in zararını açıklar.",
    ],
    on: ["p06-standart-kitaplik", "p04-hata-yakalama"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Her hataya kendi yanıtı",
        "except bölümleri sırayla denenir, ilk uyan çalışır. Kullanıcının düzeltebileceği hata için ne yapacağını söyle; bilmediğin hatayı yakalama, program dursun ve görünsün.",
        `
        def bol(a, b):
            try:
                return int(a) / int(b)
            except ValueError:
                return "Lütfen sayı yaz"
            except ZeroDivisionError:
                return "Bölen sıfır olamaz"

        print(bol("8", "2"))
        print(bol("8", "iki"))
        print(bol("8", "0"))
        `,
        `
        4.0
        Lütfen sayı yaz
        Bölen sıfır olamaz
        `,
      ),
      bolum(
        "else ve finally",
        "else yalnız hata çıkmazsa çalışır. finally her durumda çalışır: hata çıksa da, return ile çıkılsa da. Açılan kaynağı bırakmak buraya yazılır.",
        `
        def dene(x):
            try:
                n = int(x)
            except ValueError:
                print("sayı değil")
            else:
                print("sayı:", n)
            finally:
                print("bitti")

        dene("5")
        dene("beş")
        `,
        `
        sayı: 5
        bitti
        sayı değil
        bitti
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Hataların aile ağacı",
        "Hatalar türlere ayrılır; üst türü yakalayan alttakileri de yakalar. KeyError ve IndexError, LookupError ailesindendir. Exception neredeyse hepsini kapsar; bu yüzden en sona ve yalnız bilerek yazılır.",
        `
        for h in (KeyError, IndexError, ValueError):
            print(h.__name__, issubclass(h, LookupError))

        try:
            [1, 2][5]
        except LookupError as e:
            print(type(e).__name__)
        `,
        `
        KeyError True
        IndexError True
        ValueError False
        IndexError
        `,
      ),
      bolum(
        "try bölümü kısa olsun",
        "try içine ne kadar çok satır koyarsan hatanın nereden geldiği o kadar belirsizleşir. Yalnız hata beklediğin satırı içeri al, gerisini else'e ya da dışarı koy.",
        `
        notlar = {"Ada": 90}
        try:
            n = notlar["Can"]
        except KeyError as e:
            print("Kayıt yok:", e)
        else:
            print(n + 5)
        `,
        "Kayıt yok: 'Can'",
      ),
      bolum(
        "Sık görülen türler",
        "Türün adı, sorunun yerini söyler. Tablodaki ayrım hatayı okumayı hızlandırır.",
        undefined,
        undefined,
        tablo(
          ["Hata", "Ne oldu?", "Örnek"],
          ["ValueError", "Tür doğru, değer uygun değil", "int('beş')"],
          ["TypeError", "Tür bu işleme uymuyor", "'a' + 1"],
          ["KeyError", "Sözlükte anahtar yok", "d['yok']"],
          ["IndexError", "Listede o sıra yok", "[1][5]"],
          ["AttributeError", "Nesnenin böyle bir adı yok", "(5).append"],
          ["FileNotFoundError", "Dosya bulunamadı", "open('yok.txt')"],
        ),
      ),
    ],
    terimler: [
      [
        "istisna",
        "exception",
        "Çalışırken çıkan ve programın akışını kesen hata nesnesi.",
      ],
      [
        "finally bölümü",
        "finally clause",
        "Hata olsa da olmasa da çalışan bölüm.",
      ],
      [
        "hata yutma",
        "swallowing an exception",
        "Hatayı yakalayıp hiçbir iz bırakmadan geçmek.",
      ],
    ],
    hatalar: [
      [
        "except: pass",
        "Yazım yanlışların dahil her hata sessizce kaybolur.",
        "Beklediğin türü yaz ve bir şey yap.",
      ],
      [
        "Genel türü öne yazmak",
        "except Exception üstteyse alttaki özel bölümler hiç çalışmaz.",
        "Özelden genele sırala.",
      ],
      [
        "finally içinde return",
        "Çıkan hatayı ve önceki return değerini siler.",
        "finally'yi yalnız temizlik için kullan.",
      ],
    ],
    gercek: [
      "Toplu ürün yüklemesinde bozuk satır atlanır ve satır numarası raporlanır; geri kalan 9.999 satır işlenir.",
      "Kasa programı yazıcı hatasında satışı iptal etmez: finally bağlantıyı kapatır, kullanıcıya “fiş yazdırılamadı” der.",
    ],
    kavram: [
      {
        s: "Hata çıkmazsa hangi bölümler çalışır?",
        d: "try, else, finally",
        y: {
          "try, finally": "else de tam bu durumda çalışır.",
          "try, except, finally": "except yalnız hata çıkınca çalışır.",
        },
        n: "else “sorunsuz bitti” anlamına gelir.",
        i: "dene('5') ne yazdı?",
      },
      {
        s: "except KeyError listedeki olmayan sırayı yakalar mı?",
        d: "Hayır, o IndexError'dır",
        y: {
          "Evet, ikisi aynıdır": "Aynı ailedendirler ama ayrı türlerdir.",
          "Yalnız liste boşsa": "Boş listede de IndexError çıkar.",
        },
        n: "İkisini birlikte LookupError ya da (KeyError, IndexError) yakalar.",
        i: "Anahtar kimin, sıra kimin?",
      },
      {
        s: "Neden except: pass kötü bir alışkanlıktır?",
        d: "Beklenmeyen hatalar da görünmez olur",
        y: {
          "Programı yavaşlatır": "Sorun hız değil, gizlenen hatadır.",
          "Yazımı geçersizdir": "Yazım geçerlidir; tehlikesi de buradan gelir.",
        },
        n: "Yanlış yazılmış bir değişken adı bile fark edilmez.",
        i: "NameError çıksa ne görürdün?",
      },
    ],
    cikti: [
      (r) => {
        const a = pick(r, ["12", "x7", "40", "3a"]);
        const ok = /^\d+$/.test(a);
        return {
          k: `
          try:
              print(int("${a}") + 1)
          except ValueError:
              print("olmadı")
          finally:
              print("son")
          `,
          c: `${ok ? Number(a) + 1 : "olmadı"}\nson`,
          n: ok
            ? "Metin sayıya çevrilir; except atlanır, finally çalışır."
            : "int bu metni çeviremez; except ve ardından finally çalışır.",
          i: "Metnin tamamı rakam mı?",
          t: [
            [
              `${ok ? Number(a) + 1 : "olmadı"}`,
              "finally her durumda çalışır.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 3, 8);
        return {
          k: `
          def f():
              try:
                  return "A"
              finally:
                  print("temizlik")

          print(f())
          print(${n})
          `,
          c: `temizlik\nA\n${n}`,
          n: "finally, değer dönmeden hemen önce çalışır.",
          i: "return çalışınca finally atlanır mı?",
          t: [
            [
              `A\ntemizlik\n${n}`,
              "print(f()) yazmadan önce f'in tamamı biter.",
            ],
          ],
        };
      },
      (r) => {
        const i = int(r, 3, 9);
        return {
          k: `
          l = [10, 20, 30]
          try:
              print(l[${i}])
          except KeyError:
              print("anahtar")
          except LookupError:
              print("arama")
          except Exception:
              print("genel")
          `,
          c: "arama",
          n: "IndexError, KeyError değildir ama LookupError ailesindendir.",
          i: "İlk uyan bölüm hangisi?",
          t: [
            ["genel", "Daha önce uyan LookupError bölümü var."],
            ["anahtar", "Listede anahtar değil sıra vardır."],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Her durumda “kapandı” yazsın.",
        k: `
        try:
            print(10 / 0)
        except ZeroDivisionError:
            print("sıfır")
        ___:
            print("kapandı")
        `,
        a: [["finally"]],
        c: "sıfır\nkapandı",
        n: "finally hata çıksa da çıkmasa da çalışır.",
        i: "“en sonunda” anlamına gelir.",
        t: [
          [0, ["else"], "else yalnız hata çıkmazsa çalışır; burada atlanır."],
        ],
      },
      {
        s: "Sözlükte olmayan anahtarı yakala, adını yazdır.",
        k: `
        try:
            print({"a": 1}["b"])
        except ___ ___ e:
            print("yok:", e)
        `,
        a: [["KeyError", "LookupError", "Exception"], ["as"]],
        c: "yok: 'b'",
        n: "as, hata nesnesine ad verir.",
        i: "Sözlükteki hatanın adı ve “olarak”.",
        t: [[0, ["IndexError"], "IndexError liste sırası içindir."]],
      },
      {
        s: "İki türü tek bölümde yakala.",
        k: `
        def cevir(x):
            try:
                return int(x)
            except (ValueError, ___):
                return 0

        print(cevir("a"), cevir(None))
        `,
        a: [["TypeError", "Exception"]],
        c: "0 0",
        n: "int(None) değer değil tür sorunudur.",
        i: "None'ın türü uygun mu?",
        t: [[0, ["KeyError"], "int(None) TypeError verir."]],
      },
    ],
    kaynaklar: [
      egitmen("errors.html", "Hatalar ve istisnalar"),
      kitaplik("exceptions.html#exception-hierarchy", "Hata ağacı"),
    ],
  }),
  ders("p06-kendi-hatan", {
    neden:
      "“Bir sorun oluştu” diyen program kullanıcıya yardım etmez. Kuralı bozan durumu kendi adıyla bildirirsen hem kodu çağıran hem kullanıcı ne yapacağını bilir.",
    nerede:
      "Hesap, sipariş, stok gibi kuralı olan her işte; başkalarının kullanacağı modüllerde.",
    hedefler: [
      "raise ile anlaşılır iletili hata çıkarır.",
      "Kendi hata türünü tanımlar ve yakalar.",
      "Hatayı uygun katta ele alır; özgün nedeni from ile korur.",
    ],
    on: ["p06-hata-turleri-ve-finally"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Kuralı bozan değeri reddet",
        "Fonksiyon kabul edemeyeceği değeri sessizce düzeltmek yerine raise ile durdurur. İletide ne beklendiği ve ne geldiği yazarsa neden aranmaz.",
        `
        def yas_oku(metin):
            yas = int(metin)
            if not 0 <= yas <= 120:
                raise ValueError(f"Yaş 0 ile 120 arasında olmalı, gelen: {yas}")
            return yas

        try:
            yas_oku("150")
        except ValueError as e:
            print(e)
        `,
        "Yaş 0 ile 120 arasında olmalı, gelen: 150",
      ),
      bolum(
        "Kendi türünü tanımla",
        "class satırı Exception'dan yeni bir hata türü çıkarır. Gövdesi boş olabilir. Artık çağıran, yalnız bu duruma özel yanıt verebilir; başka ValueError'larla karışmaz.",
        `
        class YetersizBakiye(Exception):
            """Hesapta istenen tutar yok."""

        def cek(bakiye, tutar):
            if tutar > bakiye:
                raise YetersizBakiye(f"{tutar - bakiye} TL eksik")
            return bakiye - tutar

        try:
            print(cek(100, 30))
            print(cek(100, 250))
        except YetersizBakiye as e:
            print("İşlem yapılmadı:", e)
        `,
        `
        70
        İşlem yapılmadı: 150 TL eksik
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Hata yukarı doğru taşınır",
        "Yakalanmayan hata, fonksiyondan onu çağırana geçer. Hatayı ne yapılacağını bilen katta yakala: hesaplayan fonksiyon bildirir, ekranla konuşan bölüm iletiyi yazar.",
        `
        def oku(m):
            return int(m)

        def topla(l):
            return sum(oku(m) for m in l)

        try:
            print(topla(["3", "x"]))
        except ValueError:
            print("Listede sayı olmayan bir değer var")
        `,
        "Listede sayı olmayan bir değer var",
      ),
      bolum(
        "Özgün nedeni kaybetme",
        "Düşük düzey hatayı kendi türüne çevirirken raise ... from e yaz. Hata dökümünde iki neden de görünür; sorunu araştıran kişi gerçek kaynağa ulaşır.",
        `
        class AyarHatasi(Exception):
            pass

        def ayar(d, ad):
            try:
                return int(d[ad])
            except (KeyError, ValueError) as e:
                raise AyarHatasi(f"{ad} ayarı okunamadı") from e

        try:
            ayar({"sure": "on"}, "sure")
        except AyarHatasi as e:
            print(e)
            print(type(e.__cause__).__name__)
        `,
        `
        sure ayarı okunamadı
        ValueError
        `,
      ),
      bolum(
        "Hata mı, None mu?",
        "Arananın bulunmaması olağan bir sonuçsa None döndürmek yeter. Kural bozulmuşsa ve devam etmek yanlış sonuç üretecekse hata çıkar. İkisini karıştırma: None dönen yerde çağıran denetlemeyi unutabilir.",
        `
        def bul(l, ad):
            for x in l:
                if x["ad"] == ad:
                    return x
            return None

        k = bul([{"ad": "Ada"}], "Can")
        print("bulunamadı" if k is None else k["ad"])
        `,
        "bulunamadı",
      ),
    ],
    terimler: [
      [
        "hata çıkarmak",
        "raise",
        "Programın normal akışını bilerek keserek sorunu bildirmek.",
      ],
      [
        "özel istisna",
        "custom exception",
        "Exception'dan türetilen, kendi adını taşıyan hata türü.",
      ],
      [
        "hata zinciri",
        "exception chaining",
        "Yeni hatanın, ona yol açan özgün hatayı da taşıması.",
      ],
    ],
    hatalar: [
      [
        "raise 'Hata oldu'",
        "Metin hata nesnesi değildir; TypeError çıkar.",
        "raise ValueError('…') yaz.",
      ],
      [
        "İletide yalnız “geçersiz” demek",
        "Okuyan neyin geçersiz olduğunu bilmez.",
        "Beklenen ve gelen değeri yaz.",
      ],
      [
        "Hatayı print edip devam etmek",
        "Çağıran fonksiyon başarılı sanır.",
        "raise ile bildir.",
      ],
    ],
    gercek: [
      "Banka servisi YetersizBakiye ve KartKapali hatalarını ayrı bildirir; uygulama birinde tutarı, ötekinde desteği önerir.",
      "Ayar dosyası bozuksa program “sure ayarı okunamadı” der; yönetici doğru satıra gider.",
    ],
    kavram: [
      {
        s: "Kendi hata türünü neden tanımlarsın?",
        d: "Çağıran yalnız o durumu ayırt edebilsin diye",
        y: {
          "Hata daha hızlı çıksın diye": "Hız değişmez.",
          "Program durmasın diye": "Yakalanmayan her hata programı durdurur.",
        },
        n: "Ayrı tür, ayrı yanıt demektir.",
        i: "except satırına ne yazılıyor?",
      },
      {
        s: "raise ... from e ne sağlar?",
        d: "Özgün hata da dökümde görünür",
        y: {
          "Hata yok sayılır": "from hatayı silmez, bağlar.",
          "Program e'den sonra devam eder": "raise akışı yine keser.",
        },
        n: "Özgün neden __cause__ alanında durur.",
        i: "Son satırda hangi ad yazdı?",
      },
      {
        s: "Aranan kayıt bulunamadı ve bu olağan bir durum. Ne döner?",
        d: "None, çağıran da denetler",
        y: {
          "Her zaman hata çıkmalı":
            "Olağan sonuç için hata gereksiz ağırlıktır.",
          "0": "0 geçerli bir değer sanılabilir.",
        },
        n: "Kural bozulması ile bulunamama ayrı şeylerdir.",
        i: "bul fonksiyonuna bak.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 10, 30)];
        return {
          k: `
          class Dolu(Exception):
              pass

          def ekle(n):
              if n > 9:
                  raise Dolu(f"{n} sığmaz")
              return n

          try:
              print(ekle(${a}))
              print(ekle(${b}))
              print("bitti")
          except Dolu as e:
              print(e)
          `,
          c: `${a}\n${b} sığmaz`,
          n: "Hata çıkınca try'ın kalan satırları atlanır.",
          i: "bitti satırına ulaşılır mı?",
          t: [
            [`${a}\n${b} sığmaz\nbitti`, "Hatadan sonra try'a geri dönülmez."],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          def a(x):
              if x < 0:
                  raise ValueError("eksi")
              return x

          def b(x):
              try:
                  return a(x)
              except ValueError:
                  return 0

          print(b(${n}) + b(-${n}))
          `,
          c: `${n}`,
          n: `b(${n}) aynı değeri, b(-${n}) hata yakalandığı için 0 verir.`,
          i: "İkinci çağrıda b ne döndürür?",
          t: [["0", `İlk çağrı ${n} döndürür.`]],
        };
      },
      (r) => {
        const n = pick(r, ["iki", "x", "5y"]);
        return {
          k: `
          class Bozuk(Exception):
              pass

          try:
              try:
                  int("${n}")
              except ValueError as e:
                  raise Bozuk("satır") from e
          except Bozuk as b:
              print(type(b).__name__, type(b.__cause__).__name__)
          `,
          c: "Bozuk ValueError",
          n: "Dışarıya Bozuk çıkar, nedeni ValueError olarak saklanır.",
          i: "Önce yeni tür, sonra neden.",
          t: [["ValueError Bozuk", "Yakalanan Bozuk'tur; nedeni ValueError."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Eksi tutarı reddet.",
        k: `
        def yatir(t):
            if t <= 0:
                ___ ValueError("Tutar sıfırdan büyük olmalı")
            return t

        try:
            yatir(-5)
        except ValueError as e:
            print(e)
        `,
        a: [["raise"]],
        c: "Tutar sıfırdan büyük olmalı",
        n: "raise hatayı çıkarır.",
        i: "Hata çıkaran sözcük.",
        t: [[0, ["return"], "Hata nesnesi döner ama çıkmaz; except çalışmaz."]],
      },
      {
        s: "Kendi hata türünü tanımla.",
        k: `
        class StokYok(___):
            pass

        try:
            raise StokYok("kalem")
        ___ StokYok as e:
            print("Yok:", e)
        `,
        a: [["Exception", "ValueError", "LookupError"], ["except"]],
        c: "Yok: kalem",
        n: "Özel hatalar Exception ailesinden türer.",
        i: "Bütün olağan hataların atası.",
        t: [[0, ["str"], "raise yalnız hata türünden nesne kabul eder."]],
      },
      {
        s: "Özgün nedeni koru.",
        k: `
        try:
            try:
                {}["a"]
            except KeyError as e:
                raise RuntimeError("okunamadı") ___ e
        except RuntimeError as r:
            print(repr(r.__cause__))
        `,
        a: [["from"]],
        c: "KeyError('a')",
        n: "from e, nedeni __cause__ alanına yazar.",
        i: "“-den” anlamına gelen sözcük.",
      },
    ],
    kaynaklar: [
      egitmen("errors.html#raising-exceptions", "Hata çıkarmak"),
      egitmen("errors.html#user-defined-exceptions", "Kendi hata türün"),
    ],
  }),
);
