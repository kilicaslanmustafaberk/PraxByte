/** K04 Fonksiyonlar: tanım ve bildirim, kapsam ve static, özyineleme. */
import { basvuru, bolum, ders, dersler, int, r } from "./ortak.ts";

export const LESSONS = dersler(
  ders("k04-fonksiyonlar", {
    neden:
      "Aynı hesabı üç yerde yazarsan kural değişince üçünü de bulup düzeltmen gerekir. Fonksiyon işi bir kez tanımlar.",
    nerede:
      "Her programda; standart kitaplığın kendisi de fonksiyonlardan oluşur.",
    hedefler: [
      "Parametre ve dönüş türüyle fonksiyon yazar.",
      "Bildirimin neden gerektiğini açıklar.",
      "Değerin kopyalandığını bilir.",
    ],
    on: ["k03-for"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Tanım ve çağrı",
        "Baştaki tür fonksiyonun ne döndüreceğini, ayraçtakiler ne alacağını söyler. return sonucu çağrının yapıldığı yere gönderir. Bir şey döndürmeyen fonksiyonun türü void’dir.",
        r`
        #include <stdio.h>

        double kdvli(double fiyat) {
            return fiyat * 1.20;
        }

        void cizgi(int n) {
            for (int i = 0; i < n; i++) {
                printf("-");
            }
            printf("\n");
        }

        int main(void) {
            cizgi(8);
            printf("%.2f\n", kdvli(50));
            cizgi(8);
            return 0;
        }
        `,
        "--------\n60.00\n--------",
      ),
      bolum(
        "Değer kopyalanır",
        "Fonksiyona verilen değişkenin kendisi değil, değeri gider. İçeride yapılan değişiklik çağıranı etkilemez. Çağıranın değişkenini değiştirmek için adresi verilir; onu işaretçiler modülünde göreceksin.",
        r`
        #include <stdio.h>

        void artir(int n) {
            n = n + 1;
            printf("içeride %d\n", n);
        }

        int main(void) {
            int puan = 5;
            artir(puan);
            printf("dışarıda %d\n", puan);
            return 0;
        }
        `,
        "içeride 6\ndışarıda 5",
      ),
    ],
    ayrinti: [
      bolum(
        "Bildirim (prototip)",
        "Derleyici dosyayı yukarıdan aşağı okur. Fonksiyon aşağıda tanımlanacaksa yukarıya yalnız başlığını yazarsın: bu bildirimdir ve noktalı virgülle biter. Başlık dosyaları tam olarak bunu yapar.",
        r`
        #include <stdio.h>

        int buyuk(int a, int b);

        int main(void) {
            printf("%d\n", buyuk(4, 9));
            return 0;
        }

        int buyuk(int a, int b) {
            return a > b ? a : b;
        }
        `,
        "9",
      ),
      bolum(
        "Her yol değer döndürmeli",
        "Değer döndüreceğini söyleyen fonksiyonun bir yolunda return yoksa sonuç belirsizdir. Derleyici uyarır.",
        r`
        #include <stdio.h>

        int isaret(int n) {
            if (n > 0) return 1;
            if (n < 0) return -1;
            return 0;
        }

        int main(void) {
            printf("%d %d %d\n", isaret(8), isaret(-3), isaret(0));
            return 0;
        }
        `,
        "1 -1 0",
      ),
      bolum(
        "İyi fonksiyon",
        "Tek iş yapar, adı o işi söyler (ortalama, stok_dus), hesap yapan bölüm ekrana yazmaz. Böylece aynı hesap ekranda, dosyada ve testte kullanılabilir.",
      ),
    ],
    terimler: [
      ["fonksiyon", "function", "Adı olan ve çağrılınca çalışan bölüm."],
      ["parametre", "parameter", "Tanımdaki yerel ad; çağrıdaki değeri alır."],
      ["argüman", "argument", "Çağrıda verilen değer."],
      [
        "fonksiyon bildirimi",
        "function prototype",
        "Gövdesiz başlık; türleri derleyiciye tanıtır.",
      ],
    ],
    hatalar: [
      [
        "Fonksiyonu kullanımdan sonra tanımlayıp bildirmemek",
        "Derleyici adı tanımaz.",
        "Üste bildirim yaz ya da tanımı yukarı al.",
      ],
      [
        "Fonksiyonun içinde fonksiyon tanımlamak",
        "C buna izin vermez.",
        "Her fonksiyonu dosya düzeyinde yaz.",
      ],
      [
        "return değeri kullanmamak",
        "kdvli(50); hesaplar ama sonuç kaybolur.",
        "Sonucu bir değişkene ata ya da yazdır.",
      ],
    ],
    gercek: [
      "Kargo ücreti tek fonksiyonda durur; sepet ve fatura aynı kuralı kullanır.",
      "Test programı fonksiyonu bilinen değerlerle çağırıp sonucu karşılaştırır.",
    ],
    kavram: [
      {
        s: "void topla(int a, int b) hakkında hangisi doğrudur?",
        d: "Değer döndürmez",
        y: {
          "Parametre almaz": "İki int alıyor.",
          Çağrılamaz: "Çağrılır; yalnız sonucu bir yere atanamaz.",
        },
        n: "Baştaki void dönüş türüdür.",
        i: "void hangi yerde yazılı?",
      },
      {
        s: "Fonksiyona verilen int değişken içeride değişirse çağıran ne görür?",
        d: "Eski değeri",
        y: {
          "Yeni değeri": "Fonksiyon kopyayla çalışır.",
          "0": "Değişken silinmez.",
        },
        n: "Değer kopyalanır.",
        i: "artir örneğinin çıktısı.",
      },
      {
        s: "Prototip ne işe yarar?",
        d: "Türleri ve adı kullanımdan önce tanıtır",
        y: {
          "Fonksiyonu çalıştırır": "Çalıştıran çağrıdır.",
          "Gövdeyi kopyalar": "Prototipte gövde yoktur.",
        },
        n: "Derleyici çağrıyı bu bilgiyle denetler.",
        i: "Derleyici yukarıdan aşağı okur.",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [int(z, 2, 9), int(z, 2, 9)];
        return {
          k: r`
          #include <stdio.h>

          int alan(int en, int boy) {
              return en * boy;
          }

          int main(void) {
              printf("%d\n", alan(${a}, ${b}) + alan(1, 2));
              return 0;
          }
          `,
          c: `${a * b + 2}`,
          n: "Her çağrının yerine dönüş değeri gelir.",
          i: "İki alanı topla.",
        };
      },
      {
        k: r`
        #include <stdio.h>

        int f(int x) {
            printf("f ");
            return x * 2;
        }

        int main(void) {
            printf("önce ");
            int y = f(3);
            printf("%d\n", y);
            return 0;
        }
        `,
        c: "önce f 6",
        n: "Gövde çağrıldığı anda çalışır.",
        i: "Program main’den başlar.",
        t: [["f önce 6", "Tanım satırları kendiliğinden çalışmaz."]],
      },
      {
        k: r`
        #include <stdio.h>

        void sifirla(int n) {
            n = 0;
        }

        int main(void) {
            int n = 7;
            sifirla(n);
            printf("%d\n", n);
            return 0;
        }
        `,
        c: "7",
        n: "İçerideki n ayrı bir kopyadır.",
        i: "Aynı ad, ayrı değişken.",
        t: [["0", "Fonksiyon çağıranın değişkenine ulaşmadı."]],
      },
    ],
    bosluk: [
      {
        s: "Sonucu geri gönder.",
        k: r`
        #include <stdio.h>

        ___ kare(int n) {
            ___ n * n;
        }

        int main(void) {
            printf("%d\n", kare(6));
            return 0;
        }
        `,
        a: [["int"], ["return"]],
        c: "36",
        n: "Dönüş türü int, sonuç return ile döner.",
        i: "Tür ve dönüş sözcüğü.",
        t: [[0, ["void"], "void fonksiyon değer döndüremez."]],
      },
      {
        s: "Prototipi bitir.",
        k: r`
        #include <stdio.h>

        int yarisi(int n)___

        int main(void) {
            printf("%d\n", yarisi(10));
            return 0;
        }

        int yarisi(int n) {
            return n / 2;
        }
        `,
        a: [[";"]],
        c: "5",
        n: "Bildirim noktalı virgülle biter.",
        i: "Gövde yok, işaret var.",
      },
      {
        s: "Değer döndürmeyen fonksiyonun türünü yaz.",
        k: r`
        #include <stdio.h>

        ___ selam(void) {
            printf("Selam\n");
        }

        int main(void) {
            selam();
            return 0;
        }
        `,
        a: [["void"]],
        c: "Selam",
        n: "void “değer yok” demektir.",
        i: "“Boş”.",
      },
    ],
    kaynaklar: [
      basvuru("language/functions", "Fonksiyonlar"),
      basvuru("language/function_declaration", "Fonksiyon bildirimi"),
    ],
  }),

  ders("k04-kapsam-ve-static", {
    neden:
      "Bir değişkenin nerede görüldüğü ve ne kadar yaşadığı ayrı sorulardır. Karıştırırsan program eski değeri unutur ya da hiç unutmaz.",
    nerede: "Sayaçlar, ayarlar, büyük projelerde ad çakışmasını önleme.",
    hedefler: [
      "Blok kapsamını tanır.",
      "static yerel değişkeni kullanır.",
      "Genel değişkenin zararını açıklar.",
    ],
    on: ["k04-fonksiyonlar"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "Süslü ayraç sınırdır",
        "Değişken, bildirildiği süslü ayraçların içinde görünür ve orada yaşar. Dışarıdan ulaşılamaz. İçeride aynı adla yeni değişken açarsan dıştaki gölgelenir.",
        r`
        int n = 1;
        {
            int n = 50;
            printf("içeride %d\n", n);
        }
        printf("dışarıda %d\n", n);
        `,
        "içeride 50\ndışarıda 1",
      ),
      bolum(
        "static: çağrılar arasında yaşar",
        "Yerel değişken her çağrıda yeniden oluşur. static eklenirse yalnız bir kez oluşur, değerini çağrılar arasında korur ve yine yalnız o fonksiyonda görünür.",
        r`
        #include <stdio.h>

        int sira_ver(void) {
            static int son = 100;
            son++;
            return son;
        }

        int main(void) {
            printf("%d\n", sira_ver());
            printf("%d\n", sira_ver());
            printf("%d\n", sira_ver());
            return 0;
        }
        `,
        "101\n102\n103",
      ),
    ],
    ayrinti: [
      bolum(
        "Genel değişken",
        "Fonksiyonların dışında bildirilen değişken, bildirildiği satırdan dosyanın sonuna kadar görünür ve kendiliğinden 0 ile başlar. Kolay görünür ama her fonksiyon onu değiştirebileceği için hatanın kaynağını bulmak zorlaşır. Önce parametre ve dönüş değeri kullan.",
        r`
        #include <stdio.h>

        int hata_sayisi;   // 0 ile başlar

        void denetle(int deger) {
            if (deger < 0) hata_sayisi++;
        }

        int main(void) {
            denetle(5);
            denetle(-1);
            denetle(-8);
            printf("%d hata\n", hata_sayisi);
            return 0;
        }
        `,
        "2 hata",
      ),
      bolum(
        "Yerel değişkenin adresini döndürme",
        "Fonksiyon bitince yerel değişkenlerin yeri geri verilir. Orayı gösteren adres artık geçersizdir. Dizi doldurmak gerekiyorsa diziyi çağıran verir.",
        r`
        #include <stdio.h>

        void doldur(int dizi[], int adet) {
            for (int i = 0; i < adet; i++) {
                dizi[i] = i * i;
            }
        }

        int main(void) {
            int kareler[4];   // yeri çağıran ayırır
            doldur(kareler, 4);
            printf("%d %d\n", kareler[2], kareler[3]);
            return 0;
        }
        `,
        "4 9",
      ),
    ],
    terimler: [
      ["kapsam", "scope", "Adın görülebildiği bölüm."],
      ["yaşam süresi", "lifetime", "Değişkenin bellekte durduğu süre."],
      ["gölgeleme", "shadowing", "İçteki adın dıştaki aynı adı gizlemesi."],
      [
        "genel değişken",
        "global variable",
        "Fonksiyonların dışında bildirilen değişken.",
      ],
    ],
    hatalar: [
      [
        "Döngü içinde bildirileni dışarıda kullanmak",
        "Kapsam süslü ayraçta biter.",
        "Döngüden önce bildir.",
      ],
      [
        "static değişkenin her çağrıda sıfırlanacağını sanmak",
        "İlk değer yalnız bir kez verilir.",
        "Her çağrıda 0 gerekiyorsa static kullanma.",
      ],
      [
        "Her şeyi genel değişkende tutmak",
        "Kimin değiştirdiği izlenemez.",
        "Değeri parametreyle ver, sonucu return ile al.",
      ],
    ],
    gercek: [
      "Banka sıra makinesi son verdiği numarayı static değişkende tutar.",
      "Ölçüm fonksiyonu önceki değeri static saklayıp değişimi hesaplar.",
    ],
    kavram: [
      {
        s: "static yerel değişken ne zaman ilk değerini alır?",
        d: "Program boyunca bir kez",
        y: {
          "Her çağrıda": "Öyle olsaydı sıra numarası hep aynı olurdu.",
          "Hiçbir zaman": "Yazılmazsa 0 ile başlar.",
        },
        n: "Değer çağrılar arasında korunur.",
        i: "101, 102, 103.",
      },
      {
        s: "for (int i = 0; …) döngüsünden sonra i kullanılabilir mi?",
        d: "Hayır, kapsamı döngüyle biter",
        y: {
          "Evet, son değeriyle": "Bunun için i döngüden önce bildirilmelidir.",
          "Evet, 0 olur": "Ad artık tanınmaz; derleme hatası çıkar.",
        },
        n: "Döngü başlığındaki bildirim döngüye aittir.",
        i: "Nerede bildirildi?",
      },
      {
        s: "Genel değişkenin asıl sakıncası nedir?",
        d: "Her fonksiyon değiştirebilir, kaynağı izlemek zorlaşır",
        y: {
          "Çok yer kaplar": "Boyutu türüne bağlıdır, yerine değil.",
          "Yalnız sayı tutabilir": "Her tür olabilir.",
        },
        n: "Bağımlılık gizli kalır.",
        i: "Hata arayan kişiyi düşün.",
      },
    ],
    cikti: [
      (z) => {
        const a = int(z, 2, 5);
        return {
          k: r`
          #include <stdio.h>

          void say(void) {
              static int n = 0;
              n += ${a};
              printf("%d ", n);
          }

          int main(void) {
              say();
              say();
              say();
              printf("\n");
              return 0;
          }
          `,
          c: `${a} ${a * 2} ${a * 3}`,
          n: "static n değerini korur.",
          i: "n her çağrıda sıfırlanıyor mu?",
          t: [[`${a} ${a} ${a}`, "static olmasaydı böyle olurdu."]],
        };
      },
      {
        k: r`
        int x = 1;
        for (int i = 0; i < 2; i++) {
            int x = 10;
            x += i;
        }
        printf("%d\n", x);
        `,
        c: "1",
        n: "Döngüdeki x ayrı bir değişkendir.",
        i: "Kaç tane x var?",
        t: [["11", "İçerideki x döngüyle birlikte yok olur."]],
      },
      {
        k: r`
        #include <stdio.h>

        int g = 3;

        void f(void) {
            g = g * 2;
        }

        int main(void) {
            f();
            f();
            printf("%d\n", g);
            return 0;
        }
        `,
        c: "12",
        n: "Genel değişkeni f iki kez ikiye katlar.",
        i: "g herkes için aynıdır.",
      },
    ],
    bosluk: [
      {
        s: "Sayaç çağrılar arasında yaşasın.",
        k: r`
        #include <stdio.h>

        int say(void) {
            ___ int n = 0;
            return ++n;
        }

        int main(void) {
            say();
            say();
            printf("%d\n", say());
            return 0;
        }
        `,
        a: [["static"]],
        c: "3",
        n: "static olmasaydı sonuç hep 1 olurdu.",
        i: "“Duruk”.",
        t: [[0, ["const"], "const değişken artırılamaz."]],
      },
      {
        s: "Sayacı döngüden sonra da kullan.",
        k: r`
        ___;
        for (i = 0; i * i < 50; i++) {
        }
        printf("%d\n", i);
        `,
        a: [["int i", "int i = 0"]],
        c: "8",
        n: "Döngüden önce bildirilen i sonrasında da görünür.",
        i: "Bildirimi buraya yaz.",
      },
      {
        s: "Diziyi çağıran versin.",
        k: r`
        #include <stdio.h>

        void doldur(int d[], int n) {
            for (int i = 0; i < n; i++) d[i] = 7;
        }

        int main(void) {
            int kutu[3];
            doldur(___, 3);
            printf("%d\n", kutu[2]);
            return 0;
        }
        `,
        a: [["kutu", "&kutu[0]"]],
        c: "7",
        n: "Dizinin adı, ilk elemanının adresidir.",
        i: "Yukarıda bildirilen dizi.",
      },
    ],
    kaynaklar: [
      basvuru("language/scope", "Kapsam"),
      basvuru("language/storage_duration", "Saklama süresi"),
    ],
  }),

  ders("k04-ozyineleme", {
    neden:
      "Bazı problemler kendinin küçük bir örneğini içerir. Özyineleme bu yapıyı doğrudan yazar.",
    nerede: "Klasör gezme, ağaç yapıları, hızlı sıralama, matematik tanımları.",
    hedefler: [
      "Durma koşulunu yazar.",
      "Çağrıların yığına nasıl biriktiğini açıklar.",
      "Döngü ile özyineleme arasında seçim yapar.",
    ],
    on: ["k04-kapsam-ve-static"],
    sure: 25,
    zorluk: 4,
    giris: [
      bolum(
        "Kendini çağıran fonksiyon",
        "İki bölüm gerekir: çağrı yapmadan yanıt veren durma koşulu ve problemi küçülten çağrı. 5! = 5 × 4! tanımı aynen koda dönüşür.",
        r`
        #include <stdio.h>

        long faktoriyel(int n) {
            if (n <= 1) return 1;            // durma koşulu
            return n * faktoriyel(n - 1);    // küçülen problem
        }

        int main(void) {
            printf("%ld\n", faktoriyel(5));
            return 0;
        }
        `,
        "120",
      ),
      bolum(
        "Gidiş ve dönüş",
        "Çağrıdan önceki satırlar giderken, sonrakiler dönerken çalışır. Her çağrının kendi n’si vardır ve yığında bekler.",
        r`
        #include <stdio.h>

        void in(int n) {
            if (n == 0) return;
            printf("giriş %d\n", n);
            in(n - 1);
            printf("çıkış %d\n", n);
        }

        int main(void) {
            in(2);
            return 0;
        }
        `,
        "giriş 2\ngiriş 1\nçıkış 1\nçıkış 2",
      ),
    ],
    ayrinti: [
      bolum(
        "Durma koşulu yoksa",
        "Her çağrı yığında yer kaplar. Durma koşulu unutulursa ya da problem küçülmezse yığın dolar ve program çöker; buna yığın taşması denir. Laboratuvar bunu yakalayıp bildirir.",
      ),
      bolum(
        "Aynı hesabı yineleme tuzağı",
        "Fibonacci’nin doğrudan yazımı aynı değerleri defalarca hesaplar: 30. sayı için bir milyondan çok çağrı gerekir. Döngü aynı işi 30 adımda yapar.",
        r`
        #include <stdio.h>

        long cagri = 0;

        long fib(int n) {
            cagri++;
            return n < 2 ? n : fib(n - 1) + fib(n - 2);
        }

        int main(void) {
            long a = 0, b = 1;
            for (int i = 0; i < 20; i++) {
                long c = a + b;
                a = b;
                b = c;
            }
            printf("döngü: %ld, 20 adım\n", a);
            printf("özyineleme: %ld, ", fib(20));
            printf("%ld çağrı\n", cagri);
            return 0;
        }
        `,
        "döngü: 6765, 20 adım\nözyineleme: 6765, 21891 çağrı",
      ),
      bolum(
        "Ne zaman?",
        "Yapı dallanıyorsa (klasör içinde klasör, ağaç) özyineleme kısadır. Yalnız sayarak ilerliyorsan döngü daha hızlı ve güvenlidir.",
      ),
    ],
    terimler: [
      ["özyineleme", "recursion", "Fonksiyonun kendini çağırması."],
      ["durma koşulu", "base case", "Yeni çağrı yapmadan yanıt veren durum."],
      [
        "çağrı yığını",
        "call stack",
        "Süren çağrıların yerel değerlerini tutan bellek.",
      ],
      [
        "yığın taşması",
        "stack overflow",
        "Çağrıların yığına ayrılan yeri doldurması.",
      ],
    ],
    hatalar: [
      [
        "Durma koşulunu sona yazmak",
        "Çağrı daha önce yapılır ve hiç durmaz.",
        "İlk satırda denetle.",
      ],
      [
        "Problemi küçültmemek: f(n)",
        "Aynı değerle sonsuza dek çağrılır.",
        "Her çağrıda n’yi durma koşuluna yaklaştır.",
      ],
      [
        "Eksi girdiyi unutmak",
        "n == 0 koşuluna -1’den ulaşılamaz.",
        "Koşulu n <= 0 gibi geniş kur.",
      ],
    ],
    gercek: [
      "Dosya yöneticisi klasör boyutunu, alt klasörleri aynı fonksiyonla gezerek toplar.",
      "JSON okuyucu iç içe nesneleri özyinelemeyle çözer.",
    ],
    kavram: [
      {
        s: "Özyinelemede hangisi olmazsa program çöker?",
        d: "Durma koşulu",
        y: {
          "for döngüsü": "Özyineleme döngüsüz çalışır.",
          "Genel değişken": "Gerekmez; her çağrının kendi değeri vardır.",
        },
        n: "Çağrılar bir yerde bitmelidir.",
        i: "Yığın neden dolar?",
      },
      {
        s: "Her çağrının n değeri nerede tutulur?",
        d: "Yığında, o çağrıya ayrılan yerde",
        y: {
          "Tek bir ortak n’de": "Öyle olsaydı dönüşte eski değer kaybolurdu.",
          Dosyada: "Yerel değişkenler bellektedir.",
        },
        n: "Bu yüzden dönüşte eski n görülür.",
        i: "“çıkış 1, çıkış 2”.",
      },
      {
        s: "1’den 1000’e toplamak için hangisi uygundur?",
        d: "for döngüsü",
        y: {
          Özyineleme: "1000 çağrı yığında boşuna yer kaplar.",
          switch: "switch tekrar etmez.",
        },
        n: "Doğrusal tekrar için döngü yeter.",
        i: "Dallanma var mı?",
      },
    ],
    cikti: [
      (z) => {
        const n = int(z, 3, 6);
        return {
          k: r`
          #include <stdio.h>

          int t(int n) {
              if (n == 0) return 0;
              return n + t(n - 1);
          }

          int main(void) {
              printf("%d\n", t(${n}));
              return 0;
          }
          `,
          c: `${(n * (n + 1)) / 2}`,
          n: "n’den 1’e kadar toplanır.",
          i: "Çağrıları aç: n + (n-1) + …",
        };
      },
      {
        k: r`
        #include <stdio.h>

        void yaz(int n) {
            if (n == 0) return;
            yaz(n - 1);
            printf("%d ", n);
        }

        int main(void) {
            yaz(4);
            printf("\n");
            return 0;
        }
        `,
        c: "1 2 3 4",
        n: "Yazdırma çağrıdan sonra olduğu için dönüşte, küçükten büyüğe yapılır.",
        i: "printf gidişte mi dönüşte mi?",
        t: [["4 3 2 1", "printf çağrıdan önce olsaydı böyle olurdu."]],
      },
      {
        k: r`
        #include <stdio.h>

        void ikili(int n) {
            if (n > 1) ikili(n / 2);
            printf("%d", n % 2);
        }

        int main(void) {
            ikili(10);
            printf("\n");
            return 0;
        }
        `,
        c: "1010",
        n: "Kalanlar dönüşte yazılır; 10 ikilikte 1010’dur.",
        i: "10, 5, 2, 1 için kalanları sondan yaz.",
        t: [["0101", "Sıra ters; önce en içteki yazar."]],
      },
    ],
    bosluk: [
      {
        s: "Durma koşulunu ve küçülen çağrıyı yaz.",
        k: r`
        #include <stdio.h>

        int us(int a, int n) {
            if (n == ___) return 1;
            return a * us(a, ___);
        }

        int main(void) {
            printf("%d\n", us(2, 5));
            return 0;
        }
        `,
        a: [["0"], ["n - 1", "n-1"]],
        c: "32",
        n: "a⁰ = 1; her adımda üs bir azalır.",
        i: "Hangi üs hesap gerektirmez?",
        t: [[0, ["1"], "Bu, bir çarpanı eksik bırakır: 16."]],
      },
      {
        s: "Geri sayımı tamamla.",
        k: r`
        #include <stdio.h>

        void say(int n) {
            if (n < 1) ___;
            printf("%d\n", n);
            say(n - 1);
        }

        int main(void) {
            say(3);
            return 0;
        }
        `,
        a: [["return"]],
        c: "3\n2\n1",
        n: "return çağrıyı bitirir ve geri döner.",
        i: "Değer döndürmeden çık.",
        t: [[0, ["break"], "break yalnız döngü ve switch’te kullanılır."]],
      },
      {
        s: "Fonksiyon kendini çağırsın.",
        k: r`
        #include <stdio.h>

        int basamak(int n) {
            if (n < 10) return 1;
            return 1 + ___(n / 10);
        }

        int main(void) {
            printf("%d\n", basamak(4096));
            return 0;
        }
        `,
        a: [["basamak"]],
        c: "4",
        n: "Her çağrıda bir basamak eksilir.",
        i: "Aynı fonksiyonun adı.",
      },
    ],
    kaynaklar: [basvuru("language/functions", "Fonksiyonlar")],
  }),
);
