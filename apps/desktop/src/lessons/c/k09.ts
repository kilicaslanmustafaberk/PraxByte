/** K09 Dosyalar ve büyük program: dosya işlemleri, önişlemci, çok dosyalı düzen. */
import { basvuru, bolum, cert, ders, dersler, int, r, tablo } from "./ortak.ts";

export const LESSONS = dersler(
  ders("k09-dosya", {
    neden:
      "Program kapanınca bellekteki her şey silinir. Kalmasını istediğin bilgi dosyaya yazılır.",
    nerede: "Ayarlar, kayıtlar, raporlar, veri aktarımı.",
    hedefler: [
      "fopen, fprintf, fgets ve fclose kullanır.",
      "Kip seçimini yapar.",
      "Açılamayan dosyayı ele alır.",
    ],
    on: ["k08-bagli-liste"],
    sure: 30,
    zorluk: 4,
    giris: [
      bolum(
        "Aç, yaz, kapat",
        "fopen dosya adını ve kipi alır, FILE * döndürür. Açılamazsa NULL gelir. fclose, bekleyen verinin yazılmasını da sağlar. Laboratuvarda dosyalar yalnız program çalışırken bellekte durur; bilgisayarının dosyalarına dokunulmaz.",
        r`
        #include <stdio.h>

        int main(void) {
            FILE *f = fopen("not.txt", "w");
            if (f == NULL) {
                printf("açılamadı\n");
                return 1;
            }
            fprintf(f, "Ada %d\n", 90);
            fprintf(f, "Can %d\n", 75);
            fclose(f);

            f = fopen("not.txt", "r");
            if (f == NULL) return 1;
            char satir[64];
            while (fgets(satir, sizeof satir, f) != NULL) {
                printf("> %s", satir);
            }
            fclose(f);
            return 0;
        }
        `,
        "> Ada 90\n> Can 75",
      ),
      bolum(
        "Olmayan dosya",
        "Okuma kipinde dosya yoksa NULL döner. perror ve strerror(errno) nedeni yazar. Kullanıcıya hangi dosyanın açılamadığını söyle.",
        r`
        #include <stdio.h>

        int main(void) {
            const char *ad = "yok.txt";
            FILE *f = fopen(ad, "r");
            if (f == NULL) {
                printf("%s açılamadı, varsayılanlar kullanılıyor\n", ad);
                return 0;
            }
            fclose(f);
            return 0;
        }
        `,
        "yok.txt açılamadı, varsayılanlar kullanılıyor",
      ),
    ],
    ayrinti: [
      bolum(
        "Kipler",
        "“w” var olan dosyanın içeriğini siler; kayıt eklemek için “a” gerekir. İkili veri için sona b eklenir: “rb”, “wb”.",
        r`
        FILE *f = fopen("gunluk.txt", "w");
        if (!f) return 1;
        fputs("ilk\n", f);
        fclose(f);
        f = fopen("gunluk.txt", "a");
        if (!f) return 1;
        fputs("ikinci\n", f);
        fclose(f);
        f = fopen("gunluk.txt", "r");
        if (!f) return 1;
        int c;
        while ((c = fgetc(f)) != EOF) putchar(c);
        fclose(f);
        `,
        "ilk\nikinci",
        tablo(
          ["Kip", "Dosya yoksa", "Dosya varsa"],
          ["r", "NULL döner", "Baştan okunur"],
          ["w", "Oluşturulur", "İçeriği silinir"],
          ["a", "Oluşturulur", "Sonuna eklenir"],
        ),
      ),
      bolum(
        "Satırdan değer çözmek",
        "Satırı fgets ile al, sscanf ile parçala. Dönüş değeri kaç alanın çözüldüğünü söyler; bozuk satır atlanır.",
        r`
        #include <stdio.h>

        int main(void) {
            FILE *f = fopen("stok.csv", "w");
            if (!f) return 1;
            fputs("kalem,12\nbozuk satır\ndefter,5\n", f);
            fclose(f);

            f = fopen("stok.csv", "r");
            if (!f) return 1;
            char satir[64], ad[32];
            int adet, toplam = 0, bozuk = 0;
            while (fgets(satir, sizeof satir, f)) {
                if (sscanf(satir, "%31[^,],%d", ad, &adet) == 2) toplam += adet;
                else bozuk++;
            }
            fclose(f);
            printf("toplam %d, bozuk %d\n", toplam, bozuk);
            return 0;
        }
        `,
        "toplam 17, bozuk 1",
      ),
      bolum(
        "fgetc neden int döndürür?",
        "Dosya sonu EOF, geçerli hiçbir karakterle karışmayan eksi bir sayıdır. Sonucu char’a koyarsan bazı sistemlerde döngü ya hiç bitmez ya erken biter.",
      ),
    ],
    terimler: [
      ["dosya kipi", "file mode", "Okuma, yazma ya da ekleme seçimi."],
      [
        "dosya sonu",
        "end of file, EOF",
        "Okunacak veri kalmadığını bildiren değer.",
      ],
      ["tamponlama", "buffering", "Verinin toplanıp topluca yazılması."],
    ],
    hatalar: [
      ["Kayıt eklerken “w” kullanmak", "Eski kayıtlar silinir.", "“a” kullan."],
      [
        "fclose’u unutmak",
        "Son satırlar yazılmadan kalabilir.",
        "Açtığın her dosyayı kapat.",
      ],
      [
        "while (!feof(f)) ile okumak",
        "feof ancak başarısız okumadan sonra doğru olur; son satır iki kez işlenir.",
        "Okuma fonksiyonunun dönüşünü koşul yap.",
      ],
    ],
    gercek: [
      "Algılayıcı kaydedici her ölçümü “a” kipiyle dosyaya ekler.",
      "Program ayarları okuyamazsa varsayılanlarla açılır ve kullanıcıyı uyarır.",
    ],
    kavram: [
      {
        s: "Var olan kaydın sonuna satır eklemek için kip?",
        d: '"a"',
        y: { '"w"': "İçeriği siler.", '"r"': "Yalnız okur." },
        n: "a, append (ekle) sözcüğündendir.",
        i: "Eski satırlar kalmalı.",
      },
      {
        s: "fopen NULL döndürürse ilk ne yapılır?",
        d: "Kullanıcıya bildirilir ya da varsayılana geçilir",
        y: {
          "fclose(f) çağrılır": "Açılmayan dosya kapatılmaz.",
          "Okumaya devam edilir": "NULL üzerinden okumak tanımsızdır.",
        },
        n: "Dosya kullanılmadan önce denetlenir.",
        i: "Elinde dosya var mı?",
      },
      {
        s: 'sscanf(satir, "%31[^,],%d", …) 1 döndürdü. Anlamı?',
        d: "Yalnız ad çözüldü, sayı okunamadı",
        y: {
          "Satır doğru": "İki alan bekleniyordu.",
          "Dosya bitti": "sscanf metin üzerinde çalışır.",
        },
        n: "Dönüş, çözülen alan sayısıdır.",
        i: "Kaç alan istendi?",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [int(z, 1, 9), int(z, 10, 20)];
        return {
          k: r`
          FILE *f = fopen("s.txt", "w");
          if (!f) return 1;
          fprintf(f, "%d %d", ${a}, ${b});
          fclose(f);
          f = fopen("s.txt", "r");
          if (!f) return 1;
          int x, y;
          if (fscanf(f, "%d %d", &x, &y) == 2) printf("%d\n", x + y);
          fclose(f);
          `,
          c: `${a + b}`,
          n: "Yazılan iki sayı geri okunup toplanır.",
          i: "Dosyada ne var?",
        };
      },
      {
        k: r`
        FILE *f = fopen("a.txt", "w");
        if (!f) return 1;
        fputs("bir\n", f);
        fclose(f);
        f = fopen("a.txt", "w");
        if (!f) return 1;
        fputs("iki\n", f);
        fclose(f);
        f = fopen("a.txt", "r");
        if (!f) return 1;
        char s[16];
        while (fgets(s, sizeof s, f)) printf("%s", s);
        fclose(f);
        `,
        c: "iki",
        n: "İkinci “w” ilk içeriği siler.",
        i: "Kip ne?",
        t: [["bir\niki", "Eklemek için “a” gerekirdi."]],
      },
      {
        k: r`
        FILE *f = fopen("hic_olmayan.txt", "r");
        printf("%s\n", f == NULL ? "yok" : "var");
        `,
        c: "yok",
        n: "“r” kipi dosya oluşturmaz.",
        i: "Tablonun ilk satırı.",
      },
    ],
    bosluk: [
      {
        s: "Dosyayı aç ve kapat.",
        k: r`
        FILE *f = ___("k.txt", "w");
        if (f == NULL) return 1;
        fputs("x", f);
        printf("%d\n", ___(f));
        `,
        a: [["fopen"], ["fclose"]],
        c: "0",
        n: "fclose başarıda 0 döndürür.",
        i: "f ile başlayan aç ve kapat.",
      },
      {
        s: "Kayıtları silmeden ekle.",
        k: r`
        FILE *f = fopen("g.txt", "w");
        if (!f) return 1;
        fputs("A", f);
        fclose(f);
        f = fopen("g.txt", "___");
        if (!f) return 1;
        fputs("B", f);
        fclose(f);
        f = fopen("g.txt", "r");
        if (!f) return 1;
        char s[8];
        if (fgets(s, sizeof s, f)) printf("%s\n", s);
        fclose(f);
        `,
        a: [["a", "a+"]],
        c: "AB",
        n: "a kipi sona yazar.",
        i: "“Append”.",
        t: [[0, ["w"], "Yalnız B kalır."]],
      },
      {
        s: "Ekrana değil, dosyaya yazan fonksiyonu seç.",
        k: r`
        FILE *f = fopen("n.txt", "w");
        if (!f) return 1;
        ___(f, "%d", 42);
        fclose(f);
        f = fopen("n.txt", "r");
        if (!f) return 1;
        int n = 0;
        if (fscanf(f, "%d", &n) == 1) printf("%d\n", n);
        fclose(f);
        `,
        a: [["fprintf"]],
        c: "42",
        n: "fprintf ilk parametre olarak akış alır.",
        i: "printf’in başına bir harf.",
        t: [[0, ["printf"], "printf ilk parametrede metin bekler."]],
      },
    ],
    kaynaklar: [
      basvuru("io/fopen", "fopen"),
      basvuru("io/fgets", "fgets"),
      cert("FIO42-C", "Dosyayı kapatma"),
    ],
  }),

  ders("k09-onislemci", {
    neden:
      "# ile başlayan satırlar derlemeden önce metin olarak uygulanır. Sabitler, koşullu derleme ve makro tuzakları buradan gelir.",
    nerede:
      "Başlık koruması, hata ayıklama satırları, farklı işletim sistemleri.",
    hedefler: [
      "#define ile sabit tanımlar.",
      "Makroda ayraç kullanmanın nedenini açıklar.",
      "#ifdef ile bölüm seçer.",
    ],
    on: ["k09-dosya"],
    sure: 25,
    zorluk: 4,
    giris: [
      bolum(
        "Metin yerine metin",
        "#define ADI deger yazınca önişlemci sonraki satırlarda ADI gördüğü yere deger metnini koyar. Tür ve kapsam bilmez. Sona noktalı virgül konmaz.",
        r`
        #include <stdio.h>

        #define SINIR 3
        #define SURUM "1.4"

        int main(void) {
            for (int i = 0; i < SINIR; i++) printf("%d ", i);
            printf("(%s)\n", SURUM);
            return 0;
        }
        `,
        "0 1 2 (1.4)",
      ),
      bolum(
        "Ayraçsız makro tuzağı",
        "KOTU(2 + 1) metin olarak 2 + 1 * 2 + 1 olur ve 5 eder. Parametreyi ve sonucu ayraca alırsan 9 çıkar. Daha iyisi, kısa bir fonksiyon yazmaktır.",
        r`
        #include <stdio.h>

        #define KOTU(x) x * x
        #define IYI(x) ((x) * (x))

        static int kare(int x) {
            return x * x;
        }

        int main(void) {
            printf("%d %d %d\n", KOTU(2 + 1), IYI(2 + 1), kare(2 + 1));
            return 0;
        }
        `,
        "5 9 9",
      ),
    ],
    ayrinti: [
      bolum(
        "Koşullu derleme",
        "Koşul derleme anında değerlendirilir. Seçilmeyen bölüm programa hiç girmez. Hata ayıklama satırları böyle açılıp kapatılır; _WIN32 ve __linux__ gibi hazır adlar işletim sistemini söyler.",
        r`
        #include <stdio.h>

        #define AYRINTI 1

        int main(void) {
            int toplam = 0;
            for (int i = 1; i <= 3; i++) {
                toplam += i;
        #if AYRINTI
                printf("i=%d toplam=%d\n", i, toplam);
        #endif
            }
            printf("%d\n", toplam);
            return 0;
        }
        `,
        "i=1 toplam=1\ni=2 toplam=3\ni=3 toplam=6\n6",
      ),
      bolum(
        "Yerini bildiren adlar",
        "__LINE__ satır numarası, __func__ içinde bulunulan fonksiyonun adıdır. Kayıt satırlarında işe yarar. assert, koşul yanlışsa bunları yazıp programı durdurur.",
        r`
        #include <assert.h>
        #include <stdio.h>

        static int yarisi(int n) {
            assert(n % 2 == 0);
            printf("%s\n", __func__);
            return n / 2;
        }

        int main(void) {
            printf("%d\n", yarisi(8));
            return 0;
        }
        `,
        "yarisi\n4",
      ),
      bolum(
        "Ne zaman makro?",
        "Sayı sabiti için enum ya da const, hesap için fonksiyon yeğle: tür denetimi olur ve hata ayıklayıcıda görünür. Makro, koşullu derleme ve dizi boyutu gibi derleme anı değerleri için kalsın.",
      ),
    ],
    terimler: [
      [
        "önişlemci",
        "preprocessor",
        "Derlemeden önce # satırlarını uygulayan adım.",
      ],
      ["makro", "macro", "Yerine metin konan ad."],
      [
        "koşullu derleme",
        "conditional compilation",
        "Kodun bir bölümünü derlemeye katıp katmama.",
      ],
      ["doğrulama", "assertion", "Yanlış olmaması gereken koşulu denetleme."],
    ],
    hatalar: [
      [
        "#define N 5; yazmak",
        "Noktalı virgül de metne girer: d[5;]",
        "Sona işaret koyma.",
      ],
      [
        "Makro parametresini ayraçsız kullanmak",
        "Öncelik bozulur.",
        "((x) * (x)) yaz ya da fonksiyon kullan.",
      ],
      [
        "Makroya i++ vermek",
        "Parametre iki kez yazıldıysa iki kez artar.",
        "Yan etkili ifade verme.",
      ],
    ],
    gercek: [
      "Aynı kaynak Windows ve Linux’ta #ifdef _WIN32 ile farklı dosya yolu kullanır.",
      "Yayın sürümünde NDEBUG tanımlanınca assert satırları kaybolur.",
    ],
    kavram: [
      {
        s: "#define KATLA(x) x + x için 3 * KATLA(2) kaçtır?",
        d: "8",
        y: {
          "12": "Ayraç yok; metin 3 * 2 + 2 olur.",
          "6": "Ekleme de yapılır.",
        },
        n: "3 * 2 + 2 = 8.",
        i: "Metni yerine koy.",
      },
      {
        s: "#if 0 … #endif arasındaki kod ne olur?",
        d: "Derlenmez",
        y: {
          "Çalışır ama yazmaz": "Programa hiç girmez.",
          "Hata verir": "Bölümü kapatmanın bilinen yoludur.",
        },
        n: "Önişlemci o bölümü atar.",
        i: "0 yanlış demek.",
      },
      {
        s: "Kare hesabı için hangisi daha güvenlidir?",
        d: "Fonksiyon",
        y: {
          "Ayraçsız makro": "Öncelik hatası üretir.",
          "İki kez #define": "Sorunu çözmez.",
        },
        n: "Fonksiyon parametreyi bir kez hesaplar ve türü denetler.",
        i: "KARE(i++) ne yapar?",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [int(z, 2, 4), int(z, 1, 4)];
        return {
          k: r`
          #include <stdio.h>
          #define KARE(x) x * x

          int main(void) {
              printf("%d\n", KARE(${a} + ${b}));
              return 0;
          }
          `,
          c: `${a + b * a + b}`,
          n: `Metin ${a} + ${b} * ${a} + ${b} olur.`,
          i: "Makroyu elle aç.",
          t: [
            [`${(a + b) ** 2}`, "Ayraç olmadığı için önce toplama yapılmaz."],
          ],
        };
      },
      {
        k: r`
        #include <stdio.h>
        #define TEST

        int main(void) {
        #ifdef TEST
            printf("test\n");
        #else
            printf("yayın\n");
        #endif
            return 0;
        }
        `,
        c: "test",
        n: "TEST tanımlı olduğu için ilk bölüm derlenir; değeri olmasa da olur.",
        i: "ifdef: tanımlı mı?",
      },
      {
        k: r`
        #include <stdio.h>
        #define A 2
        #define B (A + 3)

        int main(void) {
            printf("%d\n", B * 2);
            return 0;
        }
        `,
        c: "10",
        n: "B ayraçlı olduğu için (2 + 3) * 2 olur.",
        i: "Ayraç var.",
        t: [["8", "Ayraç olmasaydı 2 + 3 * 2 = 8 olurdu."]],
      },
    ],
    bosluk: [
      {
        s: "Makroyu güvenli yaz.",
        k: r`
        #include <stdio.h>
        #define KATLA(x) (___ * 2)

        int main(void) {
            printf("%d\n", KATLA(1 + 4));
            return 0;
        }
        `,
        a: [["(x)"]],
        c: "10",
        n: "Parametre ayraçla korunur.",
        i: "x’i sar.",
        t: [[0, ["x"], "1 + 4 * 2 = 9 olur."]],
      },
      {
        s: "Koşullu bölümü kapat.",
        k: r`
        #include <stdio.h>

        int main(void) {
        #if 1
            printf("açık\n");
        #___
            return 0;
        }
        `,
        a: [["endif"]],
        c: "açık",
        n: "Her #if bir #endif ile biter.",
        i: "“end” ve “if”.",
      },
      {
        s: "Dizi boyutunu sabitle.",
        k: r`
        #include <stdio.h>
        #define ADET ___

        int main(void) {
            int d[ADET] = {0};
            printf("%zu\n", sizeof d / sizeof d[0]);
            return 0;
        }
        `,
        a: [["6"]],
        c: "6",
        n: "Önişlemci ADET yerine 6 yazar.",
        i: "Çıktıdaki sayı; işaret koyma.",
        t: [[0, ["6;"], "Noktalı virgül dizinin içine girer."]],
      },
    ],
    kaynaklar: [
      basvuru("preprocessor", "Önişlemci"),
      basvuru("error/assert", "assert"),
      cert("PRE01-C", "Makro parametrelerini ayraca alma"),
    ],
  }),

  ders("k09-cok-dosya", {
    neden:
      "Bin satırlık tek dosyada kimse aradığını bulamaz. Başlık dosyası “ne var”ı, kaynak dosya “nasıl yapılıyor”u tutar.",
    nerede: "Her gerçek C projesinde.",
    hedefler: [
      "Başlık ile kaynak dosyanın görevini ayırır.",
      "Başlık koruması yazar.",
      "static ve extern’in anlamını bilir.",
    ],
    on: ["k09-onislemci"],
    sure: 25,
    zorluk: 4,
    giris: [
      bolum(
        "Üç dosya",
        [
          "stok.h dışarıya açılan türleri ve fonksiyon bildirimlerini taşır. stok.c gövdeleri yazar ve kendi başlığını ekler. main.c yalnız başlığı ekleyip fonksiyonları kullanır.",
          "Derleme komutu bütün kaynakları verir: gcc -Wall main.c stok.c -o stok. Başlık dosyası komuta yazılmaz; #include onu getirir. Uygulamadaki laboratuvar tek dosya derler, bu yüzden aşağıdaki örnek bölümleri yorumlarla ayırır.",
        ],
        r`
        /* ---- stok.h ---- */
        #ifndef STOK_H
        #define STOK_H
        typedef struct {
            const char *ad;
            int adet;
        } Urun;
        int stok_dus(Urun *u, int n);
        #endif

        /* ---- stok.c ---- */
        int stok_dus(Urun *u, int n) {
            if (n > u->adet) return 0;
            u->adet -= n;
            return 1;
        }

        /* ---- main.c ---- */
        #include <stdio.h>

        int main(void) {
            Urun u = {"kalem", 5};
            printf("%d ", stok_dus(&u, 3));
            printf("%d ", stok_dus(&u, 3));
            printf("%d\n", u.adet);
            return 0;
        }
        `,
        "1 0 2",
      ),
      bolum(
        "Başlık koruması",
        "Aynı başlık iki yoldan eklenirse tür iki kez tanımlanır ve derleme durur. #ifndef ile başlayan üç satır, ikinci eklemeyi boş bırakır. #pragma once aynı işi tek satırda yapar; standartta yoktur ama yaygın derleyiciler destekler.",
        r`
        #ifndef AYAR_H
        #define AYAR_H
        enum { HIZ = 9600 };
        #endif

        #ifndef AYAR_H          /* ikinci ekleme: atlanır */
        #define AYAR_H
        enum { HIZ = 9600 };
        #endif

        #include <stdio.h>

        int main(void) {
            printf("%d\n", HIZ);
            return 0;
        }
        `,
        "9600",
      ),
    ],
    ayrinti: [
      bolum(
        "static fonksiyon: dosyaya özel",
        "Dosya düzeyinde static, adı yalnız o dosyada görünür yapar. Başka dosyadaki aynı adla çakışmaz ve başkası yanlışlıkla kullanamaz. Yardımcı fonksiyonları static yaz.",
        r`
        #include <stdio.h>

        static int sinirla(int n) {
            return n > 100 ? 100 : n;
        }

        int main(void) {
            printf("%d\n", sinirla(140));
            return 0;
        }
        `,
        "100",
      ),
      bolum(
        "Hangi dosyaya ne yazılır?",
        "Başlığa gövde ya da değişken tanımı koyarsan onu ekleyen her dosyada bir kopya oluşur ve bağlayıcı “duplicate symbol” der; GCC’nin iletisi “multiple definition of” diye başlar.",
        undefined,
        undefined,
        tablo(
          ["Öğe", "Başlık (.h)", "Kaynak (.c)"],
          ["Fonksiyon bildirimi", "Evet", ""],
          ["Fonksiyon gövdesi", "", "Evet"],
          ["struct ve typedef", "Dışarı açıksa", "Dosyaya özelse"],
          ["Ortak değişken", "extern int sayac;", "int sayac = 0;"],
          ["Yardımcı static fonksiyon", "", "Evet"],
        ),
      ),
      bolum(
        "Tırnak ve açılı ayraç",
        '#include "stok.h" önce kaynağın yanına bakar; kendi başlıkların içindir. #include <stdio.h> derleyicinin kitaplık klasörlerinde arar.',
      ),
    ],
    terimler: [
      [
        "başlık koruması",
        "include guard",
        "Başlığın iki kez eklenmesini önleyen #ifndef düzeni.",
      ],
      [
        "çeviri birimi",
        "translation unit",
        "Bir .c dosyası ve eklediği başlıkların tamamı.",
      ],
      ["arayüz", "interface", "Dışarıya açılan bildirimler; başlıkta durur."],
    ],
    hatalar: [
      [
        "Başlığa fonksiyon gövdesi yazmak",
        "Her dosyada bir kopya oluşur; bağlama durur.",
        "Gövdeyi .c dosyasına al.",
      ],
      [
        '#include "stok.c" yazmak',
        "Gövde iki kez derlenir.",
        "Başlığı ekle, .c’yi derleme komutuna yaz.",
      ],
      [
        "Yeni .c dosyasını komuta eklemeyi unutmak",
        "undefined symbol çıkar.",
        "Bütün kaynakları ya da bir Makefile kullan.",
      ],
    ],
    gercek: [
      "Bir kitaplık satın aldığında elinde .h ve derlenmiş dosya olur; gövdeyi görmeden kullanırsın.",
      "make, yalnız değişen .c dosyalarını yeniden derler.",
    ],
    kavram: [
      {
        s: "Fonksiyon gövdesi nereye yazılır?",
        d: ".c dosyasına",
        y: {
          ".h dosyasına": "Birden çok dosya eklerse çift tanım olur.",
          "İkisine de": "Aynı gövde iki kez olamaz.",
        },
        n: "Başlık bildirir, kaynak tanımlar.",
        i: "“Nasıl yapılıyor”.",
      },
      {
        s: "Başlık koruması neyi önler?",
        d: "Aynı tanımın iki kez görülmesini",
        y: {
          "Başkasının dosyayı açmasını": "Güvenlikle ilgisi yok.",
          "Fonksiyonun iki kez çağrılmasını": "Çalışma anıyla ilgisi yok.",
        },
        n: "İkinci eklemede içerik atlanır.",
        i: "#ifndef ne sorar?",
      },
      {
        s: "Dosya düzeyinde static int say(void) ne demektir?",
        d: "say yalnız bu dosyada görünür",
        y: {
          "Değeri değişmez": "Bu, const’un işi.",
          "Bir kez çalışır": "İstenildiği kadar çağrılır.",
        },
        n: "Ad dışarı açılmaz.",
        i: "Yerel static’ten farklı kullanım.",
      },
    ],
    cikti: [
      {
        k: r`
        #ifndef A_H
        #define A_H
        #define N 4
        #endif

        #ifndef A_H
        #define N 9
        #endif

        #include <stdio.h>

        int main(void) {
            printf("%d\n", N);
            return 0;
        }
        `,
        c: "4",
        n: "A_H ilk bölümde tanımlandığı için ikincisi atlanır.",
        i: "İkinci #ifndef doğru mu?",
        t: [["9", "Koruma ikinci bölümü boş bırakır."]],
      },
      (z) => {
        const a = int(z, 2, 9);
        return {
          k: r`
          #include <stdio.h>

          extern int sayac;

          static void artir(void) {
              sayac += ${a};
          }

          int sayac = 1;

          int main(void) {
              artir();
              artir();
              printf("%d\n", sayac);
              return 0;
          }
          `,
          c: `${1 + 2 * a}`,
          n: "extern yalnız bildirir; tek değişken vardır.",
          i: "Kaç kez artırıldı?",
        };
      },
      {
        k: r`
        #include <stdio.h>

        int uc_kati(int n);

        int main(void) {
            printf("%d\n", uc_kati(uc_kati(2)));
            return 0;
        }

        int uc_kati(int n) {
            return n * 3;
        }
        `,
        c: "18",
        n: "2 × 3 = 6, 6 × 3 = 18.",
        i: "İçteki çağrı önce.",
      },
    ],
    bosluk: [
      {
        s: "Başlık korumasını tamamla.",
        k: r`
        #___ SAYI_H
        #define SAYI_H
        enum { BUYUK = 1000 };
        #___

        #include <stdio.h>

        int main(void) {
            printf("%d\n", BUYUK);
            return 0;
        }
        `,
        a: [["ifndef"], ["endif"]],
        c: "1000",
        n: "“Tanımlı değilse” ile başlar, #endif ile biter.",
        i: "if not defined.",
        t: [[0, ["ifdef"], "Ad henüz tanımlı olmadığı için içerik atlanır."]],
      },
      {
        s: "Yardımcı fonksiyonu dosyaya özel yap.",
        k: r`
        #include <stdio.h>

        ___ int iki_kati(int n) {
            return n * 2;
        }

        int main(void) {
            printf("%d\n", iki_kati(21));
            return 0;
        }
        `,
        a: [["static"]],
        c: "42",
        n: "static ad başka dosyalardan görünmez.",
        i: "Kapsam dersindeki sözcük.",
      },
      {
        s: "Başka yerde tanımlı değişkeni bildir.",
        k: r`
        #include <stdio.h>

        ___ int surum;

        int main(void) {
            printf("%d\n", surum);
            return 0;
        }

        int surum = 7;
        `,
        a: [["extern"]],
        c: "7",
        n: "extern yer ayırmaz; tanımın başka yerde olduğunu söyler.",
        i: "“Dış”.",
        t: [[0, ["static"], "Tür uyuşmaz; sonraki tanım dışa açıktır."]],
      },
    ],
    kaynaklar: [
      basvuru("preprocessor/include", "#include"),
      basvuru("language/storage_duration", "static ve extern"),
      cert("PRE06-C", "Başlık koruması"),
    ],
  }),
);
