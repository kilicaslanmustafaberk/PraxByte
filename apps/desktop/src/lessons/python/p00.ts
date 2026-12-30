/** P00 Başlangıç: Python nedir, ilk program, hata okuma. */
import { bolum, ders, dersler, egitmen, int, kitaplik, pick } from "./ortak.ts";

export const LESSONS = dersler(
  ders("p00-python-nedir", {
    neden:
      "Bir işi bilgisayara yaptırmak için ona anlayacağı bir dille yazman gerekir. Python, az yazıyla çok iş yaptıran ve okunması kolay bir dildir.",
    nerede:
      "Veri çözümleme, yapay zekâ, web sunucuları, dosya düzenleme gibi günlük işleri otomatikleştirme.",
    hedefler: [
      "Yorumlayıcının ne yaptığını açıklar.",
      "Bir Python programının satır satır nasıl çalıştığını izler.",
    ],
    on: [],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum(
        "Program ve yorumlayıcı",
        [
          "Program, sırayla yapılacak işlerin yazılı hâlidir. Python programı düz metindir ve adı .py ile biten bir dosyada durur.",
          "Bu metni yorumlayıcı (interpreter) adlı program okur ve satırları sırayla çalıştırır. Aşağıdaki örneği adım adım ilerlet: her adımda sıradaki satır işaretlenir.",
        ],
        `
        print("Kahve hazırlanıyor")
        print("Su kaynadı")
        print("Afiyet olsun")
        `,
        `
        Kahve hazırlanıyor
        Su kaynadı
        Afiyet olsun
        `,
      ),
      bolum(
        "Sıra önemlidir",
        "Yorumlayıcı alttaki satırı önceden bilmez. Bir değeri kullanmadan önce oluşturman gerekir.",
        `
        fincan = 2
        print(fincan)
        fincan = 3
        print(fincan)
        `,
        `
        2
        3
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Derlenen dillerle farkı",
        "C++ programı önce bütünüyle makine koduna çevrilir, sonra çalışır. Python'da ayrı bir derleme adımı görmezsin: yorumlayıcı dosyayı kendi ara koduna çevirir ve hemen yürütür. Bu yüzden denemek hızlıdır; ağır hesaplarda ise C++ çoğunlukla daha hızlı çalışır.",
        undefined,
        undefined,
        {
          table: {
            head: ["", "Python", "C++"],
            rows: [
              [
                "Çalıştırma",
                "Tek adım: python dosya.py",
                "Önce derle, sonra çalıştır",
              ],
              ["Bloklar", "Girintiyle kurulur", "Süslü ayraçla kurulur"],
              ["Değişkenin türü", "Değerden gelir", "Yazarken belirtilir"],
            ],
          },
        },
      ),
      bolum(
        "Python'u kendi bilgisayarında kullanmak",
        "PraxByte'ta örnekleri adım adım izleyebilir, kendi yazdığın kodu da Python laboratuvarında çalıştırabilirsin; internet ya da kurulum gerekmez. PraxByte dışında, kendi dosyalarınla çalışan programlar yazmak istersen Python'u python.org adresinden kurabilir, dosyanı terminalde python dosya.py komutuyla çalıştırabilirsin. Dersleri tamamlamak için bu gerekmez.",
      ),
      bolum(
        "Hangi sürüm?",
        "Bu eğitim Python 3 içindir. Eski yazılarda gördüğün print 'merhaba' biçimi Python 2'ye aittir ve Python 3'te hata verir.",
      ),
    ],
    terimler: [
      [
        "yorumlayıcı",
        "interpreter",
        "Program metnini okuyup satırları yürüten program.",
      ],
      [
        "kaynak dosya",
        "source file",
        "Program metninin durduğu dosya; Python'da .py ile biter.",
      ],
    ],
    hatalar: [
      [
        "Değeri oluşturmadan kullanmak",
        "Satırlar yukarıdan aşağıya çalışır; aşağıdaki satır henüz çalışmamıştır.",
        "Önce değeri oluştur, sonra kullan.",
      ],
      [
        "Python 2 örneklerini kopyalamak",
        "Eski sürümde print ayraçsız yazılırdı.",
        "Örneğin Python 3 için olduğuna bak.",
      ],
    ],
    gercek: [
      "Bir muhasebeci, yüzlerce fatura dosyasının adını tek tek değiştirmek yerine on satırlık bir Python programı yazar.",
      "Hava tahmini ve öneri sistemleri gibi veriyle çalışan birçok proje Python ile kurulur.",
    ],
    kavram: [
      {
        s: "Python dosyasını okuyup satırlarını yürüten programın adı nedir?",
        d: "Yorumlayıcı",
        y: {
          "Metin düzenleyici": "Düzenleyici yalnız metni yazmanı sağlar.",
          "İşletim sistemi":
            "İşletim sistemi yorumlayıcıyı başlatır, kodu kendisi okumaz.",
        },
        n: "Yorumlayıcı (interpreter) kodu okur ve satırları sırayla yürütür.",
        i: "Tablodaki “çalıştırma” satırını düşün.",
      },
      {
        s: "Bir programda satırlar hangi sırayla çalışır?",
        d: "Yukarıdan aşağıya",
        y: {
          "Hepsi aynı anda": "Her adımda tek bir satır yürütülür.",
          "Kısa satırdan uzuna": "Satırın uzunluğu sırayı etkilemez.",
        },
        n: "Karar ve döngü yoksa satırlar yazıldığı sırayla yürür.",
        i: "İlk örneğin çıktısına bak.",
      },
      {
        s: "Python'da bir değişkenin türünü kim belirler?",
        d: "Verilen değer",
        y: {
          "Değişkenin adı": "Ad yalnız etikettir.",
          "Dosyanın adı": "Dosya adının değerlerle ilgisi yoktur.",
        },
        n: "x = 5 yazınca x tam sayı, x = 'beş' yazınca metin gösterir.",
        i: "C++ ile fark tablosuna bak.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 2, 9), int(r, 10, 20)];
        return {
          k: `
          print("Başla")
          bardak = ${a}
          print(bardak)
          bardak = ${b}
          print(bardak)
          `,
          c: `Başla\n${a}\n${b}`,
          n: "Her print, o anda bardak ne ise onu yazar.",
          i: "Satırları sırayla yürüt; bardak ne zaman değişiyor?",
          t: [
            [
              `Başla\n${b}\n${b}`,
              "İlk print çalışırken bardak henüz değişmemişti.",
            ],
          ],
        };
      },
      (r) => {
        const s = pick(r, ["Çay", "Kahve", "Ayran"]);
        return {
          k: `
          print("${s}")
          print("Su")
          print("${s}")
          `,
          c: `${s}\nSu\n${s}`,
          n: "Üç satır, üç yazı; aynı yazı iki kez istenirse iki kez yazılır.",
          i: "Her print bir satır yazar.",
          t: [[`${s}\nSu`, "Son satır da çalışır; aynı yazı yeniden yazılır."]],
        };
      },
      (r) => {
        const a = int(r, 3, 30);
        return {
          k: `
          sayi = ${a}
          diger = sayi
          sayi = 0
          print(diger)
          `,
          c: `${a}`,
          n: "diger, atandığı anda sayi neyse onu alır. Sonraki değişiklik diger değerini etkilemez.",
          i: "İkinci satır çalıştığında sayi kaçtı?",
          t: [["0", "diger, sayi değişmeden önce değerini almıştı."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Ekrana Merhaba yazdır.",
        k: `___("Merhaba")`,
        a: [["print"]],
        c: "Merhaba",
        n: "print, ayraç içindeki değeri ekrana yazar.",
        i: "Örneklerin hepsinde kullanılan ad.",
        t: [
          [
            0,
            ["Print"],
            "Python büyük ve küçük harfi ayırır; ad küçük harfle yazılır.",
          ],
        ],
      },
      (r) => {
        const a = int(r, 2, 40);
        return {
          s: `Önce değeri oluştur, sonra yazdır. Çıktı ${a} olsun.`,
          k: `
          adet ___ ${a}
          print(adet)
          `,
          a: [["="]],
          c: `${a}`,
          n: "= işareti sağdaki değeri soldaki ada verir.",
          i: "Atama işareti tek karakterdir.",
          t: [[0, ["=="], "== karşılaştırır, değer vermez."]],
        };
      },
      {
        s: "İkinci satır fincan değerini yazdırsın.",
        k: `
        fincan = 4
        print(___)
        `,
        a: [["fincan"]],
        c: "4",
        n: "Tırnaksız ad, değişkenin değerini verir.",
        i: "Değişkenin adını yaz.",
        t: [
          [
            0,
            ['"fincan"'],
            "Tırnak içindeki yazı olduğu gibi yazılır; değer gelmez.",
          ],
        ],
      },
    ],
    kaynaklar: [
      egitmen("interpreter.html", "Yorumlayıcıyı kullanmak"),
      egitmen("introduction.html", "Python'a kısa giriş"),
    ],
  }),

  ders("p00-ilk-program", {
    neden:
      "Programın ne yaptığını görmek için ekrana yazdırman gerekir. print, hem kullanıcıyla konuşmanın hem hata aramanın en basit yoludur.",
    nerede:
      "Sonuç göstermede, ilerleme bilgisi yazmada, değişkenin değerini denetlemede.",
    hedefler: [
      "print ile birden çok değeri tek satırda yazar.",
      "sep, end ve yorum satırını kullanır.",
    ],
    on: ["p00-python-nedir"],
    sure: 25,
    zorluk: 1,
    giris: [
      bolum(
        "print ve metin",
        "Metin tırnak içinde yazılır; tek ya da çift tırnak kullanabilirsin. Virgülle ayrılan değerler aynı satıra, aralarında birer boşlukla yazılır.",
        `
        print("Adet:", 3)
        print('Toplam', 45, 'lira')
        print()
        print("Bitti")
        `,
        `
        Adet: 3
        Toplam 45 lira

        Bitti
        `,
      ),
      bolum(
        "Yorum satırı",
        "# işaretinden sonrası programa değil okuyana yazılır; yorumlayıcı onu atlar. Kodun ne yaptığını değil, neden yaptığını anlat.",
        `
        # Kargo bugün ücretsiz: hafta sonu kampanyası
        kargo = 0
        print("Kargo:", kargo)  # satır sonuna da yazılabilir
        `,
        "Kargo: 0",
      ),
    ],
    ayrinti: [
      bolum(
        "Araya ve sona ne yazılsın?",
        "sep, değerlerin arasına konan metindir. end, satırın sonuna konan metindir; verilmezse yeni satıra geçilir.",
        `
        print(26, 12, 2026, sep=".")
        print("Yükleniyor", end="...")
        print("tamam")
        `,
        `
        26.12.2026
        Yükleniyor...tamam
        `,
      ),
      bolum(
        "Tırnak ve satır başı",
        "Metnin içinde kesme işareti varsa dışına çift tırnak koy. \\n yeni satır, \\t sekme, \\\\ ters eğik çizgi demektir.",
        String.raw`
        print("Ankara'da hava 5 derece")
        print("Süt\nEkmek")
        print("Klasör: C:\\notlar")
        `,
        String.raw`
        Ankara'da hava 5 derece
        Süt
        Ekmek
        Klasör: C:\notlar
        `,
      ),
      bolum(
        "Tırnak kapanmazsa",
        "Metnin başladığı tırnakla bitmesi gerekir. Kapanmayan tırnakta program hiç başlamaz; Python satırı ve yeri gösterir.",
        `
        print("Merhaba)
        `,
        "",
        {
          hata: "SyntaxError: unterminated string literal (detected at line 1)",
        },
      ),
    ],
    terimler: [
      [
        "fonksiyon çağrısı",
        "function call",
        "Adın ardından ayraç yazarak bir işi başlatmak: print(...).",
      ],
      ["yorum", "comment", "# ile başlayan, çalıştırılmayan not."],
      [
        "kaçış dizisi",
        "escape sequence",
        "Ters eğik çizgiyle yazılan özel karakter: \\n, \\t.",
      ],
    ],
    hatalar: [
      [
        "Metni tırnaksız yazmak",
        "Python tırnaksız sözcüğü değişken adı sanar.",
        "Metni tırnak içine al.",
      ],
      [
        "Print yazmak",
        "Python büyük ve küçük harfi ayırır; Print diye bir fonksiyon yoktur.",
        "Küçük harfle print yaz.",
      ],
      [
        "Windows yolunda tek ters çizgi",
        "\\n gibi parçalar özel karaktere dönüşür.",
        'Çift ters çizgi yaz ya da r"C:\\notlar" biçimini kullan.',
      ],
    ],
    gercek: [
      "Dosya yedekleyen bir program her dosyadan sonra adını yazar; takıldığında hangi dosyada durduğu görülür.",
      "Fiş yazdıran kasa programı, sütunları \\t ile hizalar.",
    ],
    kavram: [
      {
        s: "print('A', 'B') çıktısında A ile B arasında ne olur?",
        d: "Bir boşluk",
        y: {
          "Hiçbir şey": "Virgül araya kendiliğinden boşluk koyar.",
          "Bir virgül": "Virgül yazdırılmaz; değerleri ayırır.",
        },
        n: "sep verilmezse değerlerin arasına bir boşluk konur.",
        i: "İlk örneğin ilk satırına bak.",
      },
      {
        s: "# işaretinden sonra yazılanlara ne olur?",
        d: "Yorumlayıcı atlar",
        y: {
          "Ekrana yazılır": "Yalnız print ekrana yazar.",
          "Hata verir": "Yorum geçerli bir yazımdır.",
        },
        n: "Yorum, kodu okuyan kişiye nottur.",
        i: "Yorum kimin için yazılır?",
      },
      {
        s: "print() boş ayraçla çağrılırsa ne olur?",
        d: "Boş bir satır yazılır",
        y: {
          "Hiçbir şey olmaz": "Satır sonu yine yazılır.",
          "Hata verir": "print değersiz de çağrılabilir.",
        },
        n: "Yazacak değer yoktur ama end yeni satıra geçirir.",
        i: "İlk örnekte Bitti yazısından önce ne var?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b, c] = [int(r, 1, 28), int(r, 1, 12), int(r, 2020, 2030)];
        const ara = pick(r, ["-", "/", "."]);
        return {
          k: `print(${a}, ${b}, ${c}, sep="${ara}")`,
          c: `${a}${ara}${b}${ara}${c}`,
          n: "sep her iki değerin arasına konur; sona konmaz.",
          i: "Boşluk yerine sep yazılır.",
          t: [
            [
              `${a} ${b} ${c}`,
              "sep verildiği için araya boşluk değil o işaret konur.",
            ],
          ],
        };
      },
      (r) => {
        const s = pick(r, ["Pazartesi", "Salı", "Cuma"]);
        return {
          k: `
          print("${s}", end=": ")
          print("toplantı")
          print("Bitti")
          `,
          c: `${s}: toplantı\nBitti`,
          n: "İlk print yeni satıra geçmez; ikinci print aynı satırdan sürer.",
          i: "end, satır sonunun yerine geçer.",
          t: [
            [
              `${s}:\ntoplantı\nBitti`,
              "end verildiği için satır başına geçilmez.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          # print("İndirim var")
          fiyat = ${n * 10}
          print("fiyat", fiyat)
          `,
          c: `fiyat ${n * 10}`,
          n: "İlk satır yorumdur. Tırnaklı fiyat yazı olarak, tırnaksız fiyat değer olarak yazılır.",
          i: "Hangi satır # ile başlıyor?",
          t: [
            [`İndirim var\nfiyat ${n * 10}`, "# ile başlayan satır çalışmaz."],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Değerler arasında tire olsun.",
        k: `print("0532", "555", "10", ___="-")`,
        a: [["sep"]],
        c: "0532-555-10",
        n: "sep, değerlerin arasına konacak metni belirler.",
        i: "“Ayırıcı” anlamındaki separator sözcüğünün kısası.",
        t: [[0, ["end"], "end yalnız satırın sonuna yazılır."]],
      },
      {
        s: "İki yazı aynı satırda yan yana çıksın.",
        k: `
        print("Kapı ", ___="")
        print("açıldı")
        `,
        a: [["end"]],
        c: "Kapı açıldı",
        n: "end boş metin olursa print satır başına geçmez.",
        i: "Satırın sonunu değiştir.",
        t: [[0, ["sep"], "Tek değer varken sep'in etkisi olmaz."]],
      },
      {
        s: "Tek print ile iki satır yazdır.",
        k: `print("Elma___Armut")`,
        a: [["\\n"]],
        c: "Elma\nArmut",
        n: "\\n metnin içinde yeni satıra geçirir.",
        i: "Ters eğik çizgiyle yazılan özel karakter.",
        t: [[0, ["/n"], "Eğik çizgi ters yöndedir; /n olduğu gibi yazılır."]],
      },
    ],
    kaynaklar: [
      kitaplik("functions.html#print", "print"),
      egitmen("introduction.html#text", "Metinler"),
    ],
  }),

  ders("p00-hata-okuma", {
    neden:
      "Herkes hata yapar. Python hatanın yerini ve türünü söyler; iletiyi okumayı bilen kişi sorunu dakikalar içinde bulur.",
    nerede: "Yazdığın her programda. İlk bakılacak yer iletinin son satırıdır.",
    hedefler: [
      "Hata iletisinde satır numarasını, türü ve açıklamayı bulur.",
      "Yazım hatası ile çalışma hatasını ayırır.",
    ],
    on: ["p00-ilk-program"],
    sure: 25,
    zorluk: 1,
    giris: [
      bolum(
        "İletiyi sondan oku",
        "Son satırda önce hatanın türü, sonra açıklaması yazar. Üstünde hatanın olduğu kod satırı görünür; altındaki ^ işaretleri satırın hangi bölümünde sorun olduğunu gösterir. Buradaki NameError “bu adda bir şey yok” demektir: değişken toplam, yazılan ad toplm.",
        `
        toplam = 45
        print("Hesap")
        print(toplm)
        `,
        "Hesap",
        {
          hata: "NameError: name 'toplm' is not defined. Did you mean: 'toplam'?",
        },
      ),
      bolum(
        "Hatadan önceki satırlar çalışır",
        "Çalışma hatasında program o satıra kadar yürür, sonra durur. Alttaki satırlara hiç gelinmez. Yukarıdaki örnekte Hesap yazıldı; aşağıda ise Son yazılmaz.",
        `
        print("Başla")
        print(10 / 0)
        print("Son")
        `,
        "Başla",
        { hata: "ZeroDivisionError: division by zero" },
      ),
    ],
    ayrinti: [
      bolum(
        "Yazım hatası hiçbir satırı çalıştırmaz",
        "SyntaxError, Python'un metni anlayamadığını söyler. Dosya baştan okunurken bulunduğu için ilk satır bile çalışmaz.",
        `
        print("Başla")
        if 5 > 3
            print("Büyük")
        `,
        "",
        { hata: "SyntaxError: expected ':'" },
      ),
      bolum(
        "Sık görülen türler",
        "Türün adı aranacak yeri söyler. Adları ezberleme; bu tabloya dönüp bakman yeter.",
        undefined,
        undefined,
        {
          table: {
            head: ["Tür", "Anlamı", "İlk bakılacak yer"],
            rows: [
              [
                "SyntaxError",
                "Yazım kurala uymuyor",
                "Eksik iki nokta, ayraç, tırnak",
              ],
              [
                "IndentationError",
                "Girinti beklenen yerde değil",
                "Satır başındaki boşluklar",
              ],
              [
                "NameError",
                "Bu ad tanımlı değil",
                "Harf hatası, tırnağı unutulan metin",
              ],
              [
                "TypeError",
                "Bu türle bu işlem yapılamaz",
                "Metinle sayıyı toplamak",
              ],
              [
                "ValueError",
                "Tür doğru, değer uygun değil",
                "int('elma') gibi dönüşümler",
              ],
              [
                "IndexError",
                "Listede o sıra yok",
                "Sıfırdan başlayan sıra numarası",
              ],
              ["KeyError", "Sözlükte o anahtar yok", "Anahtarın yazımı"],
            ],
          },
        },
      ),
      bolum(
        "Gösterilen satır her zaman suçlu değildir",
        "Python sorunu fark ettiği yeri gösterir. Aşağıda hata ikinci satırda çıkar ama yanlış karar birinci satırdadır: sayı tırnak içinde yazılmış.",
        `
        adet = "3"
        print(adet + 1)
        `,
        "",
        { hata: 'TypeError: can only concatenate str (not "int") to str' },
      ),
    ],
    terimler: [
      [
        "hata iletisi",
        "traceback",
        "Hatanın hangi satırda ve nasıl oluştuğunu gösteren döküm.",
      ],
      [
        "yazım hatası",
        "syntax error",
        "Python'un metni anlayamaması; program hiç başlamaz.",
      ],
      [
        "çalışma hatası",
        "exception",
        "Program çalışırken çıkan ve yakalanmazsa onu durduran hata.",
      ],
    ],
    hatalar: [
      [
        "İletiyi okumadan kodu değiştirmek",
        "Rastgele değişiklik yeni hatalar ekler.",
        "Önce son satırı, sonra satır numarasını oku.",
      ],
      [
        "Yalnız gösterilen satıra bakmak",
        "Yanlış değer daha önce oluşmuş olabilir.",
        "Satırdaki değişkenlerin nereden geldiğini geriye doğru izle.",
      ],
    ],
    gercek: [
      "Bir sipariş programı gece durduğunda, nöbetçi yazılımcı kayıttaki son satırdan KeyError türünü ve eksik anahtarı görür.",
      "Sınıf arkadaşından yardım isterken iletinin tamamını göndermek, “çalışmıyor” demekten çok daha hızlı sonuç verir.",
    ],
    kavram: [
      {
        s: "Hata iletisinde önce hangi satır okunur?",
        d: "Son satır",
        y: {
          "İlk satır": "İlk satır yalnız dökümün başladığını söyler.",
          "En uzun satır": "Uzunluk bir şey anlatmaz.",
        },
        n: "Son satırda hatanın türü ve açıklaması vardır.",
        i: "Tür ve açıklama nerede yazıyor?",
      },
      {
        s: "Dosyada iki noktası unutulmuş bir if var. İlk satırdaki print çalışır mı?",
        d: "Hayır, program hiç başlamaz",
        y: {
          "Evet, hataya kadar çalışır":
            "Bu, çalışma hatalarında olur; yazım hatası baştan bulunur.",
          "Evet, if atlanır": "Python hatalı satırı atlayıp sürdürmez.",
        },
        n: "Yazım hatası dosya okunurken bulunur.",
        i: "SyntaxError ne zaman çıkar?",
      },
      {
        s: "NameError en çok hangi durumda çıkar?",
        d: "Ad yanlış yazıldığında",
        y: {
          "Sayı sıfıra bölündüğünde": "O ZeroDivisionError hatasıdır.",
          "Liste sırası aşıldığında": "O IndexError hatasıdır.",
        },
        n: "Python tanımadığı bir ad görmüştür; çoğu kez harf hatasıdır.",
        i: "Name sözcüğünün anlamını düşün.",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 2, 9);
        return {
          k: `
          print("Bir")
          print(${a} + ${a})
          # print(${a} / 0)
          print("Son")
          `,
          c: `Bir\n${a * 2}\nSon`,
          n: "Hatalı satır yorum yapıldığı için çalışmaz; program sonuna kadar gider.",
          i: "Üçüncü satır çalışır mı?",
          t: [[`Bir\n${a * 2}`, "Yorum satırı hata vermez; program sürer."]],
        };
      },
      (r) => {
        const s = pick(r, ["elma", "armut", "kiraz"]);
        return {
          k: `
          ${s} = 12
          print("${s}")
          print(${s})
          `,
          c: `${s}\n12`,
          n: "Tırnaklı yazı metindir, tırnaksız ad değişkendir.",
          i: "Tırnak neyi değiştirir?",
          t: [["12\n12", "Tırnak içindeki ad değerine dönüşmez."]],
        };
      },
      (r) => {
        const a = int(r, 1, 8);
        return {
          k: `
          adet = "${a}"
          print(adet + "1")
          `,
          c: `${a}1`,
          n: "İki metin toplanınca yan yana yazılır; sayı toplaması yapılmaz.",
          i: "adet sayı mı, metin mi?",
          t: [
            [
              `${a + 1}`,
              "Tırnak içindeki rakam metindir; toplama yan yana ekler.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "SyntaxError: expected ':' iletisini gider.",
        k: `
        if 7 > 2___
            print("Büyük")
        `,
        a: [[":"]],
        c: "Büyük",
        n: "if satırı iki noktayla biter.",
        i: "İleti eksik işareti söylüyor.",
        t: [[0, [";"], "Python'da blok iki noktayla açılır."]],
      },
      {
        s: "NameError veren satırı düzelt.",
        k: `
        fiyat = 90
        print(___)
        `,
        a: [["fiyat"]],
        c: "90",
        n: "Ad, tanımlandığı gibi yazılmalıdır.",
        i: "İlk satırdaki adı aynen yaz.",
        t: [
          [
            0,
            ["Fiyat", "fiyt"],
            "Harfler tıpatıp aynı olmalı; büyük harf başka bir addır.",
          ],
        ],
      },
      (r) => {
        const a = int(r, 2, 20);
        return {
          s: "Metindeki sayıyla toplama yapılabilsin.",
          k: `
          adet = "${a}"
          print(___(adet) + 1)
          `,
          a: [["int"]],
          c: `${a + 1}`,
          n: "int, metindeki rakamları tam sayıya çevirir.",
          i: "Tam sayı anlamına gelen integer sözcüğünün kısası.",
          t: [[0, ["str"], "str metne çevirir; adet zaten metin."]],
        };
      },
    ],
    kaynaklar: [
      egitmen("errors.html", "Hatalar"),
      kitaplik("exceptions.html", "Yerleşik hatalar"),
    ],
  }),
);
