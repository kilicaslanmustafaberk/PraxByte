/** P04 Fonksiyonlar: tanım ve dönüş, parametreler, hata yakalama. */
import { bolum, ders, dersler, egitmen, int, kitaplik, pick } from "./ortak.ts";

export const LESSONS = dersler(
  ders("p04-def-ve-return", {
    neden:
      "Aynı hesabı üç yerde yazarsan, kural değişince üç yeri düzeltirsin. Fonksiyon işi bir kez tanımlar, istediğin kadar kullandırır.",
    nerede: "Her büyüyen programda: hesaplar, denetimler, yazdırma işleri.",
    hedefler: [
      "def ile fonksiyon tanımlar ve çağırır.",
      "return ile print farkını açıklar.",
      "Yerel değişkenin nerede yaşadığını bilir.",
    ],
    on: ["p03-sozlukler"],
    sure: 35,
    zorluk: 2,
    giris: [
      bolum(
        "Tanımla, sonra çağır",
        "def satırı fonksiyonu yalnız tanımlar; gövde çağrıldığında çalışır. Ayraçtaki ad parametredir ve çağrıda verilen değeri alır. return sonucu çağrının yapıldığı yere gönderir. Adım adım izlerken fonksiyonun içine girişi gör.",
        `
        def kdvli(fiyat):
            sonuc = fiyat * 1.2
            return sonuc

        print(kdvli(100))
        toplam = kdvli(50) + kdvli(10)
        print(toplam)
        `,
        `
        120.0
        72.0
        `,
      ),
      bolum(
        "return ile print aynı şey değil",
        "print ekrana yazar, değeri programa geri vermez. return değeri geri verir, ekrana yazmaz. return yazılmayan fonksiyon None döndürür; None “değer yok” demektir.",
        `
        def yazan(a):
            print(a * 2)

        def veren(a):
            return a * 2

        x = yazan(5)
        y = veren(5)
        print(x, y)
        `,
        `
        10
        None 10
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "return fonksiyonu bitirir",
        "return çalışınca gövdenin geri kalanına bakılmaz. Geçersiz durumları baştan elemek kodu düzleştirir; buna erken dönüş denir.",
        `
        def bol(a, b):
            if b == 0:
                return "Sıfıra bölünmez"
            return a / b

        print(bol(9, 3))
        print(bol(9, 0))
        `,
        `
        3.0
        Sıfıra bölünmez
        `,
      ),
      bolum(
        "Yerel değişkenler",
        "Fonksiyonun içinde oluşturulan ad yalnız o çağrıda yaşar. Dışarıdaki aynı adlı değişkenle karışmaz.",
        `
        tutar = 100

        def hesapla():
            tutar = 5
            return tutar

        print(hesapla(), tutar)
        `,
        "5 100",
      ),
      bolum(
        "Birden çok değer döndürmek",
        "return a, b yazınca bir demet döner. Çağıran yer onu ayrı adlara açabilir.",
        `
        def ozet(l):
            return min(l), max(l)

        en_az, en_cok = ozet([18, 25, 9])
        print(en_az, en_cok)
        `,
        "9 25",
      ),
    ],
    terimler: [
      [
        "fonksiyon",
        "function",
        "Adı olan ve çağrıldığında çalışan kod parçası.",
      ],
      ["parametre", "parameter", "Tanımdaki ad; çağrıda verilen değeri alır."],
      [
        "dönüş değeri",
        "return value",
        "Fonksiyonun çağıran yere gönderdiği sonuç.",
      ],
      [
        "yerel değişken",
        "local variable",
        "Yalnız fonksiyonun içinde yaşayan ad.",
      ],
    ],
    hatalar: [
      [
        "Ayraçsız çağırmak: kdvli",
        "Ayraç yoksa fonksiyon çalışmaz; yalnız fonksiyonun kendisi anılır.",
        "kdvli(100) yaz.",
      ],
      [
        "return yerine print yazmak",
        "Sonuç ekranda görünür ama hesaba katılamaz; None gelir.",
        "Değer kullanılacaksa return yaz.",
      ],
      [
        "Tanımdan önce çağırmak",
        "def satırı henüz çalışmadığı için NameError çıkar.",
        "Tanımı üstte yaz.",
      ],
    ],
    gercek: [
      "Kargo ücretini hesaplayan tek fonksiyon hem sepette hem faturada kullanılır; kural bir yerde değişir.",
      "Oyundaki hasar hesabı fonksiyonda durursa, dengesi denenip kolayca ayarlanır.",
    ],
    kavram: [
      {
        s: "return yazılmayan bir fonksiyon ne döndürür?",
        d: "None",
        y: {
          "0": "Python kendiliğinden sayı döndürmez.",
          "Son hesaplanan değeri": "Değer ancak return ile döner.",
        },
        n: "None “değer yok” anlamındadır.",
        i: "yazan fonksiyonunun sonucu neydi?",
      },
      {
        s: "def satırı çalıştığında ne olur?",
        d: "Fonksiyon tanımlanır, gövde çalışmaz",
        y: {
          "Gövde bir kez çalışır": "Gövde yalnız çağrıldığında çalışır.",
          "Hiçbir şey olmaz": "Ad artık fonksiyonu gösterir.",
        },
        n: "Gövdeyi çalıştıran çağrıdır.",
        i: "Adım adım izlerken def'ten sonra işaret nereye gidiyor?",
      },
      {
        s: "Fonksiyonun içinde x = 1 yazmak dışarıdaki x'i değiştirir mi?",
        d: "Hayır, içeride ayrı bir x oluşur",
        y: {
          Evet: "Atama yerel bir ad oluşturur.",
          "Yalnız x tanımlıysa": "Dışarıda x olsa da içerideki ayrıdır.",
        },
        n: "Atanan ad o fonksiyona yereldir.",
        i: "Yerel değişkenler örneğinin çıktısına bak.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 2, 9), int(r, 2, 9)];
        return {
          k: `
          def alan(en, boy):
              return en * boy

          print(alan(${a}, ${b}) + 1)
          `,
          c: `${a * b + 1}`,
          n: "Çağrının yerine dönüş değeri gelir, sonra 1 eklenir.",
          i: "Önce çağrının sonucunu bul.",
          t: [[`${a * b}`, "Dönen değere 1 ekleniyor."]],
        };
      },
      (r) => {
        const a = int(r, 2, 9);
        return {
          k: `
          def f(x):
              print("içeride")
              return x + 1

          print("önce")
          print(f(${a}))
          `,
          c: `önce\niçeride\n${a + 1}`,
          n: "Tanım bir şey yazmaz; gövde çağrıldığında çalışır.",
          i: "İlk hangi print çalışır?",
          t: [[`içeride\nönce\n${a + 1}`, "def satırı gövdeyi çalıştırmaz."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 10, 20)];
        return {
          k: `
          n = ${a}

          def degistir():
              n = ${b}

          degistir()
          print(n)
          `,
          c: `${a}`,
          n: "İçerideki n yereldir; dışarıdaki aynı kalır.",
          i: "İçerideki atama hangi n'yi oluşturur?",
          t: [[`${b}`, "Fonksiyondaki atama yeni, yerel bir n oluşturur."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Fonksiyonu tanımla ve sonucu geri ver.",
        k: `
        ___ kare(x):
            ___ x * x

        print(kare(7))
        `,
        a: [["def"], ["return"]],
        c: "49",
        n: "def tanımlar, return sonucu geri gönderir.",
        i: "Biri tanım, öteki dönüş sözcüğü.",
        t: [
          [0, ["function"], "function JavaScript'te kullanılır."],
          [1, ["print"], "print değeri geri vermez."],
        ],
      },
      (r) => {
        const [a, b] = [int(r, 10, 40), int(r, 50, 90)];
        return {
          s: "Fonksiyonu çağırıp büyük olanı yazdır.",
          k: `
          def buyuk(a, b):
              if a > b:
                  return a
              return b

          print(___(${a}, ${b}))
          `,
          a: [["buyuk"]],
          c: `${b}`,
          n: "Çağrı, fonksiyonun adı ve ayraç içindeki değerlerdir.",
          i: "Tanımdaki adı yaz.",
        };
      },
      {
        s: "Dönen iki değeri sırayla ad ve yas adlarına aç.",
        k: `
        def bilgi():
            return "Ece", 21

        ___ = bilgi()
        print(yas)
        `,
        a: [["ad, yas", "(ad, yas)", "isim, yas", "_, yas"]],
        c: "21",
        n: "Dönen demet sırayla adlara dağıtılır.",
        i: "İki ad; ikincisi print'te kullanılan.",
        t: [
          [0, ["yas"], "Tek ad bütün demeti alır: ('Ece', 21)."],
          [0, ["yas, ad"], "Sıra ters; yas adı alır."],
        ],
      },
    ],
    kaynaklar: [
      egitmen("controlflow.html#defining-functions", "Fonksiyon tanımlamak"),
    ],
  }),

  ders("p04-parametreler", {
    neden:
      "İyi bir fonksiyon sık durumda az yazıyla, özel durumda ayrıntıyla çağrılır. Varsayılan ve adlı değerler bunu sağlar.",
    nerede:
      "print'in sep ve end değerleri, dosya açma seçenekleri, kendi yardımcı fonksiyonların.",
    hedefler: [
      "Varsayılan değerli parametre yazar.",
      "Değerleri adla verir.",
      "Değiştirilebilir varsayılan değer tuzağını tanır.",
    ],
    on: ["p04-def-ve-return"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Varsayılan değer",
        "Parametreye tanımda değer verilirse çağrıda yazmak isteğe bağlı olur. Varsayılanı olan parametreler sonda durur.",
        `
        def selam(ad, dil="tr"):
            if dil == "tr":
                return f"Merhaba {ad}"
            return f"Hello {ad}"

        print(selam("Ada"))
        print(selam("Can", "en"))
        `,
        `
        Merhaba Ada
        Hello Can
        `,
      ),
      bolum(
        "Adıyla vermek",
        "Çağrıda ad yazarsan sıra önemini yitirir ve hangi değerin ne olduğu okunur. Sıralı değerler önce, adlı değerler sonra yazılır.",
        `
        def kutu(en, boy, derinlik=1):
            return en * boy * derinlik

        print(kutu(2, 3))
        print(kutu(boy=4, en=5))
        print(kutu(2, 3, derinlik=10))
        `,
        `
        6
        20
        60
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Varsayılan liste tuzağı",
        "Varsayılan değer def satırı çalışırken bir kez oluşturulur. Liste verirsen bütün çağrılar aynı listeyi paylaşır.",
        `
        def ekle(x, liste=[]):
            liste.append(x)
            return liste

        print(ekle(1))
        print(ekle(2))
        `,
        `
        [1]
        [1, 2]
        `,
      ),
      bolum(
        "Tuzağın çözümü",
        "Varsayılanı None yap, listeyi gövdede oluştur. Artık her çağrı kendi listesiyle başlar.",
        `
        def ekle(x, liste=None):
            if liste is None:
                liste = []
            liste.append(x)
            return liste

        print(ekle(1))
        print(ekle(2))
        `,
        `
        [1]
        [2]
        `,
      ),
      bolum(
        "Belirsiz sayıda değer",
        "Yıldızlı parametre, verilen bütün sıralı değerleri bir demette toplar. print de bu yüzden istediğin kadar değer alabilir.",
        `
        def ortalama(*sayilar):
            return sum(sayilar) / len(sayilar)

        print(ortalama(4, 6))
        print(ortalama(1, 2, 3, 6))
        `,
        `
        5.0
        3.0
        `,
      ),
    ],
    terimler: [
      [
        "varsayılan değer",
        "default value",
        "Çağrıda verilmezse kullanılan değer.",
      ],
      [
        "adlı değer",
        "keyword argument",
        "Çağrıda parametre adıyla verilen değer.",
      ],
      ["argüman", "argument", "Çağrıda parametreye verilen değer."],
    ],
    hatalar: [
      [
        "Varsayılan değer olarak [] ya da {} vermek",
        "Aynı nesne bütün çağrılarda paylaşılır.",
        "None ver, gövdede oluştur.",
      ],
      [
        "Eksik değerle çağırmak",
        "Varsayılanı olmayan parametre boş kalamaz; TypeError çıkar.",
        "Bütün zorunlu değerleri ver.",
      ],
      [
        "Adlı değerden sonra sıralı değer yazmak",
        "Python yazımı kabul etmez.",
        "Sıralı değerleri başa yaz.",
      ],
    ],
    gercek: [
      "Rapor fonksiyonu para birimini varsayılan “TRY” alır; yalnız yurt dışı raporlarında değiştirilir.",
      "Görsel küçülten program kalite=80 varsayılanıyla çağrılır, özel işte değer yükseltilir.",
    ],
    kavram: [
      {
        s: "def f(a, b=2) için hangi çağrı hata verir?",
        d: "f()",
        y: {
          "f(1)": "b varsayılanı kullanır.",
          "f(b=5, a=1)": "Adla verince sıra önemsizdir.",
        },
        n: "a'nın varsayılanı yok; verilmesi zorunlu.",
        i: "Hangi parametre zorunlu?",
      },
      {
        s: "Varsayılan değer ne zaman oluşturulur?",
        d: "def satırı çalışırken, bir kez",
        y: {
          "Her çağrıda yeniden":
            "Liste tuzağı bu yüzden oluşur: yeniden oluşturulmaz.",
          "return satırında": "Dönüşle ilgisi yoktur.",
        },
        n: "Bütün çağrılar aynı varsayılan nesneyi kullanır.",
        i: "İkinci çağrıda neden [1, 2] çıktı?",
      },
      {
        s: "Adlı değer kullanmanın yararı nedir?",
        d: "Hangi değerin ne olduğu çağrıda okunur",
        y: {
          "Program hızlanır": "Hız için bir fark yaratmaz.",
          "Değer değiştirilemez olur": "Adla vermek değeri korumaz.",
        },
        n: "kutu(boy=4, en=5) yazımı açıklama gerektirmez.",
        i: "Okuyan kişiyi düşün.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 2, 9), int(r, 2, 6)];
        return {
          k: `
          def carp(x, y=10):
              return x * y

          print(carp(${a}))
          print(carp(${a}, ${b}))
          `,
          c: `${a * 10}\n${a * b}`,
          n: "İkinci değer verilmezse 10 kullanılır.",
          i: "Hangi çağrıda y verilmiş?",
          t: [
            [
              `${a * 10}\n${a * 10}`,
              "İkinci çağrıda y verildi; varsayılan kullanılmaz.",
            ],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 10, 20), int(r, 1, 9)];
        return {
          k: `
          def fark(ilk, son):
              return ilk - son

          print(fark(${a}, ${b}))
          print(fark(son=${a}, ilk=${b}))
          `,
          c: `${a - b}\n${b - a}`,
          n: "Adla verilen değer, sırasına değil adına göre yerleşir.",
          i: "İkinci çağrıda ilk kaç?",
          t: [[`${a - b}\n${a - b}`, "İkinci çağrıda ilk küçük değeri aldı."]],
        };
      },
      (r) => {
        const s = pick(r, ["a", "b", "c"]);
        return {
          k: `
          def biriktir(x, l=[]):
              l.append(x)
              return len(l)

          biriktir("${s}")
          biriktir("${s}")
          print(biriktir("${s}"))
          `,
          c: "3",
          n: "Üç çağrı da aynı varsayılan listeyi kullandı.",
          i: "Varsayılan liste kaç kez oluşturuldu?",
          t: [["1", "Varsayılan liste her çağrıda yeniden oluşmaz."]],
        };
      },
    ],
    bosluk: [
      (r) => {
        const n = int(r, 40, 90);
        return {
          s: "Kalite verilmezse 80 kullanılsın.",
          k: `
          def kaydet(ad, ___):
              return f"{ad}: {kalite}"

          print(kaydet("a.jpg"))
          print(kaydet("b.jpg", ${n}))
          `,
          a: [["kalite=80"]],
          c: `a.jpg: 80\nb.jpg: ${n}`,
          n: "Varsayılan değer tanımda = ile verilir.",
          i: "Parametre adı, eşittir, değer.",
          t: [[0, ["kalite"], "Varsayılan yoksa ilk çağrı TypeError verir."]],
        };
      },
      {
        s: "Her çağrı kendi listesiyle başlasın.",
        k: `
        def ekle(x, l=None):
            if l is ___:
                l = []
            l.append(x)
            return l

        ekle(1)
        print(ekle(2))
        `,
        a: [["None"]],
        c: "[2]",
        n: "Liste verilmediyse gövdede yenisi oluşturulur.",
        i: "“Değer yok” anlamındaki sözcük.",
        t: [
          [
            0,
            ["[]"],
            "is aynı nesne olup olmadığına bakar; yeni bir listeyle hiç eşleşmez.",
          ],
        ],
      },
      {
        s: "İstenen sayıda değer alsın.",
        k: `
        def topla(___):
            return sum(sayilar)

        print(topla(1, 2, 3))
        `,
        a: [["*sayilar"]],
        c: "6",
        n: "Yıldız, sıralı değerleri bir demette toplar.",
        i: "Parametrenin önüne tek işaret gelir.",
        t: [
          [
            0,
            ["sayilar"],
            "Yıldızsız parametre tek değer alır; üç değer TypeError verir.",
          ],
        ],
      },
    ],
    kaynaklar: [
      egitmen(
        "controlflow.html#more-on-defining-functions",
        "Varsayılan ve adlı değerler",
      ),
    ],
  }),

  ders("p04-hata-yakalama", {
    neden:
      "Kullanıcı sayı yerine harf yazabilir, dosya silinmiş olabilir. Beklenen hataları yakalayan program durmaz, ne yapılacağını söyler.",
    nerede: "Kullanıcı girişi, dosya ve ağ işlemleri, dışarıdan gelen veri.",
    hedefler: [
      "try ve except ile belirli hatayı yakalar.",
      "raise ile kendi hatasını bildirir.",
      "Her hatayı susturmanın zararını açıklar.",
    ],
    on: ["p04-parametreler"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Dene ve yakala",
        "try bloğundaki satır hata verirse kalan satırlar atlanır ve türü uyan except bloğuna geçilir. Program durmaz.",
        `
        def sayiya(metin):
            try:
                return int(metin)
            except ValueError:
                return None

        print(sayiya("42"))
        print(sayiya("kırk"))
        `,
        `
        42
        None
        `,
      ),
      bolum(
        "Doğru değer gelene kadar sormak",
        "while, try ve break birlikte dayanıklı bir giriş kurar. Hata olursa uyarı yazılır ve döngü başa döner.",
        `
        while True:
            try:
                yas = int(input("Yaşın: "))
                break
            except ValueError:
                print("Lütfen sayı yaz")
        print("Kaydedildi:", yas)
        `,
        `
        Yaşın: on
        Lütfen sayı yaz
        Yaşın: 17
        Kaydedildi: 17
        `,
        { input: ["on", "17"] },
      ),
    ],
    ayrinti: [
      bolum(
        "Hatanın açıklamasını almak",
        "as ile hatayı bir ada bağlarsan iletisini yazdırabilirsin. Birden çok except farklı hatalara farklı yanıt verir.",
        `
        for bolen in (2, 0):
            try:
                print(10 / bolen)
            except ZeroDivisionError as hata:
                print("Bölünemedi:", hata)
        `,
        `
        5.0
        Bölünemedi: division by zero
        `,
      ),
      bolum(
        "Kendi hatanı bildirmek",
        "Fonksiyonuna geçersiz bir değer gelirse raise ile hata oluştur. Böylece yanlış, uzakta bir yerde değil oluştuğu yerde görünür.",
        `
        def cek(bakiye, tutar):
            if tutar > bakiye:
                raise ValueError("Bakiye yetersiz")
            return bakiye - tutar

        print(cek(100, 30))
        print(cek(100, 300))
        `,
        "70",
        { hata: "ValueError: Bakiye yetersiz" },
      ),
      bolum(
        "Her şeyi susturma",
        "Türsüz except bütün hataları yakalar; harf hatanı bile gizler. Aşağıda asıl sorun, tanımsız fiyt adıdır ama program bunu “sayı değil” diye bildirir. Yalnız beklediğin türü yakala.",
        `
        fiyat = "50"
        try:
            print(int(fiyt) * 2)
        except:
            print("Sayı değil")
        `,
        "Sayı değil",
      ),
    ],
    terimler: [
      [
        "hata yakalama",
        "exception handling",
        "Çalışırken çıkan hatayı karşılayıp programı sürdürmek.",
      ],
      ["hata oluşturma", "raise", "Geçersiz durumu hatayla bildirmek."],
    ],
    hatalar: [
      [
        "Türsüz except yazmak",
        "Harf hataları ve beklenmeyen sorunlar gizlenir.",
        "except ValueError gibi türü belirt.",
      ],
      [
        "try bloğuna bütün programı koymak",
        "Hatanın hangi satırdan geldiği belirsizleşir.",
        "Yalnız hata verebilecek satırı al.",
      ],
      [
        "Yakalayıp hiçbir şey yapmamak",
        "Sorun sessizce kaybolur, sonuç yanlış çıkar.",
        "Kullanıcıya bildir ya da kaydet.",
      ],
    ],
    gercek: [
      "Ödeme sayfası bağlantı hatasını yakalar ve “tekrar dene” der; sipariş kaybolmaz.",
      "Veri aktaran program bozuk satırı atlar, satır numarasını kayıt dosyasına yazar.",
    ],
    kavram: [
      {
        s: "try içindeki ikinci satır hata verirse üçüncü satıra ne olur?",
        d: "Atlanır",
        y: {
          "Yine çalışır": "Hata çıkınca try bloğunun kalanı bırakılır.",
          "except'ten sonra çalışır": "except bitince try bloğuna dönülmez.",
        },
        n: "Akış doğrudan uyan except bloğuna geçer.",
        i: "“Kalan satırlar” cümlesine bak.",
      },
      {
        s: "Neden except yerine except ValueError yazılır?",
        d: "Beklenmeyen hatalar gizlenmesin diye",
        y: {
          "Daha kısa olduğu için": "Daha uzundur.",
          "Türsüz except geçersiz olduğu için":
            "Yazım geçerlidir ama sakıncalıdır.",
        },
        n: "Yalnız ne yapacağını bildiğin hatayı yakala.",
        i: "Son bölümdeki harf hatasını düşün.",
      },
      {
        s: "raise ne yapar?",
        d: "Bir hata oluşturur",
        y: {
          "Hatayı yakalar": "Yakalayan except'tir.",
          "Programı yeniden başlatır": "Yakalanmazsa program durur.",
        },
        n: "Çağıran kod bu hatayı yakalayabilir.",
        i: "Bakiye örneğine bak.",
      },
    ],
    cikti: [
      (r) => {
        const [a, m] = [int(r, 2, 20), pick(r, ["iki", "çok", "az"])];
        return {
          k: `
          for s in ("${a}", "${m}"):
              try:
                  print(int(s) + 1)
              except ValueError:
                  print("geçersiz")
          `,
          c: `${a + 1}\ngeçersiz`,
          n: "İlk metin sayıya çevrilir, ikincisi ValueError verir ve yakalanır.",
          i: "Hangi metin sayıya çevrilemez?",
        };
      },
      (r) => {
        const a = int(r, 2, 9);
        return {
          k: `
          try:
              print("A")
              print(${a} / 0)
              print("B")
          except ZeroDivisionError:
              print("C")
          print("D")
          `,
          c: "A\nC\nD",
          n: "Hatadan sonraki B atlanır; except çalışır ve program sürer.",
          i: "Hata hangi satırda çıkıyor?",
          t: [
            ["A\nB\nC\nD", "Hatadan sonra try bloğunun kalanı çalışmaz."],
            ["A\nC", "Hata yakalandı; program durmaz."],
          ],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          def denetle(x):
              if x < 0:
                  raise ValueError("eksi olamaz")
              return x

          try:
              print(denetle(${n}))
              print(denetle(-${n}))
          except ValueError as h:
              print("Hata:", h)
          `,
          c: `${n}\nHata: eksi olamaz`,
          n: "İkinci çağrı hata oluşturur; iletisi yazdırılır.",
          i: "Hangi çağrı koşula takılır?",
        };
      },
    ],
    bosluk: [
      {
        s: "Hatayı yakala.",
        k: `
        try:
            print(int("x"))
        ___ ValueError:
            print("Sayı değil")
        `,
        a: [["except"]],
        c: "Sayı değil",
        n: "try bloğundaki hatayı except karşılar.",
        i: "“Dışında, hariç” anlamındaki sözcük.",
        t: [[0, ["catch"], "catch C++ ve JavaScript'te kullanılır."]],
      },
      (r) => {
        const y = int(r, 130, 200);
        return {
          s: "Geçersiz yaşta hata oluştur.",
          k: `
          def kaydet(yas):
              if yas > 120:
                  ___ ValueError("Yaş çok büyük")
              return yas

          try:
              kaydet(${y})
          except ValueError as h:
              print(h)
          `,
          a: [["raise"]],
          c: "Yaş çok büyük",
          n: "raise, belirttiğin türde hata oluşturur.",
          i: "“Yükselt, ortaya at” anlamında.",
          t: [
            [0, ["return"], "return hatayı değer gibi döndürür; yakalanmaz."],
            [0, ["throw"], "throw C++ ve JavaScript'te kullanılır."],
          ],
        };
      },
      {
        s: "Sıfıra bölmeyi türüyle yakala.",
        k: `
        try:
            print(1 / 0)
        except ___:
            print("Bölünemez")
        `,
        a: [["ZeroDivisionError", "ArithmeticError"]],
        c: "Bölünemez",
        n: "Sıfıra bölme ZeroDivisionError türündedir.",
        i: "Sıfır ve bölme sözcüklerinin İngilizcesi, sonuna Error.",
        t: [
          [0, ["ValueError"], "Bu hata ValueError türünde değil; yakalanmaz."],
        ],
      },
    ],
    kaynaklar: [
      egitmen("errors.html#handling-exceptions", "Hataları karşılamak"),
      kitaplik("exceptions.html", "Yerleşik hatalar"),
    ],
  }),
);
