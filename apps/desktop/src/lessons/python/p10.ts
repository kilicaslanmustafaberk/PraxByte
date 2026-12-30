/** P10 Test ve hata ayıklama. */
import {
  belge,
  bolum,
  ders,
  dersler,
  int,
  kitaplik,
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("p10-assert-ile-test", {
    neden:
      "Programı her değişiklikten sonra elle denemek yorar ve eski bir özelliğin bozulduğu gözden kaçar. Test, beklenen sonucu bir kez yazar ve saniyeler içinde yeniden denetler.",
    nerede: "Hesap yapan her fonksiyonda, düzeltilen her hatanın ardından.",
    hedefler: [
      "assert ile küçük testler yazar.",
      "Sınır değerlerini ve hatalı girdiyi seçer.",
      "Hatayı önce testle yakalayıp sonra düzeltir.",
    ],
    on: ["p09-itertools-ve-with"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "Beklediğini yaz",
        "assert doğruysa hiçbir şey yapmaz; yanlışsa AssertionError çıkarır. Virgülden sonraki açıklama iletide görünür. Test fonksiyonu tek bir davranışı denetler, adı da o davranışı söyler.",
        `
        def indirimli(fiyat, yuzde):
            return fiyat - fiyat * yuzde / 100

        def test_yuzde_yirmi():
            assert indirimli(200, 20) == 160

        def test_indirimsiz():
            assert indirimli(200, 0) == 200, "yüzde 0 fiyatı değiştirmemeli"

        test_yuzde_yirmi()
        test_indirimsiz()
        print("2 test geçti")
        `,
        "2 test geçti",
      ),
      bolum(
        "Test hatayı gösterir",
        "Aşağıdaki fonksiyon boş listede bölme hatası verir. Bunu kullanıcının değil testin bulması için sınır durumunu ayrıca denersin.",
        `
        def ortalama(l):
            return sum(l) / len(l)

        assert ortalama([2, 4]) == 3
        assert ortalama([]) == 0
        `,
        undefined,
        { hata: "ZeroDivisionError: division by zero" },
      ),
    ],
    ayrinti: [
      bolum(
        "Hangi değerleri denemeli?",
        "Olağan bir değer yetmez; hatalar kenarlarda saklanır. Koşulda 50 geçiyorsa 49, 50 ve 51'i dene.",
        undefined,
        undefined,
        tablo(
          ["Durum", "Örnek", "Yakaladığı hata"],
          ["Sınırın iki yanı", "49, 50, 51", "> ile >= karışması"],
          ["Boş", "[], ''", "Sıfıra bölme, IndexError"],
          ["Tek öğe", "[7]", "Döngünün hiç dönmemesi"],
          ["Yineleme", "[3, 3]", "Eşitlikte yanlış seçim"],
          ["Geçersiz", "-1, None", "Eksik denetim"],
        ),
      ),
      bolum(
        "Hata çıkmasını beklemek",
        "Yanlış değeri reddetmek de bir davranıştır ve test edilir. Hata çıkmazsa test kalmalıdır; bunu else bölümü sağlar.",
        `
        def yas(n):
            if n < 0:
                raise ValueError("yaş eksi olamaz")
            return n

        def test_eksi_yas_reddedilir():
            try:
                yas(-1)
            except ValueError:
                pass
            else:
                assert False, "ValueError bekleniyordu"

        test_eksi_yas_reddedilir()
        print("tamam")
        `,
        "tamam",
      ),
      bolum(
        "Ondalık sonuçları karşılaştırmak",
        "Ondalık sayılar tam eşit çıkmayabilir. math.isclose yakınlığa bakar.",
        `
        import math

        print(0.1 + 0.2 == 0.3)
        print(math.isclose(0.1 + 0.2, 0.3))
        `,
        `
        False
        True
        `,
      ),
      bolum(
        "Hata düzeltme sırası",
        "Hata bildirimi gelince önce onu gösteren testi yaz ve kaldığını gör. Sonra kodu düzelt; test geçince hata bir daha fark edilmeden dönemez. Testin kaldığını görmeden yazılan test, hatayı gerçekten yakalıyor mu bilinmez.",
      ),
    ],
    terimler: [
      [
        "birim testi",
        "unit test",
        "Tek bir fonksiyonun ya da davranışın küçük, hızlı denetimi.",
      ],
      [
        "doğrulama ifadesi",
        "assertion",
        "Doğru olması gereken koşul; değilse programı durdurur.",
      ],
      [
        "sınır değeri",
        "boundary value",
        "Davranışın değiştiği yerin tam üstündeki ve iki yanındaki değer.",
      ],
      [
        "gerileme testi",
        "regression test",
        "Düzeltilen hatanın geri dönmediğini denetleyen test.",
      ],
    ],
    hatalar: [
      [
        "Formdan gelen yaşı assert ile sınamak",
        "Python -O ile çalışınca assert satırları atlanır.",
        "Girdi için if ve raise kullan.",
      ],
      [
        "Testte aynı hesabı yeniden yazmak",
        "Yanlış formül iki yerde de doğru sanılır.",
        "Beklenen değeri elle hesaplayıp yaz: 160.",
      ],
      [
        "Birbirine bağlı testler",
        "Biri kalınca hepsi kalır, neden görünmez.",
        "Her test kendi verisini kursun.",
      ],
    ],
    gercek: [
      "Kargo ücretinde “500 TL ve üstü ücretsiz” kuralı 499,99, 500 ve 500,01 ile denenir; işaret hatası ilk gün bulunur.",
      "Ekip bir hata düzeltince testini de ekler; altı ay sonra aynı yeri değiştiren kişi hatayı geri getiremez.",
    ],
    kavram: [
      {
        s: "Geçen bir assert ekrana ne yazar?",
        d: "Hiçbir şey",
        y: {
          True: "Sonuç yazdırılmaz; istenirse print gerekir.",
          "Açıklama metnini": "Açıklama yalnız test kalınca görünür.",
        },
        n: "Sessizlik, sorun olmadığı anlamına gelir.",
        i: "assert ne zaman konuşur?",
      },
      {
        s: "“18 yaş ve üstü girebilir” kuralı için en az hangi değerler denenmeli?",
        d: "17, 18, 19",
        y: {
          "5 ve 60": "İki uçtaki değerler > ile >= karışmasını yakalamaz.",
          "Yalnız 18": "Reddetme davranışı denenmemiş olur.",
        },
        n: "Hata en çok sınırın üstünde çıkar.",
        i: "Davranış nerede değişiyor?",
      },
      {
        s: "Hata düzeltirken testi önce yazmak ne kazandırır?",
        d: "Testin hatayı gerçekten yakaladığını görürsün",
        y: {
          "Kod daha hızlı çalışır": "Testin sırası hızı etkilemez.",
          "Düzeltmeye gerek kalmaz": "Test hatayı gösterir, düzeltmez.",
        },
        n: "Hiç kalmamış test güven vermez.",
        i: "Kaldığını görmediğin test neyi kanıtlar?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          def kare(x):
              return x * 2

          try:
              assert kare(2) == 4
              print("bir")
              assert kare(${n + 1}) == ${(n + 1) ** 2}
              print("iki")
          except AssertionError:
              print("kaldı")
          `,
          c: "bir\nkaldı",
          n: "2 * 2 ile 2'nin karesi rastlantıyla aynıdır; ikinci test hatayı bulur.",
          i: "Fonksiyon gerçekten kare mi alıyor?",
          t: [["bir\niki", `x * 2, ${n + 1} için ${(n + 1) * 2} verir.`]],
        };
      },
      (r) => {
        const n = pick(r, [49, 50, 51]);
        return {
          k: `
          def gecti(n):
              return n > 50

          print(gecti(${n}), gecti(${n}) == (${n} >= 50))
          `,
          c: `${n > 50 ? "True" : "False"} ${n === 50 ? "False" : "True"}`,
          n:
            n === 50
              ? "Kural “50 ve üstü” ise > yanlıştır; yalnız sınır değeri bunu gösterir."
              : "Bu değer hatayı göstermez; hata yalnız 50'de görünür.",
          i: "İki koşul hangi değerde ayrılır?",
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          def f(x):
              if x < 0:
                  raise ValueError
              return x

          sonuc = []
          for d in (${n}, -${n}):
              try:
                  f(d)
                  sonuc.append("kabul")
              except ValueError:
                  sonuc.append("ret")
          print(sonuc)
          `,
          c: "['kabul', 'ret']",
          n: "Eksi değer reddedilir; append satırına ulaşılmaz.",
          i: "Hata çıkınca try'ın kalanı ne olur?",
        };
      },
    ],
    bosluk: [
      {
        s: "Beklenen sonucu denetle.",
        k: `
        def topla(a, b):
            return a + b

        ___ topla(2, 3) ___ 5
        print("tamam")
        `,
        a: [["assert"], ["=="]],
        c: "tamam",
        n: "assert koşulu denetler; eşitlik iki işaretle yazılır.",
        i: "“Doğrula” sözcüğü; karşılaştırma işareti.",
        t: [[1, ["!="], "Koşul yanlış olur ve AssertionError çıkar."]],
      },
      {
        s: "Boş listeyi de ele alan fonksiyonu tamamla.",
        k: `
        def ort(l):
            if ___ l:
                return 0
            return sum(l) / len(l)

        assert ort([]) == ___
        print(ort([4, 6]))
        `,
        a: [["not"], ["0"]],
        c: "5.0",
        n: "Boş liste yanlış sayılır; not onu yakalar.",
        i: "Boş mu diye sor.",
      },
      {
        s: "Ondalık sonucu yakınlıkla karşılaştır.",
        k: `
        import math
        assert math.___(0.1 * 3, 0.3)
        print("geçti")
        `,
        a: [["isclose"]],
        c: "geçti",
        n: "isclose küçük yuvarlama farkını kabul eder.",
        i: "“Yakın mı?”",
        t: [[0, ["isfinite"], "isfinite tek değer alır ve yakınlığa bakmaz."]],
      },
    ],
    kaynaklar: [
      belge("reference/simple_stmts.html#the-assert-statement", "assert"),
      kitaplik("math.html#math.isclose", "math.isclose"),
    ],
  }),
  ders("p10-unittest", {
    neden:
      "Test sayısı artınca hangilerinin kaldığını toplu görmek, hazırlığı bir kez yazmak istersin. unittest Python ile birlikte gelir ve bunu ek kurulum olmadan yapar.",
    nerede:
      "Birden çok dosyalı projelerde, ortak çalışmada, sürüm çıkarmadan önce.",
    hedefler: [
      "TestCase sınıfı yazar ve sonucu okur.",
      "setUp ile ortak hazırlığı tek yere koyar.",
      "Dış bağımlılığı parametreyle verip testte yerine geçeni kullanır.",
    ],
    on: ["p10-assert-ile-test", "p08-kalitim"],
    sure: 40,
    zorluk: 4,
    giris: [
      bolum(
        "TestCase",
        "Adı test ile başlayan her yöntem ayrı bir testtir ve biri kalsa da ötekiler çalışır. Gerçek projede dosyanın sonuna unittest.main() yazılır ve python -m unittest ile çalıştırılır. Burada sonucu okumak için testleri elle başlatıyoruz.",
        `
        import io
        import unittest

        def indirimli(f, y):
            return f - f * y / 100

        class IndirimTesti(unittest.TestCase):
            def test_yirmi(self):
                self.assertEqual(indirimli(200, 20), 160)

            def test_tam(self):
                self.assertEqual(indirimli(80, 100), 0)

        s = unittest.defaultTestLoader.loadTestsFromTestCase(IndirimTesti)
        r = unittest.TextTestRunner(stream=io.StringIO()).run(s)
        print(r.testsRun, len(r.failures), r.wasSuccessful())
        `,
        "2 0 True",
      ),
      bolum(
        "Hangi denetim?",
        "Özel denetim yöntemleri kalınca iki değeri de yazar. assertTrue(a == b) ise yalnız “False is not true” der ve değerleri göstermez.",
        undefined,
        undefined,
        tablo(
          ["Yöntem", "Denetlediği"],
          ["assertEqual(a, b)", "a ile b eşit"],
          ["assertAlmostEqual(a, b)", "Ondalık değerler birbirine yakın"],
          ["assertIn(x, l)", "x topluluğun içinde"],
          ["assertIsNone(x)", "x None"],
          ["assertRaises(Tur)", "with bloğunda bu hata çıkıyor"],
        ),
      ),
    ],
    ayrinti: [
      bolum(
        "setUp: her testten önce",
        "setUp her test yönteminden önce yeniden çalışır; bir testin değiştirdiği veri ötekine geçmez.",
        `
        import io
        import unittest

        class SepetTesti(unittest.TestCase):
            def setUp(self):
                self.sepet = ["su"]

            def test_ekle(self):
                self.sepet.append("çay")
                self.assertEqual(len(self.sepet), 2)

            def test_baslangic(self):
                self.assertEqual(self.sepet, ["su"])

            def test_yok(self):
                with self.assertRaises(ValueError):
                    self.sepet.remove("kola")

        s = unittest.defaultTestLoader.loadTestsFromTestCase(SepetTesti)
        print(unittest.TextTestRunner(stream=io.StringIO()).run(s).wasSuccessful())
        `,
        "True",
      ),
      bolum(
        "Kalan testi okumak",
        "Çıktıda önce kalan testin adı, sonra beklenen ve gelen değer yazar. Önce beklenenin doğru olduğundan emin ol; test de yanlış yazılmış olabilir.",
        `
        import io
        import unittest

        class T(unittest.TestCase):
            def test_kdv(self):
                self.assertEqual(100 * 1.2, 118)

        s = unittest.defaultTestLoader.loadTestsFromTestCase(T)
        r = unittest.TextTestRunner(stream=io.StringIO()).run(s)
        print(r.failures[0][1].splitlines()[-1])
        `,
        "AssertionError: 120.0 != 118",
      ),
      bolum(
        "Saate ve rastgeleliğe bağlı kod",
        "Bugünün tarihini kendi içinde okuyan fonksiyon yarın başka sonuç verir. Tarihi parametreyle alırsan test sabit bir gün verebilir; gerçek kullanımda date.today() gönderilir.",
        `
        from datetime import date

        def gecikti(teslim, bugun):
            return bugun > teslim

        assert gecikti(date(2026, 1, 5), bugun=date(2026, 1, 6))
        assert not gecikti(date(2026, 1, 5), bugun=date(2026, 1, 5))
        print("iki durum da doğru")
        `,
        "iki durum da doğru",
      ),
    ],
    terimler: [
      [
        "test sınıfı",
        "test case",
        "İlgili testleri ve ortak hazırlığı toplayan sınıf.",
      ],
      [
        "hazırlık adımı",
        "setup / fixture",
        "Testten önce gereken veri ya da kaynağın kurulması.",
      ],
      [
        "yerine geçen",
        "test double",
        "Testte gerçek saat, ağ ya da dosya yerine kullanılan basit nesne.",
      ],
    ],
    hatalar: [
      [
        "Yöntem adını test ile başlatmamak",
        "unittest onu bulmaz; hiç çalışmayan test geçmiş sanılır.",
        "def test_... yaz, çalışan sayısına bak.",
      ],
      [
        "Testler arası ortak liste",
        "Çalışma sırasına göre sonuç değişir.",
        "setUp içinde yeniden kur.",
      ],
      [
        "Beklenen değeri çıkan sonuca uydurmak",
        "Hata testin içine kopyalanır.",
        "Doğru sonucu kuraldan hesapla.",
      ],
    ],
    gercek: [
      "Sürüm çıkmadan önce bütün testler tek komutla çalışır; biri kalırsa sürüm durur.",
      "Kütüphane programı gecikme ücretini sabit tarihlerle test eder; gece yarısı da aynı sonucu verir.",
    ],
    kavram: [
      {
        s: "setUp kaç kez çalışır?",
        d: "Her test yönteminden önce bir kez",
        y: {
          "Sınıf için bir kez": "Bunu yapan setUpClass'tır.",
          "Yalnız ilk testte": "Her test temiz veriyle başlar.",
        },
        n: "test_ekle'nin değişikliği test_baslangic'ı etkilemedi.",
        i: "İki test de geçti; neden?",
      },
      {
        s: "assertEqual(a, b), assertTrue(a == b)'den neden iyidir?",
        d: "Kalınca iki değeri de gösterir",
        y: {
          "Daha hızlıdır": "Fark hızda değil, iletidedir.",
          "assertTrue hatalıdır": "Çalışır ama neden kaldığını söylemez.",
        },
        n: "İyi ileti, hatayı kodu açmadan anlatır.",
        i: "Kalan test ne yazdı?",
      },
      {
        s: "Tarihi parametre olarak almak neyi sağlar?",
        d: "Testin her gün aynı sonucu vermesini",
        y: {
          "Fonksiyonun daha kısa olmasını":
            "Uzunluk değil, belirlilik kazanılır.",
          "date modülünün gerekmemesini": "Tür yine kullanılır.",
        },
        n: "Dış dünyaya bağlı değer dışarıdan verilir.",
        i: "date.today() yarın ne döndürür?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          import io, unittest

          class T(unittest.TestCase):
              def test_a(self):
                  self.assertEqual(${n} + 1, ${n + 1})

              def dene_b(self):
                  self.assertEqual(1, 2)

          s = unittest.defaultTestLoader.loadTestsFromTestCase(T)
          r = unittest.TextTestRunner(stream=io.StringIO()).run(s)
          print(r.testsRun, r.wasSuccessful())
          `,
          c: "1 True",
          n: "dene_b, adı test ile başlamadığı için hiç çalışmaz.",
          i: "Hangi yöntemler test sayılır?",
          t: [["2 False", "Yalnız test ile başlayan yöntemler çalışır."]],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          import io, unittest

          class T(unittest.TestCase):
              def setUp(self):
                  self.l = [${n}]

              def test_1(self):
                  self.l.append(0)
                  self.assertEqual(len(self.l), 2)

              def test_2(self):
                  self.l.append(0)
                  self.assertEqual(len(self.l), 2)

          s = unittest.defaultTestLoader.loadTestsFromTestCase(T)
          print(len(unittest.TextTestRunner(stream=io.StringIO()).run(s).failures))
          `,
          c: "0",
          n: "Liste her testten önce yeniden kurulur; ikisi de 2 bulur.",
          i: "İkinci testte liste kaç öğeyle başlar?",
          t: [["1", "Listeler ortak değil; setUp yeniden çalışır."]],
        };
      },
      (r) => {
        const g = int(r, 1, 3);
        return {
          k: `
          def kalan(son, bugun):
              return max(son - bugun, 0)

          print(kalan(10, bugun=${10 - g}), kalan(10, bugun=${10 + g}))
          `,
          c: `${g} 0`,
          n: "Süre geçince eksi yerine 0 döner.",
          i: "max ne işe yarıyor?",
          t: [[`${g} -${g}`, "max(…, 0) eksi değeri 0'a çeker."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Test sınıfını tamamla.",
        k: `
        import io, unittest

        class T(unittest.___):
            def test_buyuk(self):
                self.___("a".upper(), "A")

        s = unittest.defaultTestLoader.loadTestsFromTestCase(T)
        print(unittest.TextTestRunner(stream=io.StringIO()).run(s).wasSuccessful())
        `,
        a: [["TestCase"], ["assertEqual"]],
        c: "True",
        n: "TestCase'ten türeyen sınıf denetim yöntemlerini devralır.",
        i: "Test + durum; eşit olduğunu doğrula.",
        t: [[1, ["assertNotEqual"], "Eşit oldukları için bu test kalır."]],
      },
      {
        s: "Hatanın çıktığını denetle.",
        k: `
        import io, unittest

        class T(unittest.TestCase):
            def test_harf(self):
                with self.___(ValueError):
                    int("x")

        s = unittest.defaultTestLoader.loadTestsFromTestCase(T)
        print(unittest.TextTestRunner(stream=io.StringIO()).run(s).wasSuccessful())
        `,
        a: [["assertRaises"]],
        c: "True",
        n: "with bloğunda beklenen hata çıkmazsa test kalır.",
        i: "“Çıkardığını doğrula”.",
      },
      {
        s: "Her testten önce sayaç sıfırlansın.",
        k: `
        import io, unittest

        class T(unittest.TestCase):
            def ___(self):
                self.n = 0

            def test_art(self):
                self.n += 1
                self.assertEqual(self.n, 1)

        s = unittest.defaultTestLoader.loadTestsFromTestCase(T)
        print(unittest.TextTestRunner(stream=io.StringIO()).run(s).wasSuccessful())
        `,
        a: [["setUp"]],
        c: "True",
        n: "Büyük U ile setUp yazılır.",
        i: "“Kur” anlamına gelir; ikinci sözcük büyük harfle başlar.",
        t: [[0, ["setup"], "Ad büyük harfe duyarlıdır; yöntem çağrılmaz."]],
      },
    ],
    kaynaklar: [kitaplik("unittest.html", "unittest")],
  }),
  ders("p10-hata-ayiklama", {
    neden:
      "Rastgele satır değiştirerek hata aramak hem uzun sürer hem yeni hata üretir. Sistemli aramada her adım olasılıkların yarısını eler.",
    nerede: "Beklenmeyen sonuç veren her programda.",
    hedefler: [
      "Hatayı küçük bir örnekle yeniden üretir.",
      "Ara değerleri denetleyerek yanlışın başladığı yeri bulur.",
      "Hata dökümünü alttan üste okur; logging'i print'ten ayırır.",
    ],
    on: ["p10-unittest"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "Beş adım",
        "Hatayı yeniden üret. En küçük girdiye indir. Ne beklediğini yaz. Ara değerlere bakıp yanlışın ilk göründüğü yeri bul. Nedenini açıklayabildiğinde düzelt ve testini ekle. Aşağıda sorun toplamda değil, ondan önceki adımdadır.",
        `
        def toplam(satirlar):
            t = 0
            for s in satirlar:
                ad, tutar = s.split(":")
                print(f"{tutar=}")
                t += int(tutar.strip("0"))
            return t

        print(toplam(["çay:15", "masa:200"]))
        `,
        `
        tutar='15'
        tutar='200'
        17
        `,
      ),
      bolum(
        "Dökümü alttan oku",
        "Son satır ne olduğunu, üstündeki kod satırı ve ^ işaretleri nerede olduğunu söyler. Yukarı çıktıkça o satırı kimin çağırdığı görünür. Hata b içinde çıksa da yanlış değer a'dan gelmiş olabilir.",
        `
        def b(x):
            return 10 / x

        def a(l):
            return b(len(l))

        a([])
        `,
        undefined,
        { hata: "ZeroDivisionError: division by zero" },
      ),
    ],
    ayrinti: [
      bolum(
        "Yarıya bölerek ara",
        "Uzun hesapta ortadaki ara değere bak: doğruysa hata sonrasında, yanlışsa öncesindedir. Her bakış aranacak yeri yarıya indirir; bin satırda on bakış yeter.",
        `
        ham = " 12, 7,x, 9"
        parca = [p.strip() for p in ham.split(",")]
        print("1.", parca)
        sayi = [int(p) for p in parca if p.isdigit()]
        print("2.", sayi)
        print("3.", sum(sayi), "atlanan:", len(parca) - len(sayi))
        `,
        `
        1. ['12', '7', 'x', '9']
        2. [12, 7, 9]
        3. 28 atlanan: 1
        `,
      ),
      bolum(
        "logging: kapatılabilen kayıt",
        "Geçici print'ler unutulup çıktıya karışır. logging satırlarının önem düzeyi vardır: hata ararken DEBUG açılır, sonra tek ayarla kapanır.",
        `
        import logging
        import sys

        logging.basicConfig(stream=sys.stdout, level=logging.INFO, format="%(levelname)s %(message)s", force=True)
        logging.debug("ara değer: 5")
        logging.info("3 kayıt okundu")
        logging.warning("1 kayıt atlandı")
        `,
        `
        INFO 3 kayıt okundu
        WARNING 1 kayıt atlandı
        `,
      ),
      bolum(
        "Hata ayıklayıcı",
        "Programa breakpoint() yazarsan Python orada durur ve değişkenleri sorabilirsin: n sonraki satıra geçer, s fonksiyonun içine girer, p x değeri yazar, q çıkar. PraxByte'ın Python laboratuvarındaki adım adım izleme aynı düşünceyi kayıt üzerinde uygular; ileri ve geri gidebilirsin.",
      ),
    ],
    terimler: [
      [
        "hata ayıklama",
        "debugging",
        "Yanlış davranışın nedenini sistemli biçimde bulma işi.",
      ],
      [
        "çağrı dökümü",
        "traceback",
        "Hata anında açık olan fonksiyon çağrılarının listesi.",
      ],
      [
        "durma noktası",
        "breakpoint",
        "Programın incelenmek üzere durdurulduğu satır.",
      ],
      [
        "günlük kaydı",
        "logging",
        "Programın çalışırken önem düzeyiyle birlikte bıraktığı iz.",
      ],
    ],
    hatalar: [
      [
        "Birkaç yeri birden değiştirmek",
        "Hangisinin düzelttiği bilinmez.",
        "Tek değişiklik yap, yeniden dene.",
      ],
      [
        "Belirtiyi düzeltmek",
        "Sonuca +1 eklemek başka girdide yine yanlış verir.",
        "Yanlış değerin ilk doğduğu satırı bul.",
      ],
      [
        "Hatayı except ile gizlemek",
        "Sorun kaybolmaz, sessizleşir.",
        "Önce nedenini bul.",
      ],
    ],
    gercek: [
      "Bir müşteri “toplam yanlış” dediğinde ekip önce o siparişi tek ürüne indirir; hata iki dakikada görünür.",
      "Gece çalışan aktarımın günlüğünde “12 kayıt atlandı” uyarısı, sabah eksik raporu açıklar.",
    ],
    kavram: [
      {
        s: "İlk örnekte masa:200 neden 2 sayıldı?",
        d: "strip('0') sondaki sıfırları attığı için",
        y: {
          "split yanlış böldüğü için": "tutar='200' yazdı; bölme doğruydu.",
          "int 200'ü okuyamadığı için": "int'e '2' ulaştı.",
        },
        n: "Ara değer doğruydu; hata ondan sonraki işlemde.",
        i: "tutar doğruysa nereye bakmalı?",
      },
      {
        s: "Çağrı dökümünde önce hangi satır okunur?",
        d: "En alttaki",
        y: {
          "En üstteki": "O, programın başladığı yerdir; en son gerekir.",
          Ortadaki: "Sıra alttan başlar.",
        },
        n: "Altta tür ve ileti, hemen üstünde satır vardır.",
        i: "“most recent call last” ne demek?",
      },
      {
        s: "Uzun hesapta orta adımın değeri doğru çıktı. Hata nerede?",
        d: "O adımdan sonra",
        y: {
          "O adımdan önce": "Önce olsaydı değer yanlış çıkardı.",
          "Belli olmaz": "Doğru değer önceki yarıyı eler.",
        },
        n: "Her bakış aralığı yarıya indirir.",
        i: "Doğru değer neyi temize çıkarır?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 6);
        return {
          k: `
          def f(l):
              t = 0
              for i in range(1, len(l)):
                  t += l[i]
              return t

          print(f([${n}, 1, 1]), sum([${n}, 1, 1]))
          `,
          c: `2 ${n + 2}`,
          n: "range 1'den başladığı için ilk öğe atlanır.",
          i: "İlk turda i kaç?",
          t: [[`${n + 2} ${n + 2}`, "l[0] hiç toplanmıyor."]],
        };
      },
      (r) => {
        const s = pick(r, ["100", "500", "3000"]);
        return {
          k: `
          m = "${s}"
          print(m.strip("0"), int(m))
          `,
          c: `${s.replace(/^0+|0+$/g, "")} ${s}`,
          n: "strip('0') baştaki ve sondaki sıfır karakterlerini atar.",
          i: "strip hangi uçlara bakar?",
          t: [[`${s} ${s}`, "Sondaki sıfırlar da atılır."]],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          import logging, sys
          logging.basicConfig(stream=sys.stdout, level=logging.WARNING, format="%(message)s", force=True)
          logging.info("${n} okundu")
          logging.error("dosya yok")
          print("son")
          `,
          c: "dosya yok\nson",
          n: "INFO, WARNING'den önemsizdir ve yazılmaz; ERROR yazılır.",
          i: "Hangi düzeyler WARNING ve üstü?",
          t: [
            [`${n} okundu\ndosya yok\nson`, "Düzey ayarı bilgi satırını eler."],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Ara değeri adıyla birlikte yazdır.",
        k: `
        x = 6 * 7
        print(f"{x___}")
        `,
        a: [["="]],
        c: "x=42",
        n: "f-string'deki = adı ve değeri birlikte yazar.",
        i: "Tek işaret.",
      },
      {
        s: "Bütün öğeleri gezecek biçimde düzelt.",
        k: `
        l = [5, 6, 7]
        t = 0
        for i in range(___, len(l)):
            t += l[i]
        print(t)
        `,
        a: [["0"]],
        c: "18",
        n: "Sıra 0'dan başlar.",
        i: "İlk öğenin sırası.",
        t: [[0, ["1"], "İlk öğe atlanır: 13."]],
      },
      {
        s: "Yalnız uyarı ve üstü yazılsın.",
        k: `
        import logging, sys
        logging.basicConfig(stream=sys.stdout, level=logging.___, format="%(message)s", force=True)
        logging.info("ayrıntı")
        logging.warning("dikkat")
        `,
        a: [["WARNING"]],
        c: "dikkat",
        n: "level, yazılacak en düşük önem düzeyidir.",
        i: "Uyarı düzeyinin adı.",
        t: [
          [0, ["INFO", "DEBUG"], "Bilgi satırı da yazılır."],
          [0, ["ERROR"], "Uyarı satırı da elenir."],
        ],
      },
    ],
    kaynaklar: [
      kitaplik("pdb.html", "pdb hata ayıklayıcısı"),
      belge("howto/logging.html", "logging rehberi"),
    ],
  }),
  ders("p10-okunur-kod", {
    neden:
      "Kod bir kez yazılır, onlarca kez okunur. Altı ay sonraki sen de o okurlardan birisin. Ad, uzunluk ve tür notu gibi küçük seçimler okuma süresini belirler.",
    nerede: "Yarın da açılacak her dosyada ve ortak çalışmada.",
    hedefler: [
      "Ad, girinti ve boşlukta PEP 8 alışkanlıklarını uygular.",
      "Tür notu ve belge metni yazar.",
      "Davranışı değiştirmeden kodu sadeleştirir.",
    ],
    on: ["p10-hata-ayiklama"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Aynı iş, iki okunuş",
        "İki fonksiyon aynı sonucu verir. İkincide ad ne yaptığını söyler, sihirli sayı adlandırılmıştır ve özel durum başta elenir.",
        `
        def f(a, b):
            if a > 0:
                if b == True:
                    return a * 0.9
                else:
                    return a
            else:
                return 0

        OGRENCI_INDIRIMI = 0.9

        def odenecek(tutar, ogrenci):
            if tutar <= 0:
                return 0
            return tutar * OGRENCI_INDIRIMI if ogrenci else tutar

        print(all(f(t, o) == odenecek(t, o) for t in (-5, 0, 80) for o in (True, False)))
        `,
        "True",
      ),
      bolum(
        "Tür notu ve belge metni",
        "Tür notu ne beklendiğini, belge metni ne yaptığını söyler. Python türü çalışırken denetlemez; editörler ve mypy gibi araçlar uyarır. help(fonksiyon) belge metnini gösterir.",
        `
        def ortalama(puanlar: list[float]) -> float | None:
            """Puanların ortalaması; liste boşsa None."""
            if not puanlar:
                return None
            return sum(puanlar) / len(puanlar)

        print(ortalama.__doc__)
        print(ortalama([70, 90]), ortalama([]))
        `,
        `
        Puanların ortalaması; liste boşsa None.
        80.0 None
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Yazım alışkanlıkları",
        "Ortak kural, kodu kimin yazdığından bağımsız kılar. Biçimi elle düzeltmek yerine ruff ya da black gibi araçlara bırakılabilir.",
        undefined,
        undefined,
        tablo(
          ["Ne", "Nasıl", "Örnek"],
          ["Değişken, fonksiyon", "küçük harf, alt çizgi", "toplam_tutar"],
          ["Sınıf", "BaşHarfBüyük", "SatisRaporu"],
          ["Sabit", "BÜYÜK HARF", "KDV_ORANI"],
          ["Girinti", "4 boşluk", ""],
          ["Doğru/yanlış", "is/has anlamı", "gecti, bos_mu"],
          ["None denetimi", "is", "x is None"],
        ),
      ),
      bolum(
        "Yorum: neden, ne değil",
        "Kod ne yaptığını zaten söyler. Yorum, kodun söyleyemediği nedeni yazar: bir kısıt, bir istisna, bir karar.",
        `
        sure = 15  # Kütüphane yönetmeliği: ilk ödünç en çok 15 gün.
        print(sure)
        `,
        "15",
      ),
      bolum(
        "Yeniden düzenleme",
        "Davranışı değiştirmeden kodun yapısını iyileştirmeye yeniden düzenleme denir. Önce testler geçsin, küçük bir adım at, testleri yeniden çalıştır. Davranış ile yapıyı aynı adımda değiştirme.",
        `
        def not_harfi(p):
            sinirlar = [(85, "A"), (70, "B"), (50, "C")]
            for alt, harf in sinirlar:
                if p >= alt:
                    return harf
            return "F"

        print([not_harfi(p) for p in (90, 85, 84, 50, 49)])
        `,
        "['A', 'A', 'B', 'C', 'F']",
      ),
    ],
    terimler: [
      [
        "yazım kılavuzu",
        "style guide",
        "Ad, boşluk ve düzen için uyulan ortak kurallar; Python'da PEP 8.",
      ],
      [
        "belge metni",
        "docstring",
        "Fonksiyonun ilk satırındaki üç tırnaklı açıklama.",
      ],
      [
        "yeniden düzenleme",
        "refactoring",
        "Davranışı koruyarak kodun yapısını iyileştirme.",
      ],
      [
        "sihirli sayı",
        "magic number",
        "Anlamı kodda yazmayan, doğrudan kullanılan sayı.",
      ],
    ],
    hatalar: [
      [
        "x == None yazmak",
        "Kendi __eq__ yazan nesne yanıltabilir.",
        "x is None yaz.",
      ],
      [
        "Kodu yineleyen yorum: # i'yi artır",
        "Bilgi vermez, kod değişince yanlış kalır.",
        "Yalnız nedeni yaz ya da yorumu sil.",
      ],
      [
        "Testsiz büyük düzenleme",
        "Neyin bozulduğu anlaşılmaz.",
        "Önce test, sonra küçük adımlar.",
      ],
    ],
    gercek: [
      "Yeni gelen geliştirici OGRENCI_INDIRIMI adını görünce 0.9'un nedenini kimseye sormaz.",
      "Ekip biçimi araca bırakır; kod incelemesinde boşluklar değil davranış konuşulur.",
    ],
    kavram: [
      {
        s: "def f(n: int) yazıp f('a') çağırırsan ne olur?",
        d: "Python yine çalıştırır; tür notu denetlenmez",
        y: {
          "TypeError hemen çıkar": "Hata ancak işlem uymazsa çıkar.",
          "'a' sayıya çevrilir": "Not hiçbir dönüşüm yapmaz.",
        },
        n: "Denetimi editör ve ayrı araçlar yapar.",
        i: "Tür notu kimin içindir?",
      },
      {
        s: "Hangi yorum yararlıdır?",
        d: "# Banka saat 17'den sonra ertesi güne yazar",
        y: {
          "# toplamı yazdır": "print satırı bunu zaten söylüyor.",
          "# döngü": "Kod görünüyor; bilgi eklemiyor.",
        },
        n: "Yararlı yorum nedeni taşır.",
        i: "Hangisini koddan anlayamazsın?",
      },
      {
        s: "Yeniden düzenleme sırasında ne değişmemelidir?",
        d: "Programın davranışı",
        y: {
          "Fonksiyon sayısı":
            "Bölmek ya da birleştirmek düzenlemenin parçasıdır.",
          "Değişken adları": "Adlar tam da bu sırada düzelir.",
        },
        n: "Bunu testler doğrular.",
        i: "Testler neden önce geçmeli?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          def iki_kat(x: int) -> int:
              return x * 2

          print(iki_kat("${n}"))
          `,
          c: `${n}${n}`,
          n: "Tür notu engellemez; metin iki kez yazılır.",
          i: "Metin * 2 ne üretir?",
          t: [[`${n * 2}`, "Değer metindir, dönüşüm yapılmaz."]],
        };
      },
      (r) => {
        const p = pick(r, [84, 85, 70, 49, 50]);
        return {
          k: `
          def harf(p):
              for alt, h in [(85, "A"), (70, "B"), (50, "C")]:
                  if p >= alt:
                      return h
              return "F"

          print(harf(${p}))
          `,
          c: p >= 85 ? "A" : p >= 70 ? "B" : p >= 50 ? "C" : "F",
          n: "Sınırlar yüksekten başlar; ilk uyan döner.",
          i: "Sınır değerinin kendisi dahil mi?",
        };
      },
      (r) => {
        const s = pick(r, [
          "Toplamı verir.",
          "Adı düzeltir.",
          "Süreyi hesaplar.",
        ]);
        return {
          k: `
          def f():
              """${s}"""
              return 1

          print(f.__doc__)
          `,
          c: s,
          n: "Belge metni __doc__ alanında saklanır.",
          i: "Gövdenin ilk satırı ne?",
          t: [["1", "f çağrılmıyor; belge metni okunuyor."]],
        };
      },
    ],
    bosluk: [
      {
        s: "None denetimini doğru yaz.",
        k: `
        x = None
        if x ___ None:
            print("değer yok")
        `,
        a: [["is", "=="]],
        c: "değer yok",
        n: "Alışılmış ve güvenli yazım is None'dır; == da burada aynı sonucu verir.",
        i: "Kimlik karşılaştıran sözcük.",
        t: [[0, ["is not"], "Koşul yanlış olur, bir şey yazılmaz."]],
      },
      {
        s: "Dönüş türünü belirt.",
        k: `
        def uzunluk(m: ___) ___ int:
            return len(m)

        print(uzunluk("kod"))
        `,
        a: [["str"], ["->"]],
        c: "3",
        n: "Parametreden sonra :, dönüşten önce -> yazılır.",
        i: "Metin türü; ok işareti.",
      },
      {
        s: "Sihirli sayıyı adlandır.",
        k: `
        KDV = 0.2

        def kdvli(t):
            return t * (1 + ___)

        print(kdvli(50))
        `,
        a: [["KDV"]],
        c: "60.0",
        n: "Oran tek yerde durur ve adı anlamını söyler.",
        i: "Üstte tanımlanan sabit.",
      },
    ],
    kaynaklar: [
      {
        title: "PEP 8: Python yazım kılavuzu",
        where: "PEP 8",
        url: "https://peps.python.org/pep-0008/",
      },
      {
        title: "PEP 257: Belge metinleri",
        where: "PEP 257",
        url: "https://peps.python.org/pep-0257/",
      },
      kitaplik("typing.html", "Tür notları"),
    ],
  }),
);
