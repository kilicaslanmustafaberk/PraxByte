/** P01 Değerler: değişkenler, sayılar, metinler, girdi ve dönüşüm. */
import { bolum, ders, dersler, egitmen, int, kitaplik, pick } from "./ortak.ts";

export const LESSONS = dersler(
  ders("p01-degiskenler", {
    neden:
      "Program, bir değeri sonra yeniden kullanabilmek için ona ad verir. Ad sayesinde fiyat bir yerde değişince her hesap doğru kalır.",
    nerede: "Her programda: sayaç, kullanıcı adı, toplam, ayar.",
    hedefler: [
      "Değişken oluşturur ve değerini günceller.",
      "Atamanın kopyalama değil ad verme olduğunu açıklar.",
    ],
    on: ["p00-hata-okuma"],
    sure: 25,
    zorluk: 1,
    giris: [
      bolum(
        "Değere ad vermek",
        "= işareti eşitlik sormaz. Önce sağ taraf hesaplanır, sonra sonuç soldaki ada bağlanır. Aynı ad yeni bir değere bağlanınca eskisi bırakılır.",
        `
        fiyat = 80
        adet = 3
        tutar = fiyat * adet
        print(tutar)
        adet = 4
        print(tutar)
        `,
        `
        240
        240
        `,
        {
          not: "adet değişince tutar kendiliğinden değişmez; hesap yalnız üçüncü satırda yapıldı.",
        },
      ),
      bolum(
        "Kendi değerini kullanarak güncelleme",
        "sayac = sayac + 1 satırında önce sağdaki eski değer okunur, sonra yeni değer yazılır. += aynı işin kısa yazımıdır.",
        `
        sayac = 0
        sayac = sayac + 1
        sayac += 5
        print(sayac)
        `,
        "6",
      ),
    ],
    ayrinti: [
      bolum(
        "Değerin türü",
        "Her değerin bir türü vardır. type, türü gösterir. En sık dördü: int (tam sayı), float (ondalıklı sayı), str (metin), bool (doğru ya da yanlış).",
        `
        print(type(12))
        print(type(3.5))
        print(type("Ada"))
        print(type(True))
        `,
        `
        <class 'int'>
        <class 'float'>
        <class 'str'>
        <class 'bool'>
        `,
      ),
      bolum(
        "Ad kuralları",
        "Ad harfle ya da alt çizgiyle başlar; içinde harf, rakam ve alt çizgi olabilir. Boşluk ve tire olmaz. Python'da birden çok sözcük alt çizgiyle bağlanır: ogrenci_sayisi. for, if gibi ayrılmış sözcükler ad olamaz.",
        `
        ogrenci_sayisi = 24
        2sinif = "A"
        `,
        "",
        { hata: "SyntaxError: invalid decimal literal" },
      ),
      bolum(
        "Değerleri değiş tokuş etmek",
        "Python'da birden çok ada aynı satırda değer verilebilir. Sağ taraf bütünüyle hesaplandıktan sonra dağıtıldığı için ara değişkene gerek kalmaz.",
        `
        sol = "çay"
        sag = "kahve"
        sol, sag = sag, sol
        print(sol, sag)
        `,
        "kahve çay",
      ),
    ],
    terimler: [
      ["değişken", "variable", "Bir değere verilen ad."],
      ["atama", "assignment", "= ile sağdaki değeri soldaki ada bağlamak."],
      [
        "tür",
        "type",
        "Değerin ne olduğunu ve onunla ne yapılabileceğini belirler.",
      ],
    ],
    hatalar: [
      [
        "= ile == işaretini karıştırmak",
        "Tek eşittir değer verir, çift eşittir karşılaştırır.",
        "Karşılaştırırken == yaz.",
      ],
      [
        "Hesabın kendiliğinden güncelleneceğini sanmak",
        "Değişken formülü değil sonucu tutar.",
        "Değer değişince hesabı yeniden yap.",
      ],
      [
        "Hazır adları kullanmak: list = 5",
        "Python'un kendi list aracını o dosyada kullanamaz hâle gelirsin.",
        "Anlamlı başka bir ad seç: liste, sayilar.",
      ],
    ],
    gercek: [
      "Bir oyunda puan değişkeni her altında artar; ekranda hep son değeri görünür.",
      "KDV oranı tek bir değişkende durursa, oran değiştiğinde yalnız o satır düzeltilir.",
    ],
    kavram: [
      {
        s: "x = x + 2 satırında önce ne olur?",
        d: "Sağdaki x + 2 hesaplanır",
        y: {
          "x ile x + 2 karşılaştırılır":
            "Karşılaştırma çift eşittirle yapılır.",
          "x silinir": "Eski değer, hesap bitene kadar kullanılır.",
        },
        n: "Önce sağ taraf hesaplanır, sonuç sola bağlanır.",
        i: "Eşittirin hangi yanı önce okunur?",
      },
      {
        s: "Hangisi geçerli bir değişken adıdır?",
        d: "sinif_2",
        y: {
          "2sinif": "Ad rakamla başlayamaz.",
          "sinif-2": "Tire çıkarma işareti sayılır.",
          "sinif 2": "Adda boşluk olmaz.",
        },
        n: "Harfle başlar; rakam ve alt çizgi içerebilir.",
        i: "İlk karaktere ve özel işaretlere bak.",
      },
      {
        s: "type(7.0) hangi türü gösterir?",
        d: "float",
        y: {
          int: "Noktalı yazılan sayı tam değerli olsa da float olur.",
          str: "Tırnak yok; metin değil.",
        },
        n: "Ondalık nokta, değeri float yapar.",
        i: "Nokta neyi değiştirir?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 5, 20), int(r, 2, 9)];
        return {
          k: `
          puan = ${a}
          puan += ${b}
          eski = puan
          puan = puan * 2
          print(eski, puan)
          `,
          c: `${a + b} ${(a + b) * 2}`,
          n: "eski, ikiye katlanmadan önceki değeri tutar.",
          i: "Her satırdan sonra puan kaç, not al.",
          t: [
            [
              `${(a + b) * 2} ${(a + b) * 2}`,
              "eski sonradan değişmez; atandığı andaki değeri tutar.",
            ],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 10, 19)];
        return {
          k: `
          a = ${a}
          b = ${b}
          a, b = b, a
          print(a - b)
          `,
          c: `${b - a}`,
          n: "Değerler yer değiştirir; a büyük olanı alır.",
          i: "Üçüncü satırdan sonra a kaç?",
          t: [[`${a - b}`, "Üçüncü satır değerleri değiş tokuş etti."]],
        };
      },
      (r) => {
        const [a, b, c] = [int(r, 10, 50), int(r, 2, 5), int(r, 6, 9)];
        return {
          k: `
          fiyat = ${a}
          adet = ${b}
          tutar = fiyat * adet
          adet = ${c}
          print(tutar)
          `,
          c: `${a * b}`,
          n: "tutar, adet değişmeden önce hesaplandı.",
          i: "Çarpma hangi satırda yapıldı?",
          t: [
            [`${a * c}`, "adet sonradan değişti; tutar yeniden hesaplanmadı."],
          ],
        };
      },
    ],
    bosluk: [
      (r) => {
        const a = int(r, 3, 30);
        return {
          s: "Stoğu kısa yazımla 5 artır.",
          k: `
          stok = ${a}
          stok ___ 5
          print(stok)
          `,
          a: [["+="]],
          c: `${a + 5}`,
          n: "stok += 5, stok = stok + 5 demektir.",
          i: "Artı ve eşittir yan yana.",
          t: [
            [
              0,
              ["=+"],
              "=+ 5 yalnız artı beş değerini atar; eski stok kaybolur.",
            ],
          ],
        };
      },
      {
        s: "Değerin türünü yazdır.",
        k: `print(___("merhaba"))`,
        a: [["type"]],
        c: "<class 'str'>",
        n: "type, değerin türünü verir.",
        i: "İngilizcede “tür” sözcüğü.",
      },
      {
        s: "İki değişkenin değerini tek satırda değiştir.",
        k: `
        ilk, son = "Ada", "Can"
        ilk, son = ___
        print(ilk, son)
        `,
        a: [["son, ilk", "(son, ilk)"]],
        c: "Can Ada",
        n: "Sağ taraf önce hesaplanır, sonra sırayla dağıtılır.",
        i: "Adları ters sırayla yaz.",
        t: [[0, ["ilk, son"], "Aynı sıra yazılırsa hiçbir şey değişmez."]],
      },
    ],
    kaynaklar: [
      egitmen(
        "introduction.html#using-python-as-a-calculator",
        "Sayılar ve değişkenler",
      ),
      kitaplik("functions.html#type", "type"),
    ],
  }),

  ders("p01-sayilar", {
    neden:
      "Tutar, ortalama, kalan süre: hesap yapan her program sayılarla çalışır. İki bölme işlecinin farkını bilmek birçok hatayı önler.",
    nerede:
      "Fiyat hesabı, sayfa sayısı bulma, çift mi tek mi denetimi, süreyi saat ve dakikaya ayırma.",
    hedefler: [
      "Aritmetik işleçleri ve önceliği kullanır.",
      "/ , // ve % farkını açıklar.",
      "Ondalıklı sayının neden tam olmayabildiğini söyler.",
    ],
    on: ["p01-degiskenler"],
    sure: 30,
    zorluk: 1,
    giris: [
      bolum(
        "İki bölme, bir kalan",
        "/ her zaman ondalıklı sonuç verir. // sonucu aşağı yuvarlar. % ise kalanı bulur. Üçü birlikte “kaç kutu dolar, kaç tane artar” sorusunu yanıtlar.",
        `
        yumurta = 20
        print(yumurta / 6)
        print(yumurta // 6)
        print(yumurta % 6)
        `,
        `
        3.3333333333333335
        3
        2
        `,
      ),
      bolum(
        "Öncelik ve üs",
        "Önce üs (**), sonra çarpma ve bölme, en son toplama ve çıkarma yapılır. Ayraç sırayı değiştirir. Emin değilsen ayraç koy; okuyan da rahat eder.",
        `
        print(2 + 3 * 4)
        print((2 + 3) * 4)
        print(2 ** 10)
        `,
        `
        14
        20
        1024
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Süreyi parçalara ayırmak",
        "// ve % birlikte kullanılınca büyük birim ile kalanı ayrılır. divmod ikisini tek seferde verir.",
        `
        dakika = 135
        saat = dakika // 60
        kalan = dakika % 60
        print(saat, "saat", kalan, "dakika")
        print(divmod(135, 60))
        `,
        `
        2 saat 15 dakika
        (2, 15)
        `,
      ),
      bolum(
        "Ondalıklı sayılar ve yuvarlama",
        "Bilgisayar float değerlerini ikilik tabanda saklar; 0.1 gibi bir sayı ikilikte tam yazılamaz ve küçük bir fark kalır. Sonucu gösterirken round ile yuvarla. Para hesabında kuruşu tam sayı olarak tutmak ya da decimal kitaplığını kullanmak daha güvenlidir.",
        `
        toplam = 0.1 + 0.2
        print(toplam)
        print(round(toplam, 2))
        print(toplam == 0.3)
        `,
        `
        0.30000000000000004
        0.3
        False
        `,
      ),
      bolum(
        "Eksi sayılarda bölme",
        "// sıfıra doğru değil, aşağıya doğru yuvarlar. Bu yüzden -7 // 2 sonucu -4 olur. Kalan da buna uyar ve bölenin işaretini taşır. C++ ve JavaScript'te sonuç farklıdır.",
        `
        print(-7 // 2)
        print(-7 % 2)
        print(int(-7 / 2))
        `,
        `
        -4
        1
        -3
        `,
      ),
    ],
    terimler: [
      [
        "tam sayı",
        "int",
        "Ondalık kısmı olmayan sayı; Python'da basamak sınırı yoktur.",
      ],
      [
        "ondalıklı sayı",
        "float",
        "Kesirli kısmı olan ve yaklaşık saklanan sayı.",
      ],
      ["kalan", "modulo", "% işlecinin verdiği, bölmeden artan değer."],
      [
        "işleç önceliği",
        "operator precedence",
        "Birden çok işleç varken hangisinin önce yapılacağı.",
      ],
    ],
    hatalar: [
      [
        "Adet hesabında / kullanmak",
        "Sonuç 3.0 gibi ondalıklı olur; listede sıra numarası olarak kullanılamaz.",
        "Tam sayı gerekiyorsa // kullan.",
      ],
      [
        "0.1 + 0.2 == 0.3 koşuluna güvenmek",
        "Küçük saklama farkı sonucu yanlış yapar.",
        "round ile yuvarla ya da math.isclose kullan.",
      ],
      [
        "Ondalığı virgülle yazmak: 3,5",
        "Python virgülü ayırıcı sayar ve iki ayrı değer görür.",
        "Nokta kullan: 3.5.",
      ],
    ],
    gercek: [
      "Kargo programı, 50 kitabın 12'lik kutulara nasıl sığacağını 50 // 12 ve 50 % 12 ile bulur.",
      "Takvim uygulaması, 100 gün sonrasının hangi güne geldiğini % 7 ile hesaplar.",
    ],
    kavram: [
      {
        s: "Bir sayının çift olduğunu hangi koşul söyler?",
        d: "sayi % 2 == 0",
        y: {
          "sayi / 2 == 0": "Bu yalnız sayi sıfırken doğrudur.",
          "sayi // 2 == 1": "Bu yalnız 2 ve 3 için doğrudur.",
        },
        n: "İkiye bölümünden kalan sıfırsa sayı çifttir.",
        i: "Bölümü değil kalanı düşün.",
      },
      {
        s: "8 / 2 işleminin sonucu nedir?",
        d: "4.0",
        y: {
          "4": "/ sonucu her zaman float olur.",
          "Hata verir": "Bölme geçerlidir.",
        },
        n: "Tam bölünse bile / ondalıklı sayı verir.",
        i: "Hangi bölme tam sayı verir?",
      },
      {
        s: "0.1 + 0.2 == 0.3 neden False olur?",
        d: "Ondalıklı sayılar ikilikte yaklaşık saklanır",
        y: {
          "Python toplamayı yanlış yapar":
            "Toplama doğru; saklanan değerler yaklaşık.",
          "== yalnız tam sayılarla çalışır": "== her türle çalışır.",
        },
        n: "Saklama farkı çok küçüktür ama eşitliği bozar.",
        i: "Çıktıdaki uzun sayıya bak.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 20, 60), int(r, 3, 9)];
        return {
          k: `
          kitap = ${a}
          kutu = ${b}
          print(kitap // kutu)
          print(kitap % kutu)
          `,
          c: `${Math.floor(a / b)}\n${a % b}`,
          n: "// dolan kutu sayısını, % artan kitabı verir.",
          i: `${a} içinde ${b} kaç kez var, kaç artıyor?`,
        };
      },
      (r) => {
        const [a, b, c] = [int(r, 2, 9), int(r, 2, 9), int(r, 2, 9)];
        return {
          k: `
          print(${a} + ${b} * ${c})
          print((${a} + ${b}) * ${c})
          `,
          c: `${a + b * c}\n${(a + b) * c}`,
          n: "Ayraç yoksa önce çarpma yapılır.",
          i: "Hangi işlem önce yapılır?",
          t: [
            [
              `${(a + b) * c}\n${(a + b) * c}`,
              "İlk satırda ayraç yok; önce çarpma yapılır.",
            ],
          ],
        };
      },
      (r) => {
        const a = int(r, 2, 30) * 2;
        return {
          k: `print(${a} / 2, ${a} // 2)`,
          c: `${a / 2}.0 ${a / 2}`,
          n: "/ ondalıklı, // tam sayı verir.",
          i: "Hangi sonuçta .0 görünür?",
          t: [
            [
              `${a / 2} ${a / 2}`,
              "/ işlecinin sonucu float olduğu için .0 ile yazılır.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      (r) => {
        const d = int(r, 70, 300);
        return {
          s: "Dakikayı saat ve kalan dakikaya ayır.",
          k: `
          dakika = ${d}
          print(dakika ___ 60, dakika ___ 60)
          `,
          a: [["//"], ["%"]],
          c: `${Math.floor(d / 60)} ${d % 60}`,
          n: "Önce tam bölüm, sonra kalan.",
          i: "Biri tam bölme, öteki kalan işleci.",
          t: [[0, ["/"], "Tek eğik çizgi ondalıklı sonuç verir."]],
        };
      },
      {
        s: "Sonucu iki basamağa yuvarla.",
        k: `
        ortalama = 10 / 3
        print(___(ortalama, 2))
        `,
        a: [["round"]],
        c: "3.33",
        n: "round(sayi, 2), noktadan sonra iki basamak bırakır.",
        i: "“Yuvarla” anlamındaki İngilizce sözcük.",
        t: [
          [
            0,
            ["int"],
            "int ondalığı tümüyle atar ve ikinci değeri böyle almaz.",
          ],
        ],
      },
      (r) => {
        const n = int(r, 2, 5);
        return {
          s: `${n} üssü 3 değerini hesapla.`,
          k: `print(${n} ___ 3)`,
          a: [["**"]],
          c: `${n ** 3}`,
          n: "** üs alır.",
          i: "Çarpma işareti iki kez.",
          t: [[0, ["^"], "^ Python'da üs değil, bit işlecidir."]],
        };
      },
    ],
    kaynaklar: [
      egitmen("introduction.html#numbers", "Sayılar"),
      egitmen("floatingpoint.html", "Ondalıklı sayıların sınırları"),
      kitaplik("stdtypes.html#numeric-types-int-float-complex", "Sayı türleri"),
    ],
  }),

  ders("p01-metinler", {
    neden:
      "Ad, adres, ileti, dosya yolu: verinin büyük bölümü metindir. Metni birleştirmek, parçalamak ve düzgün göstermek her programın işidir.",
    nerede: "Kullanıcı adı denetimi, fiş yazdırma, arama, dosya adları.",
    hedefler: [
      "f-string ile değerleri metne yerleştirir.",
      "Sıra numarasıyla harfe ulaşır, sık metotları kullanır.",
    ],
    on: ["p01-sayilar"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "f-string: metnin içine değer",
        "Tırnağın önüne f koyunca süslü ayraç içindeki ifade hesaplanıp metne yerleşir. İki noktadan sonra biçim yazılır: .2f iki ondalık basamak demektir.",
        `
        urun = "Defter"
        fiyat = 34.5
        adet = 3
        print(f"{adet} {urun}: {fiyat * adet:.2f} lira")
        `,
        "3 Defter: 103.50 lira",
      ),
      bolum(
        "Harfe sıra numarasıyla ulaşmak",
        "Sıra sıfırdan başlar: ilk harf 0, ikinci harf 1. Eksi sayılar sondan sayar; -1 son harftir. len, karakter sayısını verir.",
        `
        ad = "Elif"
        print(ad[0], ad[1], ad[-1])
        print(len(ad))
        `,
        `
        E l f
        4
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Metotlar yeni metin verir",
        "Metin değiştirilemez (immutable). upper, strip, replace gibi metotlar asıl metne dokunmaz, yeni bir metin döndürür. Sonucu kullanacaksan bir ada bağla.",
        `
        ham = "  ayşe@ornek.com "
        ham.strip()
        print("[" + ham + "]")
        temiz = ham.strip()
        print("[" + temiz + "]")
        print(temiz.replace("ayşe", "ali"))
        `,
        `
        [  ayşe@ornek.com ]
        [ayşe@ornek.com]
        ali@ornek.com
        `,
      ),
      bolum(
        "Parçalamak ve birleştirmek",
        "split metni parçalara ayırıp liste verir; join listedeki parçaları araya bir metin koyarak birleştirir. in ise bir parçanın metinde geçip geçmediğini söyler.",
        `
        satir = "süt,ekmek,peynir"
        parcalar = satir.split(",")
        print(parcalar)
        print(" + ".join(parcalar))
        print("ekmek" in satir)
        `,
        `
        ['süt', 'ekmek', 'peynir']
        süt + ekmek + peynir
        True
        `,
      ),
      bolum(
        "Büyük harf ve Türkçe",
        "upper dilden bağımsız çalışır: i harfinin büyüğünü İ değil I yapar. Türkçe bir metinde bunu bilerek kullan; gerekiyorsa önce i harfini İ ile değiştir.",
        `
        sehir = "izmir"
        print(sehir.upper())
        print(sehir.replace("i", "İ").upper())
        `,
        `
        IZMIR
        İZMİR
        `,
      ),
    ],
    terimler: [
      ["metin", "string (str)", "Tırnak içinde yazılan karakter dizisi."],
      ["sıra numarası", "index", "Karakterin yeri; sıfırdan başlar."],
      [
        "metot",
        "method",
        "Değerin ardından noktayla çağrılan fonksiyon: ad.upper().",
      ],
      [
        "değiştirilemez",
        "immutable",
        "Oluştuktan sonra içeriği değişmeyen değer.",
      ],
    ],
    hatalar: [
      [
        "f harfini unutmak",
        "Süslü ayraç ve ad olduğu gibi yazılır.",
        "Tırnağın önüne f koy.",
      ],
      [
        "Metotun metni değiştirdiğini sanmak",
        "Metot yeni metin döndürür, asıl metin aynı kalır.",
        "Sonucu ata: ad = ad.strip().",
      ],
      [
        "Metinle sayıyı + ile birleştirmek",
        "TypeError çıkar; türler farklıdır.",
        "f-string kullan ya da str ile çevir.",
      ],
    ],
    gercek: [
      "Kayıt formu, e-postanın başında ve sonunda kalan boşluğu strip ile temizler.",
      'Banka dökümündeki her satır split(";") ile sütunlara ayrılır.',
    ],
    kavram: [
      {
        s: "ad = 'Deniz' iken ad[1] nedir?",
        d: "e",
        y: { D: "D'nin sırası 0.", n: "n'nin sırası 2." },
        n: "Sıra sıfırdan başladığı için 1 ikinci harftir.",
        i: "İlk harfin numarası kaç?",
      },
      {
        s: "s.upper() yazıp sonucu kullanmazsan s ne olur?",
        d: "Hiç değişmez",
        y: {
          "Büyük harfe döner":
            "Metin değiştirilemez; metot yeni metin döndürür.",
          "Boş metin olur": "Metot asıl değere dokunmaz.",
        },
        n: "Sonucu bir ada bağlamazsan kaybolur.",
        i: "Metin değiştirilebilir mi?",
      },
      {
        s: "Değeri metnin içine yerleştiren yazım hangisi?",
        d: 'f"Toplam {t}"',
        y: {
          '"Toplam {t}"': "f olmadan süslü ayraç olduğu gibi kalır.",
          'f"Toplam t"': "Süslü ayraç yok; t harfi yazılır.",
        },
        n: "Hem f hem süslü ayraç gerekir.",
        i: "İki işarete birden ihtiyaç var.",
      },
    ],
    cikti: [
      (r) => {
        const s = pick(r, ["kalem", "defter", "silgi", "cetvel"]);
        return {
          k: `
          s = "${s}"
          print(s[0], s[-1], len(s))
          `,
          c: `${s[0]} ${s.at(-1)} ${s.length}`,
          n: "0 ilk, -1 son karakterdir; len sayıyı verir.",
          i: "Harfleri sırayla say.",
          t: [[`${s[1]} ${s.at(-1)} ${s.length}`, "İlk harfin sırası 0'dır."]],
        };
      },
      (r) => {
        const [f, a] = [int(r, 10, 90), int(r, 2, 6)];
        return {
          k: `
          fiyat = ${f}
          adet = ${a}
          print(f"{adet} adet: {fiyat * adet:.1f}")
          `,
          c: `${a} adet: ${f * a}.0`,
          n: ".1f, sonucu bir ondalık basamakla yazar.",
          i: "Önce çarp, sonra biçimi uygula.",
          t: [
            [`${a} adet: ${f * a}`, ".1f noktadan sonra bir basamak yazdırır."],
          ],
        };
      },
      (r) => {
        const s = pick(r, ["ada", "ece", "can"]);
        return {
          k: `
          ad = "${s}"
          ad.upper()
          print(ad)
          ad = ad.upper()
          print(ad)
          `,
          c: `${s}\n${s.toUpperCase()}`,
          n: "İlk çağrının sonucu kullanılmadı; ikincisi ad değişkenine bağlandı.",
          i: "Hangi satır sonucu saklıyor?",
          t: [
            [
              `${s.toUpperCase()}\n${s.toUpperCase()}`,
              "Metot asıl metni değiştirmez.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      (r) => {
        const n = int(r, 60, 100);
        return {
          s: "Değer metnin içine yerleşsin.",
          k: `
          puan = ${n}
          print(___"Puanın: {puan}")
          `,
          a: [["f", "F"]],
          c: `Puanın: ${n}`,
          n: "f harfi süslü ayraçları hesaplatır.",
          i: "Tırnağın önündeki tek harf.",
        };
      },
      {
        s: "Virgülle ayrılmış metni parçala.",
        k: `
        renkler = "mavi,yeşil,sarı".___(",")
        print(renkler[1])
        `,
        a: [["split"]],
        c: "yeşil",
        n: "split, verilen işaretten bölüp liste döndürür.",
        i: "“Böl” anlamındaki metot.",
        t: [[0, ["join"], "join birleştirir, bölmez."]],
      },
      {
        s: "Baştaki ve sondaki boşlukları temizle.",
        k: `
        kod = "  TR34 "
        print("[" + kod.___() + "]")
        `,
        a: [["strip"]],
        c: "[TR34]",
        n: "strip iki uçtaki boşlukları atar; ortadakilere dokunmaz.",
        i: "“Soymak” anlamına gelir.",
      },
    ],
    kaynaklar: [
      egitmen("introduction.html#text", "Metinler"),
      egitmen("inputoutput.html#formatted-string-literals", "f-string"),
      kitaplik("stdtypes.html#string-methods", "Metin metotları"),
    ],
  }),

  ders("p01-girdi-ve-donusum", {
    neden:
      "Kullanıcının yazdığı değerle çalışan program herkes için işe yarar. Yazılan her şey metin olarak gelir; sayı gerekiyorsa çevirmen gerekir.",
    nerede:
      "Konsol programlarında soru sormada, dosyadan okunan sayıları hesaba katmada.",
    hedefler: [
      "input ile kullanıcıdan değer alır.",
      "int, float ve str ile tür dönüştürür.",
    ],
    on: ["p01-metinler"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "Kullanıcıya sormak",
        "input, ayraç içindeki soruyu yazar ve Enter tuşuna kadar bekler. Yazılan metni döndürür.",
        `
        ad = input("Adın: ")
        print(f"Merhaba {ad}")
        `,
        `
        Adın: Ece
        Merhaba Ece
        `,
        { input: ["Ece"] },
      ),
      bolum(
        "Gelen değer hep metindir",
        "5 yazılsa bile input “5” metnini verir. İki metin toplanınca yan yana gelir. Hesap için int ya da float ile çevir.",
        `
        a = input("İlk sayı: ")
        b = input("İkinci sayı: ")
        print(a + b)
        print(int(a) + int(b))
        `,
        `
        İlk sayı: 5
        İkinci sayı: 7
        57
        12
        `,
        { input: ["5", "7"] },
      ),
    ],
    ayrinti: [
      bolum(
        "Çevrilemeyen değer",
        "int yalnız tam sayıya benzeyen metni çevirir. Harf ya da ondalık nokta varsa ValueError çıkar. Ondalıklı giriş bekliyorsan float kullan; Türkçe klavyeden gelen virgülü noktaya çevir.",
        `
        kilo = "72,5"
        print(float(kilo.replace(",", ".")))
        print(int("yetmiş"))
        `,
        "72.5",
        {
          hata: "ValueError: invalid literal for int() with base 10: 'yetmiş'",
        },
      ),
      bolum(
        "int yuvarlamaz, keser",
        "Ondalıklı sayı int ile çevrilince noktadan sonrası atılır. Yuvarlamak istiyorsan round kullan. round tam ortadaki değerleri en yakın çift sayıya götürür.",
        `
        print(int(3.9))
        print(round(3.9))
        print(round(2.5), round(3.5))
        `,
        `
        3
        4
        2 4
        `,
      ),
      bolum(
        "Boş giriş ve bool",
        "Kullanıcı yalnız Enter tuşuna basarsa boş metin gelir. bool, değerin doğru sayılıp sayılmadığını gösterir: boş metin ve sıfır yanlış, ötekiler doğru sayılır. Dikkat: “0” dolu bir metindir.",
        `
        print(bool(""))
        print(bool("0"))
        print(bool(0))
        `,
        `
        False
        True
        False
        `,
      ),
    ],
    terimler: [
      ["girdi", "input", "Programa dışarıdan gelen değer."],
      [
        "tür dönüşümü",
        "type conversion",
        "Değeri başka bir türe çevirmek: int('5').",
      ],
    ],
    hatalar: [
      [
        "Girdiyi çevirmeden hesaplamak",
        "Metinler yan yana eklenir ya da TypeError çıkar.",
        "int(input(...)) ya da float(input(...)) yaz.",
      ],
      [
        "int('3.5') yazmak",
        "Metinde nokta var; int bunu kabul etmez.",
        "Önce float ile çevir.",
      ],
      [
        "Boş girişi düşünmemek",
        "int('') ValueError verir.",
        "Çevirmeden önce boş olup olmadığına bak.",
      ],
    ],
    gercek: [
      "Restoran hesabını bölen küçük program tutarı float, kişi sayısını int olarak alır.",
      "Ölçüm cihazının dosyasındaki “23.4” değeri, ortalama alınmadan önce float ile çevrilir.",
    ],
    kavram: [
      {
        s: "Kullanıcı 8 yazarsa input ne döndürür?",
        d: "“8” metnini",
        y: {
          "8 tam sayısını": "input türü tahmin etmez; hep metin verir.",
          "8.0 değerini": "Ondalıklı sayı için float gerekir.",
        },
        n: "input her zaman str döndürür.",
        i: "Dönüşüm yapmadan toplarsan ne olur?",
      },
      {
        s: "int(7.8) kaçtır?",
        d: "7",
        y: {
          "8": "int yuvarlamaz.",
          "Hata verir":
            "Ondalıklı sayı çevrilebilir; ondalıklı metin çevrilemez.",
        },
        n: "Noktadan sonrası atılır.",
        i: "Kesme mi, yuvarlama mı?",
      },
      {
        s: "Hangisi ValueError verir?",
        d: 'int("3.5")',
        y: {
          'float("3.5")': "float ondalıklı metni çevirir.",
          "int(3.5)": "Sayı olan 3.5 kesilerek 3 olur.",
        },
        n: "int, nokta içeren metni kabul etmez.",
        i: "Tırnaklı ve noktalı olana bak.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 2, 9), int(r, 2, 9)];
        return {
          k: `
          a = input()
          b = input()
          print(a + b)
          print(int(a) * int(b))
          `,
          g: [String(a), String(b)],
          c: `${a}${b}\n${a * b}`,
          n: "İlk satır metinleri yan yana koyar, ikincisi sayıları çarpar.",
          i: "Hangi satırda dönüşüm var?",
          t: [[`${a + b}\n${a * b}`, "a + b yapılırken ikisi de metindi."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 2, 9), int(r, 6, 9)];
        return {
          k: `
          olcum = ${a}.${b}
          print(int(olcum))
          print(round(olcum))
          `,
          c: `${a}\n${a + 1}`,
          n: "int keser, round en yakın tam sayıya gider.",
          i: "İkisi farklı sonuç verir.",
          t: [[`${a + 1}\n${a + 1}`, "int yukarı yuvarlamaz."]],
        };
      },
      (r) => {
        const y = int(r, 2000, 2012);
        return {
          k: `
          yil = int(input())
          print("Yaş:", 2026 - yil)
          `,
          g: [String(y)],
          c: `Yaş: ${2026 - y}`,
          n: "Metin önce sayıya çevrildi, sonra çıkarma yapıldı.",
          i: "2026'dan çıkar.",
        };
      },
    ],
    bosluk: [
      (r) => {
        const a = int(r, 3, 30);
        return {
          s: "Metin olarak gelen adedi hesaba kat.",
          k: `
          gelen = "${a}"
          print(___(gelen) * 10)
          `,
          a: [["int"]],
          c: `${a * 10}`,
          n: "Tam sayı için int kullanılır.",
          i: "Tam sayıya çeviren ad.",
          t: [[0, ["str"], "Metin 10 ile çarpılınca on kez yan yana yazılır."]],
        };
      },
      {
        s: "Virgüllü yazılan sayıyı ondalıklı sayıya çevir.",
        k: `
        yazi = "4,5"
        print(___(yazi.replace(",", ".")) * 2)
        `,
        a: [["float"]],
        c: "9.0",
        n: "float ondalıklı metni sayıya çevirir.",
        i: "Ondalıklı sayı türünün adı.",
        t: [[0, ["int"], "int nokta içeren metni çeviremez."]],
      },
      {
        s: "Sayıyı metne çevirip birleştir.",
        k: `
        no = 7
        print("Masa " + ___(no))
        `,
        a: [["str"]],
        c: "Masa 7",
        n: "+ iki metni birleştirir; bu yüzden sayı metne çevrilir.",
        i: "Metin türünün kısa adı.",
        t: [[0, ["int"], "no zaten sayı; gereken metin."]],
      },
    ],
    kaynaklar: [
      kitaplik("functions.html#input", "input"),
      kitaplik("functions.html#int", "int"),
      kitaplik("stdtypes.html#truth-value-testing", "Doğruluk değeri"),
    ],
  }),
);
