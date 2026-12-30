/** P05 Metin ve liste işleme: metin yöntemleri, biçimli yazma, üretimle yeni topluluk, sıralama, iç içe veri. */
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
  ders("p05-metin-yontemleri", {
    neden:
      "Kullanıcının yazdığı metin hemen hiçbir zaman temiz gelmez: başında boşluk, karışık harf, virgülle bitişik değerler olur. Metin yöntemleri bu veriyi işlenebilir parçalara çevirir.",
    nerede:
      "Form ve arama kutularında, kayıt dosyası incelerken, toplu ad ve adres düzeltirken.",
    hedefler: [
      "strip, split, join ve replace ile metni temizler ve böler.",
      "Metin yöntemlerinin yeni metin ürettiğini, eskisini değiştirmediğini açıklar.",
      "find ile in arasındaki farkı bilerek arama yapar.",
    ],
    on: ["p04-hata-yakalama", "p01-metinler"],
    sure: 35,
    zorluk: 2,
    giris: [
      bolum(
        "Temizle, böl, birleştir",
        "strip baştaki ve sondaki boşlukları atar. split metni verilen ayraçtan böler ve liste verir. join tersini yapar: listedeki metinleri araya koyduğu işaretle birleştirir. join, ayracın yöntemidir; bu yüzden ayraç başa yazılır.",
        `
        satir = "  ekmek, süt ,peynir "
        parcalar = satir.strip().split(",")
        print(parcalar)

        temiz = [p.strip() for p in parcalar]
        print(" | ".join(temiz))
        `,
        `
        ['ekmek', ' süt ', 'peynir']
        ekmek | süt | peynir
        `,
      ),
      bolum(
        "Metin yerinde değişmez",
        "Python'da metin değiştirilemez. replace, upper ve strip gibi yöntemler yeni bir metin döndürür. Sonucu bir ada bağlamazsan yaptığın iş kaybolur.",
        `
        ad = "ali veli"
        ad.replace("veli", "can")
        print(ad)

        ad = ad.replace("veli", "can")
        print(ad)
        `,
        `
        ali veli
        ali can
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Aramak: in, find, startswith",
        "Yalnız var mı diye soruyorsan in yeter ve okunuşu en açık olandır. Yeri gerekiyorsa find ilk bulunan sırayı verir; bulamazsa -1 döner. Adın ya da uzantının başına ve sonuna bakmak için startswith ve endswith vardır.",
        `
        dosya = "rapor_2026.csv"
        print("2026" in dosya)
        print(dosya.find("_"), dosya.find("x"))
        print(dosya.endswith(".csv"))
        `,
        `
        True
        5 -1
        True
        `,
      ),
      bolum(
        "Ayraçsız split",
        "split() içine bir şey yazmazsan metin her türlü boşluktan bölünür ve art arda boşluklar tek sayılır. split(' ') ise her boşlukta böler ve arada boş metinler bırakır.",
        `
        m = "bir  iki   üç"
        print(m.split())
        print(m.split(" "))
        `,
        `
        ['bir', 'iki', 'üç']
        ['bir', '', 'iki', '', '', 'üç']
        `,
      ),
      bolum(
        "Türkçe büyük ve küçük harf",
        "upper ve lower İngilizce kurala göre çalışır: i harfi I olur, İ olmaz. Yalnız karşılaştırma için iki tarafı da aynı yöntemle çevirmek yeter. Ekranda göstereceğin metinde i ve ı harflerini önce kendin değiştir.",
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
      [
        "metin yöntemi",
        "string method",
        "Metnin adından sonra noktayla çağrılan hazır işlem; önceki derslerdeki adıyla metot.",
      ],
      [
        "ayraç",
        "separator",
        "Metnin nereden bölüneceğini ya da araya ne konacağını belirten işaret.",
      ],
      [
        "değiştirilemez",
        "immutable",
        "Oluştuktan sonra içeriği değişmeyen; her işlemde yenisi üretilen değer.",
      ],
    ],
    hatalar: [
      [
        "ad.strip() yazıp sonucu saklamamak",
        "Yöntem yeni metin döndürür, ad aynı kalır.",
        "ad = ad.strip() yaz.",
      ],
      [
        "liste.join(',')",
        "join listenin değil ayracın yöntemidir; AttributeError çıkar.",
        "','.join(liste) yaz.",
      ],
      [
        "Sayı listesini join ile birleştirmek",
        "join yalnız metin kabul eder; TypeError çıkar.",
        "Önce her sayıyı str ile metne çevir.",
      ],
    ],
    gercek: [
      "Bir satış sitesi arama kutusuna yazılan metni temizleyip küçük harfe çevirir; “ Telefon ” ile “telefon” aynı sonucu verir.",
      "Muhasebe programı dışarıdan gelen “ad;tutar;tarih” satırlarını split ile sütunlara ayırır.",
    ],
    kavram: [
      {
        s: "s.replace('a', 'b') satırından sonra s değişir mi?",
        d: "Hayır, yeni metin döner",
        y: {
          "Evet, yerinde değişir": "Metin değiştirilemez bir türdür.",
          "Yalnız a geçiyorsa değişir":
            "Geçse de s aynı kalır; sonuç ayrıca döner.",
        },
        n: "Kalıcı olması için s = s.replace('a', 'b') yazılır.",
        i: "“Metin yerinde değişmez” örneğinin ilk çıktısına bak.",
      },
      {
        s: "find aradığını bulamazsa ne döner?",
        d: "-1",
        y: {
          "0": "0 bulundu demektir: aranan metin en başta.",
          Hata: "Hata veren yöntem index'tir; find -1 döndürür.",
        },
        n: "Bu yüzden if s.find('x'): yazmak yanlıştır; -1 de doğru sayılır.",
        i: "“rapor_2026.csv” içinde x aranınca ne yazdı?",
      },
      {
        s: "Hangisi listedeki adları aralarına tire koyarak birleştirir?",
        d: "'-'.join(adlar)",
        y: {
          "adlar.join('-')": "Listenin join yöntemi yoktur.",
          "adlar + '-'": "Liste ile metin toplanmaz.",
        },
        n: "Ayraç başta, liste ayraçların içinde durur.",
        i: "join kimin yöntemi?",
      },
    ],
    cikti: [
      (r) => {
        const l = pick(r, [
          ["elma", "armut", "kiraz"],
          ["kedi", "köpek", "kuş"],
          ["mavi", "yeşil", "sarı"],
        ]);
        return {
          k: `
          s = "${l.join(";")}"
          p = s.split(";")
          print(len(p), p[1])
          `,
          c: `3 ${l[1]}`,
          n: "İki ayraç üç parça verir; p[1] ikinci parçadır.",
          i: "Kaç noktalı virgül var, kaç parça olur?",
          t: [
            [`2 ${l[1]}`, "Ayraç sayısı 2, parça sayısı 3'tür."],
            [`3 ${l[0]}`, "Sayma 0'dan başlar; p[1] ikincidir."],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 10, 49), int(r, 50, 99)];
        return {
          k: `
          kod = " ${a}-${b} "
          kod.strip()
          print(len(kod))
          `,
          c: "7",
          n: "strip sonucu saklanmadığı için kod'daki iki boşluk durur: 5 karakter ve 2 boşluk.",
          i: "strip kod'u değiştirir mi?",
          t: [["5", "Sonuç bir ada bağlanmadı; boşluklar hâlâ yerinde."]],
        };
      },
      (r) => {
        const [a, b, c] = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          sayilar = [${a}, ${b}, ${c}]
          print("+".join([str(n) for n in sayilar]))
          print(sum(sayilar))
          `,
          c: `${a}+${b}+${c}\n${a + b + c}`,
          n: "join yalnız metinleri yan yana koyar, toplama yapmaz.",
          i: "join'in verdiği şey sayı mı, metin mi?",
          t: [
            [
              `${a + b + c}\n${a + b + c}`,
              "+ burada yalnız araya konan işarettir.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Satırı virgülden böl, parçaları temizle.",
        k: `
        satir = "Ada, Can , Efe"
        adlar = [p.___() for p in satir.___(",")]
        print(adlar)
        `,
        a: [["strip"], ["split"]],
        c: "['Ada', 'Can', 'Efe']",
        n: "split böler, strip her parçanın kenar boşluklarını atar.",
        i: "Biri böler, öteki kenarları temizler.",
        t: [[0, ["upper"], "upper harfleri büyütür, boşlukları atmaz."]],
      },
      {
        s: "Adları aralarına tire koyarak birleştir.",
        k: `
        adlar = ["ada", "can"]
        print(___.___(adlar))
        `,
        a: [['"-"', "'-'"], ["join"]],
        c: "ada-can",
        n: "Ayraç join yönteminin sahibidir.",
        i: "Önce ayraç, sonra yöntem adı.",
        t: [[0, ['""'], "Boş ayraçla adlar bitişik yazılır."]],
      },
      {
        s: "Dosya .txt ile bitiyorsa Metin yazsın.",
        k: `
        ad = "not.txt"
        if ad.___(".txt"):
            print("Metin")
        else:
            print("Başka")
        `,
        a: [["endswith"]],
        c: "Metin",
        n: "endswith son bölümü denetler.",
        i: "“ile biter” anlamına gelen yöntem.",
        t: [[0, ["startswith"], "startswith başına bakar; ad n ile başlıyor."]],
      },
    ],
    kaynaklar: [
      kitaplik("stdtypes.html#string-methods", "Metin yöntemleri"),
      egitmen("introduction.html#text", "Metinler"),
    ],
  }),
  ders("p05-bicimli-yazma", {
    neden:
      "Hesap doğru olsa da 1249.9 yazan bir fatura yarım kalmış görünür. Biçim yazımı, sayıyı ve metni istenen genişlik ve basamakla gösterir.",
    nerede: "Fatura, tablo, rapor ve ekrana yazılan her sayıda.",
    hedefler: [
      "f-string içinde basamak, genişlik ve hizalama verir.",
      "Biçimin yalnız görünümü değiştirdiğini, değeri değiştirmediğini açıklar.",
      "Hizalı küçük bir tablo yazdırır.",
    ],
    on: ["p05-metin-yontemleri"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "İki noktadan sonrası biçimdir",
        "f-string'de değerden sonra iki nokta koyup biçim yazılır. .2f iki ondalık basamak demektir; f sabit noktalı yazım anlamına gelir. Virgül binlikleri ayırır. Python İngilizce düzeni kullanır; aynı tutar Türkçede 1.249,90 yazılır.",
        `
        tutar = 1249.9
        print(f"{tutar} TL")
        print(f"{tutar:.2f} TL")
        print(f"{tutar:,.2f} TL")
        `,
        `
        1249.9 TL
        1249.90 TL
        1,249.90 TL
        `,
      ),
      bolum(
        "Genişlik ve hizalama",
        "Sayı, en az kaç karakter yer kaplanacağını söyler. < sola, > sağa, ^ ortaya yaslar. Metin zaten daha uzunsa kesilmez.",
        `
        for ad, adet in [("çay", 5), ("kahve", 12)]:
            print(f"{ad:<8}|{adet:>4}")
        `,
        `
        çay     |   5
        kahve   |  12
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Görünüm değişir, değer değişmez",
        "Biçim yalnız yazılan metni belirler. Değişkendeki sayı aynı kalır; sonraki hesap yuvarlanmamış değerle yapılır. Kuruşu kuruşuna doğru para hesabı için tutarı tam sayı kuruş olarak saklamak daha güvenlidir.",
        `
        oran = 2 / 3
        print(f"{oran:.1f}")
        print(oran * 3)
        `,
        `
        0.7
        2.0
        `,
      ),
      bolum(
        "Yüzde ve sıfırla doldurma",
        "% biçimi değeri 100 ile çarpıp işareti kendisi koyar. 0 ile başlayan genişlik boşluk yerine sıfır yazar; saat ve sıra numarasında kullanılır.",
        `
        basari = 0.875
        print(f"{basari:.1%}")
        print(f"{7:02}:{5:02}")
        `,
        `
        87.5%
        07:05
        `,
      ),
      bolum(
        "Hata ararken = kısayolu",
        "Değerin arkasına = koyarsan f-string adı ve değeri birlikte yazar. Geçici denetim için print('x', x) yazmaktan kısadır.",
        `
        en, boy = 4, 6
        print(f"{en=} {boy=} {en * boy=}")
        `,
        "en=4 boy=6 en * boy=24",
      ),
    ],
    terimler: [
      [
        "biçim belirtimi",
        "format specification",
        "f-string'de iki noktadan sonra yazılan, görünümü belirleyen bölüm.",
      ],
      [
        "hizalama",
        "alignment",
        "Metnin ayrılan genişlikte sola, sağa ya da ortaya yaslanması.",
      ],
    ],
    hatalar: [
      [
        "Metne .2f vermek",
        "Metin ondalık biçimle yazılmaz; ValueError çıkar.",
        "Önce float ile sayıya çevir.",
      ],
      [
        "Yuvarlanmış metinle hesap yapmak",
        "f-string metin üretir; metinle toplama yapılmaz.",
        "Hesabı sayıyla yap, en sonda biçimle.",
      ],
      [
        "%'yi elle çarpmak: f'{oran * 100:%}'",
        "% zaten 100 ile çarpar; sonuç yüz kat büyür.",
        "f'{oran:%}' yaz.",
      ],
    ],
    gercek: [
      "Market fişinde ürün adları sola, fiyatlar sağa yaslanır; toplam göz ucuyla okunur.",
      "Yedek dosyaları yedek_007 gibi sıfırla doldurulmuş adla sıralı kalır.",
    ],
    kavram: [
      {
        s: "f'{x:.2f}' yazınca x'in değeri değişir mi?",
        d: "Hayır, yalnız yazılan metin değişir",
        y: {
          "Evet, iki basamağa yuvarlanır": "Yuvarlanan, üretilen metindir.",
          "Yalnız x tam sayıysa": "Tür fark etmez; x'e dokunulmaz.",
        },
        n: "Değeri yuvarlamak için round kullanılır.",
        i: "2 / 3 örneğinde ikinci satır ne yazdı?",
      },
      {
        s: "f'{ad:<10}' ne yapar?",
        d: "Adı sola yaslar, en az 10 karakter yer ayırır",
        y: {
          "Adın ilk 10 harfini alır":
            "Genişlik kesmez; kesmek için dilim gerekir.",
          "Adı sağa yaslar": "Sağa yaslayan işaret > olur.",
        },
        n: "Kalan yer boşlukla dolar.",
        i: "İşaretin sivri ucu metnin yaslandığı yanı gösterir.",
      },
      {
        s: "0.25 değerini 25% olarak yazdıran hangisi?",
        d: "f'{0.25:.0%}'",
        y: {
          "f'{0.25:.0f}%'": "Bu 0% yazar; değer 100 ile çarpılmaz.",
          "f'{25:%}'": "25, 2500% olarak yazılır.",
        },
        n: "% biçimi 100 ile çarpar ve işareti ekler.",
        i: "Çarpma işini kim yapıyor?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 40);
        return {
          k: `
          fiyat = ${n}.5
          print(f"{fiyat:.2f}")
          `,
          c: `${n}.50`,
          n: ".2f her zaman iki basamak yazar.",
          i: "Noktadan sonra kaç basamak isteniyor?",
          t: [[`${n}.5`, "Eksik basamak sıfırla tamamlanır."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          print(f"{${a}:03}-{${b}:>3}")
          `,
          c: `00${a}-  ${b}`,
          n: "03 sıfırla, >3 boşlukla üç karaktere tamamlar.",
          i: "Hangisi sıfır, hangisi boşluk koyar?",
          t: [[`00${a}-00${b}`, "İkinci biçimde 0 yok; boşluk konur."]],
        };
      },
      (r) => {
        const n = pick(r, [0.2, 0.4, 0.6, 0.8]);
        return {
          k: `
          oran = ${n}
          print(f"{oran:.0%}")
          print(oran)
          `,
          c: `${Math.round(n * 100)}%\n${n}`,
          n: "Biçim yalnız ilk yazılanı etkiler; oran aynı kalır.",
          i: "İkinci print hangi değeri görüyor?",
          t: [
            [
              `${Math.round(n * 100)}%\n${Math.round(n * 100)}`,
              "oran değişkeni çarpılmadı.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Tutarı iki ondalık basamakla yaz.",
        k: `
        tutar = 18.5
        print(f"{tutar:___}")
        `,
        a: [[".2f"]],
        c: "18.50",
        n: "Nokta basamak sayısını, f sabit noktalı yazımı belirtir.",
        i: "Nokta, basamak sayısı, harf.",
        t: [
          [0, [".1f"], "Tek basamak yazar: 18.5."],
          [0, ["2f"], "Noktasız 2, basamak değil genişliktir."],
        ],
      },
      {
        s: "Sayıyı 5 karakterlik alanda sağa yasla.",
        k: `
        print(f"[{42:___5}]")
        `,
        a: [[">"]],
        c: "[   42]",
        n: "> sağa yaslar.",
        i: "Hangi işaret sağı gösterir?",
        t: [[0, ["<"], "Sola yaslar: [42   ]."]],
      },
      {
        s: "Dakikayı her zaman iki haneli yaz.",
        k: `
        saat, dakika = 9, 5
        print(f"{saat}:{dakika:___}")
        `,
        a: [["02", "02d"]],
        c: "9:05",
        n: "0 doldurma karakteri, 2 genişliktir.",
        i: "Boş yeri sıfır doldursun.",
        t: [[0, ["2"], "Sıfır yazılmazsa boşluk konur: 9: 5."]],
      },
    ],
    kaynaklar: [
      kitaplik(
        "string.html#format-specification-mini-language",
        "Biçim belirtimi",
      ),
      egitmen("inputoutput.html#formatted-string-literals", "f-string"),
    ],
  }),
  ders("p05-uretimle-topluluk", {
    neden:
      "Bir listeden süzülmüş ya da dönüştürülmüş yeni bir liste kurmak en sık yapılan iştir. Üretim yazımı (comprehension) bunu tek okunur satıra indirir.",
    nerede:
      "Veri süzerken, dosyadan gelen metinleri sayıya çevirirken, hızlı arama sözlüğü kurarken.",
    hedefler: [
      "Döngüyle kurulan listeyi üretim yazımına çevirir.",
      "Süzme koşulu ile dönüştürme koşulunu doğru yere koyar.",
      "Sözlük ve küme üretimini kullanır; ne zaman döngüye döneceğini bilir.",
    ],
    on: ["p05-metin-yontemleri", "p03-dilim-ve-gezme"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "Döngüden üretime",
        "Boş liste aç, gez, ekle: üretim yazımı bu üç adımı birleştirir. Önce ne üretileceği, sonra nereden geleceği, en sonda hangilerinin alınacağı yazılır.",
        `
        notlar = [45, 80, 62, 30]

        gecen = []
        for n in notlar:
            if n >= 50:
                gecen.append(n)
        print(gecen)

        print([n for n in notlar if n >= 50])
        `,
        `
        [80, 62]
        [80, 62]
        `,
      ),
      bolum(
        "Süzmek ile seçmek ayrı şeydir",
        "Sondaki if bazı değerleri dışarıda bırakır. Baştaki if ve else ise hiçbir değeri atmaz; her biri için hangi sonucun yazılacağını seçer.",
        `
        notlar = [45, 80, 62]
        print([n for n in notlar if n >= 50])
        print(["geçti" if n >= 50 else "kaldı" for n in notlar])
        `,
        `
        [80, 62]
        ['kaldı', 'geçti', 'geçti']
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Sözlük ve küme üretmek",
        "Süslü ayraç içinde anahtar: değer yazarsan sözlük, tek değer yazarsan küme oluşur. Küme tekrarları kendiliğinden atar.",
        `
        urunler = [("çay", 15), ("kahve", 60), ("su", 10)]
        fiyat = {ad: f for ad, f in urunler}
        print(fiyat["kahve"])

        harf = {ad[0] for ad, f in urunler}
        print(len(harf))
        `,
        `
        60
        3
        `,
      ),
      bolum(
        "enumerate ve zip ile",
        "enumerate sıra numarasını, zip iki listenin aynı sıradaki değerlerini birlikte verir. zip kısa olan liste bitince durur; uzunluklar farklıysa kalan değerler sessizce atlanır.",
        `
        adlar = ["Ada", "Can", "Efe"]
        puan = [90, 70]
        print([f"{no}. {ad}" for no, ad in enumerate(adlar, 1)])
        print({a: p for a, p in zip(adlar, puan)})
        `,
        `
        ['1. Ada', '2. Can', '3. Efe']
        {'Ada': 90, 'Can': 70}
        `,
      ),
      bolum(
        "Ne zaman döngü daha iyidir?",
        "Satırda iki for ve bir koşul varsa okuyan durup çözmek zorunda kalır. Ekrana yazmak ya da dosyaya kaydetmek gibi yan işler için de üretim yazımı kullanılmaz; o iş döngünündür.",
        `
        tablo = [[1, 2], [3, 4]]
        duz = [n for satir in tablo for n in satir]
        print(duz)

        duz = []
        for satir in tablo:
            duz.extend(satir)
        print(duz)
        `,
        `
        [1, 2, 3, 4]
        [1, 2, 3, 4]
        `,
      ),
    ],
    terimler: [
      [
        "liste üretimi",
        "list comprehension",
        "Köşeli ayraç içinde for ile yeni liste kuran kısa yazım.",
      ],
      [
        "sözlük üretimi",
        "dictionary comprehension",
        "Süslü ayraçta anahtar ve değer üreterek sözlük kuran yazım.",
      ],
      ["süzme", "filtering", "Yalnız koşula uyan değerleri almak."],
    ],
    hatalar: [
      [
        "[n for n in l if n > 5 else 0]",
        "Sondaki if else almaz; SyntaxError çıkar.",
        "[n if n > 5 else 0 for n in l] yaz.",
      ],
      [
        "Üretimle ekrana yazmak: [print(x) for x in l]",
        "None dolu gereksiz bir liste oluşur.",
        "Düz for döngüsü kullan.",
      ],
      [
        "zip'in fazlalığı atladığını unutmak",
        "Eksik puanlı öğrenci sonuçtan sessizce düşer.",
        "Uzunlukları denetle ya da zip(a, b, strict=True) yaz.",
      ],
    ],
    gercek: [
      "Bir rapor ekranı yalnız bu ayın satışlarını süzer, tutarları alır ve toplar.",
      "Ürün listesi koddan ürüne giden bir sözlüğe çevrilir; barkod okununca ürün hemen bulunur.",
    ],
    kavram: [
      {
        s: "[x * 2 for x in l if x > 0] hangi sırayla okunur?",
        d: "l'yi gez, 0'dan büyükleri al, iki katını yaz",
        y: {
          "İki katını al, sonra 0'dan büyükse yaz":
            "Koşul x'e bakar, x * 2'ye değil.",
          "Önce bütün katları hesapla":
            "Koşula uymayan değer için hesap yapılmaz.",
        },
        n: "Gezme, süzme, üretme sırası vardır.",
        i: "Aynı işi yapan döngüyü düşün.",
      },
      {
        s: "Listenin uzunluğu değişmeden her değerin yerine sonuç yazılacak. Koşul nereye gelir?",
        d: "Başa, else ile birlikte",
        y: {
          "Sona, for'dan sonra": "Sondaki if değerleri atar, uzunluk değişir.",
          "Fark etmez": "İki yer iki ayrı iş yapar.",
        },
        n: "Seçim başta, süzme sonda olur.",
        i: "“geçti / kaldı” örneğinde kaç sonuç vardı?",
      },
      {
        s: "{s[0] for s in ['at', 'ay', 'bal']} kaç öğelidir?",
        d: "2",
        y: {
          "3": "a harfi iki kez üretilir ama kümede bir kez durur.",
          "1": "b harfi de vardır.",
        },
        n: "Küme tekrarları tutmaz: a ve b.",
        i: "Süslü ayraçta tek değer ne oluşturur?",
      },
    ],
    cikti: [
      (r) => {
        const l = [int(r, 1, 5), int(r, 6, 9), int(r, 1, 5), int(r, 6, 9)];
        return {
          k: `
          l = [${l.join(", ")}]
          print([x * 10 for x in l if x > 5])
          `,
          c: `[${l
            .filter((x) => x > 5)
            .map((x) => x * 10)
            .join(", ")}]`,
          n: "Önce 5'ten büyükler süzülür, sonra 10 ile çarpılır.",
          i: "Kaç değer koşuldan geçiyor?",
          t: [
            [
              `[${l.map((x) => x * 10).join(", ")}]`,
              "Koşul küçük değerleri dışarıda bırakır.",
            ],
          ],
        };
      },
      (r) => {
        const l = [int(r, 1, 4), int(r, 5, 9), int(r, 1, 4)];
        return {
          k: `
          l = [${l.join(", ")}]
          print([x if x > 4 else 0 for x in l])
          `,
          c: `[${l.map((x) => (x > 4 ? x : 0)).join(", ")}]`,
          n: "Baştaki koşul değer atmaz, yerine 0 yazar.",
          i: "Sonucun uzunluğu kaç?",
          t: [
            [
              `[${l.filter((x) => x > 4).join(", ")}]`,
              "Süzme yok; her değer için bir sonuç var.",
            ],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          d = {k: v for k, v in zip(["x", "y", "z"], [${a}, ${b}])}
          print(len(d), d["y"])
          `,
          c: `2 ${b}`,
          n: "zip kısa liste bitince durur; z eklenmez.",
          i: "İkinci listede kaç değer var?",
          t: [[`3 ${b}`, "z için eş değer olmadığından çift oluşmaz."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Metinleri sayıya çevir.",
        k: `
        ham = ["3", "8", "5"]
        sayi = [___(x) ___ x in ham]
        print(sum(sayi))
        `,
        a: [["int"], ["for"]],
        c: "16",
        n: "Her x int ile çevrilir ve listeye yazılır.",
        i: "Önce dönüşüm, sonra gezme sözcüğü.",
        t: [[0, ["str"], "Metin kalır; sum metinleri toplayamaz."]],
      },
      {
        s: "Yalnız 3 harften uzun adlar kalsın.",
        k: `
        adlar = ["Ada", "Kerem", "Ece", "Defne"]
        print([a for a in adlar ___ len(a) > 3])
        `,
        a: [["if"]],
        c: "['Kerem', 'Defne']",
        n: "Sondaki if süzer.",
        i: "Koşul sözcüğü.",
      },
      {
        s: "Addan uzunluğa giden sözlük kur.",
        k: `
        adlar = ["Ada", "Kerem"]
        print({a___ len(a) for a in adlar})
        `,
        a: [[":"]],
        c: "{'Ada': 3, 'Kerem': 5}",
        n: "İki nokta anahtarla değeri ayırır.",
        i: "Sözlükte anahtarla değerin arasında ne var?",
      },
    ],
    kaynaklar: [
      egitmen("datastructures.html#list-comprehensions", "Liste üretimi"),
      kitaplik("functions.html#zip", "zip"),
    ],
  }),
  ders("p05-siralama-ve-lambda", {
    neden:
      "Ürünleri fiyata, öğrencileri nota göre dizmek için her seferinde sıralama yöntemi yazılmaz. sorted'a neye bakacağını söylemek yeter.",
    nerede: "Listelerde, raporlarda, en yüksek ya da en yakın kaydı ararken.",
    hedefler: [
      "sort ile sorted arasındaki farkı bilerek seçer.",
      "key ile sıralama ölçütü verir; kısa ölçütü lambda ile yazar.",
      "İki ölçüte göre sıralar.",
    ],
    on: ["p05-uretimle-topluluk", "p04-parametreler"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "sort ve sorted",
        "sort listenin kendisini sıralar ve None döndürür. sorted yeni bir sıralı liste verir, eskisine dokunmaz. Özgün sıra sonra gerekecekse sorted kullan.",
        `
        l = [30, 10, 20]
        yeni = sorted(l)
        print(l, yeni)

        l.sort(reverse=True)
        print(l)
        `,
        `
        [30, 10, 20] [10, 20, 30]
        [30, 20, 10]
        `,
      ),
      bolum(
        "Neye göre? key",
        "key'e bir fonksiyon verilir; Python onu her öğe için çağırır ve dönen değerlere göre sıralar. Öğelerin kendisi değişmez. lambda, adı olmayan tek satırlık fonksiyondur: solda parametre, sağda dönen değer yazılır.",
        `
        urunler = [("çay", 15), ("kahve", 60), ("su", 10)]

        def fiyat(u):
            return u[1]

        print(sorted(urunler, key=fiyat))
        print(sorted(urunler, key=lambda u: u[1]))
        `,
        `
        [('su', 10), ('çay', 15), ('kahve', 60)]
        [('su', 10), ('çay', 15), ('kahve', 60)]
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "İki ölçüt",
        "key bir demet döndürürse önce ilk değere, eşitlikte ikinciye bakılır. Sayıyı eksiyle yazmak o ölçütü büyükten küçüğe çevirir.",
        `
        kisiler = [("Efe", 70), ("Ada", 90), ("Can", 70)]
        for ad, puan in sorted(kisiler, key=lambda k: (-k[1], k[0])):
            print(ad, puan)
        `,
        `
        Ada 90
        Can 70
        Efe 70
        `,
      ),
      bolum(
        "min ve max de key alır",
        "Yalnız en küçüğü ya da en büyüğü arıyorsan bütün listeyi sıralamak gerekmez.",
        `
        sehirler = {"Bursa": 3100000, "Rize": 340000, "Ankara": 5700000}
        print(max(sehirler, key=lambda s: sehirler[s]))
        print(min(["elma", "nar", "kiraz"], key=len))
        `,
        `
        Ankara
        nar
        `,
      ),
      bolum(
        "Türkçe harflerin sırası",
        "Python metni harflerin sayı koduna göre sıralar; ç, ş ve ı alfabedeki yerlerine değil sona gider. Kendi alfabene göre sıralamak için her harfin alfabedeki yerini veren bir key yazılır.",
        `
        ALFABE = "abcçdefgğhıijklmnoöprsştuüvyz"
        adlar = ["zeki", "çetin", "can"]
        print(sorted(adlar))
        print(sorted(adlar, key=lambda a: [ALFABE.find(h) for h in a]))
        `,
        `
        ['can', 'zeki', 'çetin']
        ['can', 'çetin', 'zeki']
        `,
      ),
    ],
    terimler: [
      [
        "sıralama ölçütü",
        "sort key",
        "Her öğe için hesaplanan ve sırayı belirleyen değer.",
      ],
      [
        "adsız fonksiyon",
        "lambda function",
        "lambda ile yazılan, tek ifadelik kısa fonksiyon.",
      ],
      [
        "kararlı sıralama",
        "stable sort",
        "Ölçütü eşit olan öğelerin eski sırasını koruyan sıralama.",
      ],
    ],
    hatalar: [
      [
        "l = l.sort()",
        "sort None döndürür; liste kaybolur.",
        "Yalnız l.sort() ya da l = sorted(l) yaz.",
      ],
      [
        "key=fiyat(u)",
        "Fonksiyonun kendisi yerine sonucu verilir.",
        "Ayraçsız key=fiyat yaz.",
      ],
      [
        "Metin olarak tutulan sayıları sıralamak",
        "'100', '9' değerinden önce gelir; harf harf karşılaştırılır.",
        "key=int ver ya da sayıya çevir.",
      ],
    ],
    gercek: [
      "Bir ilan sitesinde “en ucuz önce” düğmesi, ilanları fiyat ölçütüyle sıralar.",
      "Lig tablosu önce puana, eşitlikte averaja göre dizilir: iki ölçütlü sıralama.",
    ],
    kavram: [
      {
        s: "a = l.sort() satırından sonra a nedir?",
        d: "None",
        y: {
          "Sıralı liste": "Sıralanan l'nin kendisidir; sort bir şey döndürmez.",
          "Eski liste": "Eski sıra kalmaz ve a'ya liste verilmez.",
        },
        n: "Yeni liste isteyen sorted kullanır.",
        i: "sort yerinde mi çalışır?",
      },
      {
        s: "key=lambda u: u[1] ne anlama gelir?",
        d: "Her u için u[1] değerine göre sırala",
        y: {
          "Yalnız u[1] değerlerini döndür":
            "Öğeler bütün olarak kalır, ölçüt yalnız sırayı belirler.",
          "Listenin ikinci öğesini al": "u listenin değil, her öğenin adıdır.",
        },
        n: "Dönen demetler özgün hâliyle yazılır.",
        i: "Sonuçta ürün adları da duruyor mu?",
      },
      {
        s: "sorted(['10', '9', '2']) sonucu nedir?",
        d: "['10', '2', '9']",
        y: {
          "['2', '9', '10']":
            "Bunlar sayı değil metin; ilk karakterler karşılaştırılır.",
          "Hata verir":
            "Metinler sıralanabilir, yalnız sıra beklenenden farklıdır.",
        },
        n: "'1' karakteri '2'den önce gelir.",
        i: "Tırnaklara dikkat et.",
      },
    ],
    cikti: [
      (r) => {
        const l = pick(r, [
          ["incir", "nar", "elma"],
          ["masa", "ev", "kapı kolu"],
          ["pazartesi", "salı", "cuma günü"],
        ]);
        const s = [...l].sort((a, b) => a.length - b.length);
        return {
          k: `
          l = ${JSON.stringify(l).replaceAll(",", ", ")}
          print(sorted(l, key=len)[0])
          print(l[0])
          `,
          c: `${s[0]}\n${l[0]}`,
          n: "Uzunluğa göre ilk gelen en kısa olandır; l'nin sırası değişmez.",
          i: "sorted l'yi değiştirir mi?",
          t: [[`${s[0]}\n${s[0]}`, "sorted yeni liste verir; l aynı kalır."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 1, 4), int(r, 5, 9)];
        return {
          k: `
          p = [("A", ${b}), ("B", ${a}), ("C", ${b})]
          p.sort(key=lambda x: x[1])
          print([ad for ad, n in p])
          `,
          c: "['B', 'A', 'C']",
          n: "En küçük B'dir. A ile C eşit olduğu için aralarındaki eski sıra korunur.",
          i: "Eşit ölçütte sıra ne olur?",
          t: [["['A', 'C', 'B']", "Küçük olan önce gelir."]],
        };
      },
      (r) => {
        const n = int(r, 11, 19);
        return {
          k: `
          l = ["${n}", "3", "2"]
          print(sorted(l)[0], sorted(l, key=int)[0])
          `,
          c: `${n} 2`,
          n: "Metin sırasında '1' ile başlayan önce gelir; key=int sayı değerine bakar.",
          i: "İlk sıralama harf harf yapılıyor.",
          t: [["2 2", "key verilmeyince metin karşılaştırması yapılır."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Ürünleri fiyata göre pahalıdan ucuza diz.",
        k: `
        u = [("su", 10), ("kahve", 60), ("çay", 15)]
        for ad, f in sorted(u, ___=lambda x: x[1], ___=True):
            print(ad)
        `,
        a: [["key"], ["reverse"]],
        c: "kahve\nçay\nsu",
        n: "key ölçütü, reverse yönü verir.",
        i: "Biri ölçüt, öteki ters sıra.",
      },
      {
        s: "Listeyi yerinde sırala.",
        k: `
        l = [3, 1, 2]
        l.___()
        print(l)
        `,
        a: [["sort"]],
        c: "[1, 2, 3]",
        n: "sort listenin kendisini değiştirir.",
        i: "Yeni liste değil, l değişsin.",
        t: [[0, ["reverse"], "reverse yalnız ters çevirir: [2, 1, 3]."]],
      },
      {
        s: "En uzun adı bul.",
        k: `
        adlar = ["Ece", "Mustafa", "Ali"]
        print(___(adlar, key=___))
        `,
        a: [["max"], ["len"]],
        c: "Mustafa",
        n: "Ölçüt len olduğunda en büyük, en uzun demektir.",
        i: "Uzunluğu veren fonksiyonu ayraçsız yaz.",
        t: [[0, ["min"], "min en kısa adı verir."]],
      },
    ],
    kaynaklar: [
      belge("howto/sorting.html", "Sıralama rehberi"),
      egitmen("controlflow.html#lambda-expressions", "lambda"),
    ],
  }),
  ders("p05-ic-ice-veri", {
    neden:
      "Gerçek veri düz bir liste değildir: siparişin müşterisi, müşterinin adresi, siparişin birden çok ürünü olur. İç içe yapıda yolunu bulmak gerekir.",
    nerede:
      "JSON yanıtlarında, ayar dosyalarında, tablo ve oyun haritalarında.",
    hedefler: [
      "Listeli sözlük ve sözlüklü liste içinde adım adım ilerler.",
      "Eksik anahtarda program durmadan varsayılan değer alır.",
      "Sığ kopya ile derin kopya farkını açıklar.",
    ],
    on: ["p05-siralama-ve-lambda", "p03-sozlukler"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "Her adımda bir kat",
        "İç içe değere soldan sağa ulaşılır. Her köşeli ayraç bir kat içeri girer. Takılırsan ara sonucu bir ada bağlayıp türüne bak: sözlük mü, liste mi?",
        `
        siparis = {
            "no": 17,
            "musteri": {"ad": "Ada", "sehir": "Bursa"},
            "urunler": [{"ad": "defter", "adet": 2}, {"ad": "kalem", "adet": 5}],
        }
        print(siparis["musteri"]["sehir"])
        print(siparis["urunler"][1]["ad"])
        print(sum(u["adet"] for u in siparis["urunler"]))
        `,
        `
        Bursa
        kalem
        7
        `,
      ),
      bolum(
        "Eksik anahtar",
        "Dışarıdan gelen veride alan eksik olabilir. get, anahtar yoksa verdiğin değeri döndürür. İç katta da aramak için ilk get'e boş sözlük verilir.",
        `
        kisi = {"ad": "Can"}
        print(kisi.get("sehir", "bilinmiyor"))
        print(kisi.get("adres", {}).get("ilce", "yok"))
        `,
        `
        bilinmiyor
        yok
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Satır ve sütunlu tablo",
        "Listelerin listesi bir tablo gibi kullanılır: ilk sıra satırı, ikincisi sütunu verir. Sütun toplamı için her satırdan aynı sıradaki değer alınır.",
        `
        tablo = [
            [5, 3, 0],
            [2, 8, 1],
        ]
        print(tablo[1][2])
        print([sum(satir) for satir in tablo])
        print(sum(satir[0] for satir in tablo))
        `,
        `
        1
        [8, 11]
        7
        `,
      ),
      bolum(
        "Aynı listeyi üç kez koymak",
        "[[0] * 2] * 3 üç ayrı satır oluşturmaz; aynı satırı üç kez gösterir. Birini değiştirince hepsi değişmiş görünür. Üretim yazımı her turda yeni satır kurar.",
        `
        a = [[0] * 2] * 3
        a[0][0] = 9
        print(a)

        b = [[0] * 2 for _ in range(3)]
        b[0][0] = 9
        print(b)
        `,
        `
        [[9, 0], [9, 0], [9, 0]]
        [[9, 0], [0, 0], [0, 0]]
        `,
      ),
      bolum(
        "Sığ ve derin kopya",
        "copy yalnız en dıştaki yapıyı kopyalar; içteki listeler ortak kalır. Bütün katların ayrı olması gerekiyorsa copy modülündeki deepcopy kullanılır.",
        `
        import copy

        a = {"etiket": ["yeni"]}
        sig = a.copy()
        derin = copy.deepcopy(a)
        a["etiket"].append("indirim")
        print(sig["etiket"], derin["etiket"])
        `,
        "['yeni', 'indirim'] ['yeni']",
      ),
    ],
    terimler: [
      [
        "iç içe veri",
        "nested data",
        "İçinde başka liste ya da sözlük bulunan yapı.",
      ],
      [
        "sığ kopya",
        "shallow copy",
        "Yalnız dış yapıyı kopyalayan, iç yapıları ortak bırakan kopya.",
      ],
      [
        "derin kopya",
        "deep copy",
        "Bütün iç yapıları da ayrı ayrı kopyalayan kopya.",
      ],
    ],
    hatalar: [
      [
        "Listeye anahtarla ulaşmak: urunler['ad']",
        "Liste sıra numarası ister; TypeError çıkar.",
        "Önce sırayı seç: urunler[0]['ad'].",
      ],
      [
        "Tabloyu [[0] * n] * m ile kurmak",
        "Bütün satırlar aynı listedir.",
        "[[0] * n for _ in range(m)] yaz.",
      ],
      [
        "copy'nin iç listeyi de ayırdığını sanmak",
        "Özgün veri habersiz değişir.",
        "deepcopy kullan ya da yeni yapı kur.",
      ],
    ],
    gercek: [
      "Hava durumu servisinden gelen yanıtta sıcaklık üç kat içeridedir: yanit['gunler'][0]['sicaklik'].",
      "Sinema koltuk düzeni satır ve sütunlu bir tabloda tutulur; koltuk[2][5] tek bir yeri gösterir.",
    ],
    kavram: [
      {
        s: "v = {'a': [10, {'b': 5}]} için 5'e nasıl ulaşılır?",
        d: "v['a'][1]['b']",
        y: {
          "v['a']['b']": "v['a'] listedir; anahtarla değil sırayla ilerlenir.",
          "v[0][1]['b']": "v sözlüktür; ilk adımda anahtar gerekir.",
        },
        n: "Sözlükte anahtar, listede sıra kullanılır.",
        i: "Her katın türünü soldan sağa söyle.",
      },
      {
        s: "x = d.copy() sonrası x['l'].append(1) yazarsan d['l'] değişir mi?",
        d: "Evet, iç liste ortaktır",
        y: {
          "Hayır, x ayrı bir sözlüktür":
            "Dış sözlük ayrıdır, içindeki liste aynıdır.",
          "Hata verir": "İki sözlük de aynı listeyi gösterir; ekleme çalışır.",
        },
        n: "Sığ kopya yalnız ilk katı ayırır.",
        i: "“Sığ ve derin kopya” örneğinde hangi sonuç iki etiketliydi?",
      },
      {
        s: "d.get('x', {}).get('y') ifadesinde ilk get neden {} alır?",
        d: "x yoksa ikinci get çalışabilsin diye",
        y: {
          "x'i sözlüğe eklemek için": "get sözlüğü değiştirmez.",
          "Sonuç her zaman {} olsun diye": "x varsa onun değeri kullanılır.",
        },
        n: "Varsayılan None olsaydı None.get hata verirdi.",
        i: "None'ın get yöntemi var mı?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b, c, d] = [
          int(r, 1, 9),
          int(r, 1, 9),
          int(r, 1, 9),
          int(r, 1, 9),
        ];
        return {
          k: `
          t = [[${a}, ${b}], [${c}, ${d}]]
          print(t[1][0] + t[0][1])
          `,
          c: `${c + b}`,
          n: "t[1][0] ikinci satırın ilki, t[0][1] ilk satırın ikincisidir.",
          i: "İlk sayı satır, ikinci sayı sütun.",
          ...(a + d !== b + c
            ? {
                t: [[`${a + d}`, "Satır ve sütun sırası karışmış."]] as [
                  string,
                  string,
                ][],
              }
            : {}),
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          t = [[0] * 2] * 2
          t[0][1] = ${n}
          print(t[1])
          `,
          c: `[0, ${n}]`,
          n: "İki satır aynı listedir; değişiklik ikisinde de görünür.",
          i: "* 2 yeni liste mi kurar?",
          t: [
            ["[0, 0]", "Satırlar ayrı değil; aynı liste iki kez gösteriliyor."],
          ],
        };
      },
      (r) => {
        const [a, b] = [int(r, 10, 40), int(r, 41, 90)];
        return {
          k: `
          k = [{"ad": "A", "p": ${a}}, {"ad": "B", "p": ${b}}, {"ad": "C"}]
          print([x["ad"] for x in k if x.get("p", 0) > 40])
          `,
          c: "['B']",
          n: "C'de p yoktur, get 0 verir; yalnız B koşuldan geçer.",
          i: "C için get ne döndürür?",
          t: [["['B', 'C']", "Eksik değer 0 sayıldı, 40'tan büyük değil."]],
        };
      },
    ],
    bosluk: [
      {
        s: "İkinci ürünün adını yazdır.",
        k: `
        s = {"urunler": [{"ad": "su"}, {"ad": "çay"}]}
        print(s["___"][___]["ad"])
        `,
        a: [["urunler"], ["1", "-1"]],
        c: "çay",
        n: "Önce anahtar, sonra sıra, sonra yine anahtar.",
        i: "İkinci öğenin sırası kaçtır?",
        t: [[1, ["0"], "0 ilk ürünü verir."]],
      },
      {
        s: "Şehir yoksa - yazsın.",
        k: `
        kisi = {"ad": "Efe"}
        print(kisi.___("sehir", "___"))
        `,
        a: [["get"], ["-"]],
        c: "-",
        n: "get'in ikinci değeri, anahtar yokken kullanılır.",
        i: "Hata vermeden okuyan yöntem.",
      },
      {
        s: "Üç ayrı satırı olan tablo kur.",
        k: `
        t = [[0, 0] ___ _ in ___(3)]
        t[0][0] = 1
        print(t)
        `,
        a: [["for"], ["range"]],
        c: "[[1, 0], [0, 0], [0, 0]]",
        n: "Üretim her turda yeni bir [0, 0] kurar.",
        i: "Üç kez tekrarlayan yazım.",
      },
    ],
    kaynaklar: [
      egitmen(
        "datastructures.html#nested-list-comprehensions",
        "İç içe listeler",
      ),
      kitaplik("copy.html", "copy: sığ ve derin kopya"),
    ],
  }),
);
