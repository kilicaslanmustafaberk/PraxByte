/** K10 Güvenli C: tanımsız davranış, güvenli metin, hata yönetimi. */
import { basvuru, bolum, cert, ders, dersler, int, r, tablo } from "./ortak.ts";

export const LESSONS = dersler(
  ders("k10-tanimsiz-davranis", {
    neden:
      "C bazı yanlışlarda ne olacağını söylemez. Program bugün çalışır, yarın başka derleyicide bozulur. Güvenlik açıklarının büyük bölümü buradan çıkar.",
    nerede: "Kod incelemesi, güvenlik denetimi, farklı bilgisayara taşıma.",
    hedefler: [
      "Sık tanımsız davranışları tanır.",
      "“Bende çalışıyor” sözünün neden yetmediğini açıklar.",
      "Denetim araçlarını kullanır.",
    ],
    on: ["k09-cok-dosya"],
    sure: 30,
    zorluk: 5,
    giris: [
      bolum(
        "Üç tür belirsizlik",
        "Tanımsız davranışta her şey olabilir. Belirtilmemiş davranışta birkaç geçerli yoldan biri seçilir. Gerçeklemeye bağlı davranışı derleyici belgesinde yazar; int’in boyutu gibi.",
        undefined,
        undefined,
        tablo(
          ["Kod", "Tür", "Doğrusu"],
          ["int n = INT_MAX; n + 1", "Tanımsız", "Önce sınırı denetle"],
          ["d[10] (10 elemanlı dizi)", "Tanımsız", "i < 10"],
          ['int x; printf("%d", x)', "Tanımsız olabilir", "İlk değer ver"],
          ["i = i++ + 1", "Tanımsız", "İki satıra böl"],
          [
            "f() + g() çağrı sırası",
            "Belirtilmemiş",
            "Sıra önemliyse ayrı satır",
          ],
          ["sizeof(long)", "Gerçeklemeye bağlı", "int64_t kullan"],
        ),
      ),
      bolum(
        "Laboratuvar yakalar, senin bilgisayarın yakalamayabilir",
        "Aşağıdaki toplama int sınırını aşar. Laboratuvar programı durdurur. Sıradan bir derleme eksi bir sayı yazıp sürdürebilir; derleyici, taşma olmaz varsayımıyla denetim satırını silebilir de.",
        r`
        #include <limits.h>
        #include <stdio.h>

        int main(void) {
            int fiyat = 2000000000;
            int kargo = 200000000;
            int toplam = fiyat + kargo;
            printf("%d\n", toplam);
            return 0;
        }
        `,
        undefined,
        { tuzak: ["tamsayiTasmasi", 7] },
      ),
    ],
    ayrinti: [
      bolum(
        "Taşmayı işlemden önce sor",
        "a + b > INT_MAX sorusu işe yaramaz: toplama zaten taşmıştır. Eşitsizliği düzenleyip sınırdan çıkar.",
        r`
        #include <limits.h>
        #include <stdbool.h>
        #include <stdio.h>

        static bool toplanabilir(int a, int b) {
            if (b > 0) return a <= INT_MAX - b;
            return a >= INT_MIN - b;
        }

        int main(void) {
            printf("%d\n", toplanabilir(2000000000, 200000000));
            printf("%d\n", toplanabilir(5, 6));
            return 0;
        }
        `,
        "0\n1",
      ),
      bolum(
        "Denetim araçları",
        "-Wall -Wextra uyarıları; -fsanitize=address,undefined çalışırken bellek ve tanımsız davranış denetimi; valgrind Linux’ta sızıntı denetimi yapar. Denetimli program yavaştır; geliştirme ve testte kullanılır, yayında kapatılır.",
      ),
      bolum(
        "Boş işaretçi örneği",
        "Listede arama yapan fonksiyon bulamazsa NULL döndürür. Denetlemeden kullanmak en sık çökme nedenidir.",
        r`
        #include <stdio.h>
        #include <string.h>

        int main(void) {
            const char *satir = "ad=Ada";
            const char *e = strchr(satir, ':');
            printf("%s\n", e != NULL ? e + 1 : "ayraç bulunamadı");
            return 0;
        }
        `,
        "ayraç bulunamadı",
      ),
    ],
    terimler: [
      [
        "tanımsız davranış",
        "undefined behavior",
        "Standardın sonucunu belirlemediği işlem.",
      ],
      [
        "gerçeklemeye bağlı davranış",
        "implementation-defined behavior",
        "Derleyicinin seçip belgelediği davranış.",
      ],
      [
        "denetleyici",
        "sanitizer",
        "Çalışırken hatalı erişimi yakalayan derleyici eklentisi.",
      ],
    ],
    hatalar: [
      [
        "“Bende çalışıyor” demek",
        "Tanımsız davranış başka derleyicide değişir.",
        "Uyarıları ve denetleyicileri aç.",
      ],
      [
        "Taşmayı toplamadan sonra denetlemek",
        "Derleyici denetimi silebilir.",
        "İşlemden önce sınırla karşılaştır.",
      ],
      [
        "i = i++ + 1 gibi iki değişiklik içeren satır yazmak",
        "Sıra belirlenmemiştir.",
        "Ayrı satırlara böl.",
      ],
    ],
    gercek: [
      "2014’teki Heartbleed açığı, istenen uzunluk denetlenmeden bellek kopyalanmasından doğdu.",
      "Uçak ve otomobil yazılımında MISRA C kuralları tanımsız davranışı yasaklar.",
    ],
    kavram: [
      {
        s: "Hangisi tanımsız davranıştır?",
        d: "int sınırını aşan toplama",
        y: {
          "unsigned int’in başa sarması":
            "İşaretsiz türlerde sarma tanımlıdır.",
          "7 / 2’nin 3 olması": "Kural böyledir.",
        },
        n: "İşaretli taşmanın sonucu belirlenmemiştir.",
        i: "İşaretli mi, işaretsiz mi?",
      },
      {
        s: "Program doğru sonucu verdi. Tanımsız davranış yok diyebilir miyiz?",
        d: "Hayır, bazen doğru görünür",
        y: {
          "Evet, sonuç doğruysa sorun yok":
            "Başka gün, başka derleyicide değişebilir.",
          "Evet, derleyici engellerdi": "Çoğunu derleyici göremez.",
        },
        n: "Denetleyici ile çalıştırıp uyarıları okumak gerekir.",
        i: "“Her şey olabilir” doğru sonucu da kapsar.",
      },
      {
        s: "a + b taşar mı diye hangisi doğru sorar? (b > 0)",
        d: "a > INT_MAX - b",
        y: {
          "a + b > INT_MAX":
            "Toplama zaten taşar; int INT_MAX’tan büyük olamaz.",
          "a + b < 0": "Taşmadan sonra bakmak geçtir.",
        },
        n: "Çıkarma taşmaz.",
        i: "Toplamayı hiç yapma.",
      },
    ],
    cikti: [
      (z) => {
        const a = int(z, 1, 9);
        return {
          k: r`
          #include <limits.h>
          int a = INT_MAX - ${a};
          int b = 5;
          if (a > INT_MAX - b) {
              printf("taşar\n");
          } else {
              printf("%d\n", INT_MAX - (a + b));
          }
          `,
          c: a < 5 ? "taşar" : `${a - 5}`,
          n: `Sınıra ${a} kalmış; 5 eklenecek.`,
          i: "Kalan yer 5’e yeter mi?",
        };
      },
      {
        k: r`
        unsigned u = 0;
        u -= 2;
        printf("%d\n", u > 1000);
        `,
        c: "1",
        n: "İşaretsiz tür başa sarar ve çok büyük olur; bu tanımlı davranıştır.",
        i: "-2 tutulabilir mi?",
        t: [["0", "unsigned eksi olamaz."]],
      },
      {
        k: r`
        int i = 3;
        int a = i;
        i++;
        int b = i;
        printf("%d %d\n", a, b);
        `,
        c: "3 4",
        n: "Adımlar ayrı satırlarda olduğu için sıra bellidir.",
        i: "Satır satır izle.",
      },
    ],
    bosluk: [
      {
        s: "Toplamadan önce sınırı denetle.",
        k: r`
        #include <limits.h>
        int a = INT_MAX, b = 1;
        if (a > ___ - b) {
            printf("sığmaz\n");
        }
        `,
        a: [["INT_MAX"]],
        c: "sığmaz",
        n: "En büyük değerden b çıkarılıp karşılaştırılır.",
        i: "limits.h’deki üst sınır.",
      },
      {
        s: "Değişkeni belirsiz bırakma.",
        k: r`
        int en_buyuk = ___;
        int d[] = {-5, -2, -9};
        for (int i = 1; i < 3; i++) {
            if (d[i] > en_buyuk) en_buyuk = d[i];
        }
        printf("%d\n", en_buyuk);
        `,
        a: [["-5"]],
        c: "-2",
        n: "İlk değer dizinin ilk elemanıdır; 0 ile başlarsan eksiler hiç seçilmez.",
        i: "Dizinin ilk elemanı.",
        t: [[0, ["0"], "Bütün elemanlar 0’dan küçük; sonuç 0 çıkar."]],
      },
      {
        s: "Dönen adresi kullanmadan önce denetle.",
        k: r`
        #include <string.h>
        const char *p = strstr("elma", "kivi");
        if (___) {
            printf("%s\n", p);
        } else {
            printf("yok\n");
        }
        `,
        a: [["p != NULL", "p", "p != 0"]],
        c: "yok",
        n: "NULL ise else çalışır.",
        i: "Boş değilse.",
        t: [[0, ["p == NULL"], "Koşul ters: NULL yazdırılmaya çalışılır."]],
      },
    ],
    kaynaklar: [
      basvuru("language/behavior", "Tanımsız davranış"),
      cert("INT32-C", "Tam sayı taşması"),
      cert("ARR30-C", "Dizi sınırı"),
    ],
  }),

  ders("k10-guvenli-metin", {
    neden:
      "Dışarıdan gelen metnin uzunluğuna güvenilmez. Sınır denetlemeyen kopyalama, saldırganın programın belleğini değiştirmesine yol açar.",
    nerede: "Ağdan gelen istek, dosya adı, kullanıcı girişi.",
    hedefler: [
      "Uzunluğu kopyalamadan önce denetler.",
      "Kesilmeyi hata olarak ele alır.",
      "Kullanıcı metnini biçim metni yapmaz.",
    ],
    on: ["k10-tanimsiz-davranis"],
    sure: 25,
    zorluk: 4,
    giris: [
      bolum(
        "Sınırlı kopyalama",
        "Fonksiyon hedefin boyutunu da alır, sığmıyorsa kopyalamadan hata döndürür. Böylece yarım bir dosya adıyla yanlış dosya açılmaz.",
        r`
        #include <stdbool.h>
        #include <stdio.h>
        #include <string.h>

        static bool kopyala(char *hedef, size_t boyut, const char *kaynak) {
            size_t n = strlen(kaynak);
            if (n >= boyut) return false;
            memcpy(hedef, kaynak, n + 1);
            return true;
        }

        int main(void) {
            char ad[8];
            printf("%d\n", kopyala(ad, sizeof ad, "Ada"));
            printf("%s\n", ad);
            printf("%d\n", kopyala(ad, sizeof ad, "çok uzun bir ad"));
            return 0;
        }
        `,
        "1\nAda\n0",
      ),
      bolum(
        "Biçim metni kullanıcıdan gelmez",
        'printf(girdi) yazarsan kullanıcı %x ya da %s koyarak bellekten okuma, %n koyarak belleğe yazma yapabilir. Her zaman printf("%s", girdi) yaz.',
        r`
        const char *girdi = "%x %x indirim";
        printf("%s\n", girdi);
        `,
        "%x %x indirim",
      ),
    ],
    ayrinti: [
      bolum(
        "Uzunluğu karşı taraf söylüyorsa",
        "Gelen pakette “uzunluk” alanı vardır diye ona güvenme. Gerçekten gelen bayt sayısıyla ve kendi arabelleğinle karşılaştır.",
        r`
        #include <stdio.h>
        #include <string.h>

        static int oku(const char *paket, size_t gelen, char *hedef, size_t boyut) {
            if (gelen < 1) return -1;
            size_t istenen = (unsigned char)paket[0];
            if (istenen > gelen - 1 || istenen >= boyut) return -1;
            memcpy(hedef, paket + 1, istenen);
            hedef[istenen] = '\0';
            return (int)istenen;
        }

        int main(void) {
            char h[16];
            printf("%d %s\n", oku("\003abc", 4, h, sizeof h), h);
            printf("%d\n", oku("\011abc", 4, h, sizeof h));
            return 0;
        }
        `,
        "3 abc\n-1",
      ),
      bolum(
        "strncpy tuzağı",
        "strncpy sığmayan metnin sonuna sıfır koymaz. Sonraki strlen dizinin dışına taşar. Birleştirme ve kopyalama için snprintf ya da yukarıdaki gibi denetimli bir fonksiyon kullan.",
        r`
        #include <string.h>
        char h[4] = "xxx";
        strncpy(h, "abcdef", sizeof h);
        printf("%d\n", h[3] == '\0');
        h[sizeof h - 1] = '\0';
        printf("%s\n", h);
        `,
        "0\nabc",
      ),
    ],
    terimler: [
      [
        "güvenilmeyen girdi",
        "untrusted input",
        "Dışarıdan gelen ve denetlenmesi gereken veri.",
      ],
      ["kesilme", "truncation", "Sığmayan metnin sonunun atılması."],
      [
        "biçim metni açığı",
        "format string vulnerability",
        "Kullanıcı metninin printf biçimi olarak kullanılması.",
      ],
    ],
    hatalar: [
      [
        "strcpy ile kullanıcı metnini kopyalamak",
        "Uzunluk denetlenmez.",
        "Önce strlen ile karşılaştır.",
      ],
      [
        "n > boyut diye denetlemek",
        "Sonlandırıcıya yer kalmaz.",
        "n >= boyut ise reddet.",
      ],
      [
        "Kesilen metinle devam etmek",
        "Farklı bir dosya ya da kullanıcı seçilebilir.",
        "Kesilmeyi hata say.",
      ],
    ],
    gercek: [
      "Web sunucusu 8 KB’tan uzun başlığı kopyalamaz, 431 hatası döndürür.",
      "Kod incelemesinde strcpy, strcat ve sprintf aranması alışılmış ilk adımdır.",
    ],
    kavram: [
      {
        s: "char h[8]; için en çok kaç baytlık metin sığar?",
        d: "7",
        y: { "8": "Sonlandırıcıya yer gerekir.", "9": "Dizi taşar." },
        n: "Boyut eksi bir.",
        i: "'\\0'.",
      },
      {
        s: "Kullanıcı adını ekrana yazmanın güvenli yolu?",
        d: 'printf("%s", ad);',
        y: {
          "printf(ad);": "Addaki % işaretleri belirteç sayılır.",
          "gets(ad);": "Yazmaz, okur; üstelik dilden kaldırıldı.",
        },
        n: "Metin veridir, biçim değildir.",
        i: "% içeren ad düşün.",
      },
      {
        s: "Metin sığmıyorsa en güvenli davranış nedir?",
        d: "Kopyalamayıp hata bildirmek",
        y: {
          "Sessizce kesmek": "Anlam değişir, kimse fark etmez.",
          "Yine de kopyalamak": "Arabellek taşar.",
        },
        n: "Çağıran ne yapacağına karar verir.",
        i: "Yarım dosya adı.",
      },
    ],
    cikti: [
      (z) => {
        const n = int(z, 3, 6);
        return {
          k: r`
          #include <string.h>
          const char *k = "kitap";
          size_t boyut = ${n};
          printf("%s\n", strlen(k) >= boyut ? "sığmaz" : "sığar");
          `,
          c: n > 5 ? "sığar" : "sığmaz",
          n: "Beş harf ve sıfır için altı yer gerekir.",
          i: "Sonlandırıcıyı say.",
        };
      },
      {
        k: r`
        char s[4];
        int n = snprintf(s, sizeof s, "%d", 12345);
        printf("%s %d\n", s, n);
        `,
        c: "123 5",
        n: "Üç basamak yazılır; dönüş gereken uzunluğu bildirir.",
        i: "snprintf neyi döndürür?",
        t: [["123 3", "Dönüş yazılan değil, gereken uzunluktur."]],
      },
      {
        k: r`
        const char *s = "%d puan";
        printf("%s\n", s);
        `,
        c: "%d puan",
        n: "s veri olarak yazılır; içindeki %d işlenmez.",
        i: "Biçim metni hangisi?",
      },
    ],
    bosluk: [
      {
        s: "Sığmayanı reddet.",
        k: r`
        #include <string.h>
        char h[4];
        const char *k = "kule";
        if (strlen(k) ___ sizeof h) {
            printf("reddedildi\n");
        }
        `,
        a: [[">="]],
        c: "reddedildi",
        n: "“kule” 4 bayttır ve sonlandırıcıya yer kalmaz; bu yüzden eşitlik de reddedilir.",
        i: "Eşitliği de kapsa.",
      },
      {
        s: "Kullanıcı metnini veri olarak yaz.",
        k: r`
        const char *ad = "100%";
        printf(___, ad);
        printf("\n");
        `,
        a: [['"%s"']],
        c: "100%",
        n: "Biçim metni sabit kalır.",
        i: "Metin belirteci, çift tırnakta.",
        t: [[0, ['"%c"'], "%c tek karakter ister."]],
      },
      {
        s: "Sonlandırıcıyı kendin koy.",
        k: r`
        char h[3] = {'a', 'b', 'c'};
        h[___] = '\0';
        printf("%s\n", h);
        `,
        a: [["2", "sizeof h - 1"]],
        c: "ab",
        n: "Son eleman sıfır olunca metin güvenle biter.",
        i: "Son geçerli indis.",
        t: [[0, ["3"], "Dizinin dışına yazılır."]],
      },
    ],
    kaynaklar: [
      cert("STR31-C", "Yeterli yer ayırma"),
      cert("FIO30-C", "Kullanıcı metnini biçim yapmama"),
      basvuru("string/byte/strncpy", "strncpy"),
    ],
  }),

  ders("k10-hata-yonetimi", {
    neden:
      "C’de istisna yoktur. Dosya açılamadığında, bellek bittiğinde ya da girdi bozuk olduğunda bunu dönüş değerinden anlayıp aldığın kaynakları geri vermen gerekir.",
    nerede: "Uzun süre çalışan her programda.",
    hedefler: [
      "Hata kodu enum’u kurar.",
      "Kaynakları tek çıkışta geri verir.",
      "Hata iletisini stderr’e yazar.",
    ],
    on: ["k10-guvenli-metin"],
    sure: 30,
    zorluk: 4,
    giris: [
      bolum(
        "Hata kodu döndürmek",
        "Her olası sonuç enum’da adlandırılır. Çağıran sonucu denetler, kullanıcıya anlaşılır metin gösterir. Hata iletileri stderr akışına yazılır; böylece çıktı dosyaya yönlendirilse bile ekranda görünür.",
        r`
        #include <stdio.h>
        #include <stdlib.h>

        typedef enum { TAMAM, BOS, SAYI_DEGIL, ARALIK_DISI } Sonuc;

        static Sonuc yas_coz(const char *s, int *yas) {
            if (*s == '\0') return BOS;
            char *son;
            long n = strtol(s, &son, 10);
            if (*son != '\0') return SAYI_DEGIL;
            if (n < 0 || n > 130) return ARALIK_DISI;
            *yas = (int)n;
            return TAMAM;
        }

        int main(void) {
            const char *ileti[] = {"tamam", "boş bırakılmış", "sayı değil", "aralık dışında"};
            const char *deneme[] = {"42", "", "on", "900"};
            for (int i = 0; i < 4; i++) {
                int yas;
                printf("%s\n", ileti[yas_coz(deneme[i], &yas)]);
            }
            return 0;
        }
        `,
        "tamam\nboş bırakılmış\nsayı değil\naralık dışında",
      ),
      bolum(
        "Tek çıkışta temizlik",
        "Birden çok kaynak alan fonksiyonda her hata yolunda ayrı ayrı free yazmak unutulur. İşaretçilere NULL ile başla, hata olunca sondaki temizlik bölümüne atla. goto’nun C’de kabul gören kullanımı budur.",
        r`
        #include <stdio.h>
        #include <stdlib.h>

        static int isle(int n) {
            int sonuc = -1;
            int *a = NULL, *b = NULL;

            a = malloc(10 * sizeof *a);
            if (a == NULL) goto son;
            if (n < 0) goto son;            // bozuk girdi
            b = malloc(10 * sizeof *b);
            if (b == NULL) goto son;

            a[0] = n;
            b[0] = a[0] * 2;
            sonuc = b[0];
        son:
            free(b);                        // NULL ise zararsız
            free(a);
            return sonuc;
        }

        int main(void) {
            printf("%d %d\n", isle(21), isle(-1));
            return 0;
        }
        `,
        "42 -1",
      ),
    ],
    ayrinti: [
      bolum(
        "errno",
        "Standart kitaplığın birçok fonksiyonu başarısızlığın nedenini errno’ya yazar. Yalnız başarısızlıktan hemen sonra okunur; araya başka çağrı girerse değişebilir. strtol’un taşması böyle anlaşılır.",
        r`
        #include <errno.h>
        #include <stdlib.h>
        errno = 0;
        long n = strtol("99999999999999999999", NULL, 10);
        if (errno == ERANGE) {
            printf("sayı çok büyük\n");
        } else {
            printf("%ld\n", n);
        }
        `,
        "sayı çok büyük",
      ),
      bolum(
        "İyi hata iletisi",
        "Ne oldu, neyle ilgiliydi, kullanıcı ne yapabilir? “Hata -3” yerine “ayar.txt okunamadı; varsayılan ayarlar kullanılıyor” yaz. Çıkış kodunu da 0’dan farklı ver ki betikler anlasın.",
        r`
        #include <stdio.h>

        int main(void) {
            const char *ad = "ayar.txt";
            FILE *f = fopen(ad, "r");
            if (f == NULL) {
                fprintf(stderr, "%s okunamadı\n", ad);
                printf("varsayılan ayarlarla sürüyor\n");
                return 0;
            }
            fclose(f);
            return 0;
        }
        `,
        "varsayılan ayarlarla sürüyor",
      ),
    ],
    terimler: [
      ["hata kodu", "error code", "Sonucun türünü bildiren değer."],
      [
        "standart hata akışı",
        "standard error",
        "Hata iletilerinin yazıldığı akış; stderr.",
      ],
      [
        "kaynak temizliği",
        "resource cleanup",
        "Alınan belleği ve dosyaları geri verme.",
      ],
    ],
    hatalar: [
      [
        "Dönüş değerini yok saymak",
        "Hata, çok sonra başka yerde ortaya çıkar.",
        "Çağrının hemen ardından denetle.",
      ],
      [
        "errno’yu başarıdan sonra okumak",
        "Eski bir değer durabilir.",
        "Önce 0 yap, yalnız başarısızlıkta bak.",
      ],
      [
        "Hata yolunda free’yi atlamak",
        "Her başarısız denemede bellek sızar.",
        "Tek temizlik bölümü kur.",
      ],
    ],
    gercek: [
      "Yedekleme aracı kopyalanamayan dosyayı stderr’e yazar, ötekilere devam eder, sonunda 1 ile çıkar.",
      "Linux çekirdeğinde goto ile temizlik yaygın bir düzendir.",
    ],
    kavram: [
      {
        s: "Hata iletisi neden stderr’e yazılır?",
        d: "Asıl çıktıya karışmasın diye",
        y: {
          "Daha hızlı olduğu için": "Amaç ayrımdır.",
          "printf kullanılamadığı için": "Kullanılabilir ama çıktıyla karışır.",
        },
        n: "Çıktı dosyaya yönlendirilse de hata görünür.",
        i: "program > sonuc.txt",
      },
      {
        s: "Temizlik bölümünde free(b) neden b NULL iken de güvenlidir?",
        d: "free(NULL) hiçbir şey yapmaz",
        y: {
          "Derleyici satırı siler": "Satır çalışır, etkisizdir.",
          "b’nin belleği vardır": "NULL ise yoktur.",
        },
        n: "Bu yüzden işaretçiler NULL ile başlatılır.",
        i: "malloc dersi.",
      },
      {
        s: "Hangisi en yararlı ileti?",
        d: "rapor.csv, 12. satır: adet sayı değil",
        y: {
          "Hata oluştu": "Nerede ve ne olduğu belirsiz.",
          "Hata -3": "Kod kullanıcıya bir şey söylemez.",
        },
        n: "Dosya, yer ve neden vardır.",
        i: "Kullanıcı ne yapacağını bilmeli.",
      },
    ],
    cikti: [
      (z) => {
        const n = int(z, -3, 3);
        return {
          k: r`
          #include <stdio.h>

          static int kontrol(int n) {
              int s = 1;
              if (n < 0) goto son;
              s = 0;
          son:
              printf("temizlik ");
              return s;
          }

          int main(void) {
              printf("%d\n", kontrol(${n}));
              return 0;
          }
          `,
          c: `temizlik ${n < 0 ? 1 : 0}`,
          n: "Temizlik bölümü her iki yolda da çalışır.",
          i: "goto yalnız ara satırları atlar.",
        };
      },
      {
        k: r`
        #include <stdlib.h>
        char *son;
        long n = strtol("12x", &son, 10);
        if (*son != '\0') {
            printf("bozuk: %c\n", *son);
        } else {
            printf("%ld\n", n);
        }
        `,
        c: "bozuk: x",
        n: "Çözme x’te durur; metin tamamen sayı değildir.",
        i: "son neyi gösteriyor?",
        t: [["12", "Artık karakter olduğu için ilk bölüm çalışır."]],
      },
      {
        k: r`
        enum { TAMAM, HATA };
        int sonuc = TAMAM;
        for (int i = 0; i < 4; i++) {
            if (i == 2) {
                sonuc = HATA;
                continue;
            }
            printf("%d ", i);
        }
        printf("çıkış %d\n", sonuc);
        `,
        c: "0 1 3 çıkış 1",
        n: "Bir öğe başarısız olsa da ötekiler işlenir ve sonuç hatayı bildirir.",
        i: "continue neyi atlar?",
      },
    ],
    bosluk: [
      {
        s: "İletiyi hata akışına yaz.",
        k: r`
        fprintf(___, "uyarı\n");
        printf("çıktı\n");
        `,
        a: [["stderr"]],
        c: "çıktı",
        n: "stderr ayrı bir akıştır; asıl çıktıda yalnız ikinci satır görünür.",
        i: "“standard error”.",
        t: [[0, ["stdout"], "Uyarı asıl çıktıya karışır."]],
      },
      {
        s: "Hata olunca temizliğe git.",
        k: r`
        #include <stdio.h>
        #include <stdlib.h>

        int main(void) {
            int *p = malloc(sizeof *p);
            if (p == NULL) return 1;
            *p = -4;
            if (*p < 0) ___ son;
            printf("işlendi\n");
        son:
            free(p);
            printf("bitti\n");
            return 0;
        }
        `,
        a: [["goto"]],
        c: "bitti",
        n: "Ara satır atlanır, bellek geri verilir.",
        i: "“Git”.",
      },
      {
        s: "Taşma bilgisini oku.",
        k: r`
        #include <errno.h>
        #include <stdlib.h>
        ___ = 0;
        strtol("77777777777777777777", NULL, 10);
        printf("%d\n", errno == ERANGE);
        `,
        a: [["errno"]],
        c: "1",
        n: "Çağrıdan önce sıfırlanır, sonra denetlenir.",
        i: "“Error number”.",
      },
    ],
    kaynaklar: [
      basvuru("error/errno", "errno"),
      basvuru("language/goto", "goto"),
      cert("ERR33-C", "Hataları yakalama"),
    ],
  }),
);
