/** K08 Dinamik bellek: malloc ve free, büyüyen dizi, bağlı liste. */
import { basvuru, bolum, cert, ders, dersler, int, r, tablo } from "./ortak.ts";

export const LESSONS = dersler(
  ders("k08-malloc-ve-free", {
    neden:
      "Kaç kayıt geleceğini program çalışmadan bilemezsin. malloc çalışma sırasında yer ayırır, free geri verir.",
    nerede:
      "Kullanıcının seçtiği sayıda ölçüm, dosyanın tamamını belleğe alma, listeler.",
    hedefler: [
      "malloc ve calloc ile yer ayırır.",
      "Başarısızlığı denetler.",
      "Her ayırma için tek free yazar.",
    ],
    on: ["k07-bitler"],
    sure: 30,
    zorluk: 4,
    giris: [
      bolum(
        "İste, denetle, kullan, geri ver",
        "malloc bayt sayısı alır ve başlangıç adresini döndürür. Yer yoksa NULL gelir. İşin bitince free çağrılır. Boyutu sizeof *d ile yazmak, tür değişse bile doğru kalır.",
        r`
        #include <stdio.h>
        #include <stdlib.h>

        int main(void) {
            int n = 5;
            int *d = malloc(n * sizeof *d);
            if (d == NULL) {
                printf("bellek yok\n");
                return 1;
            }
            for (int i = 0; i < n; i++) {
                d[i] = i * 10;
            }
            printf("%d %d\n", d[0], d[4]);
            free(d);
            return 0;
        }
        `,
        "0 40",
      ),
      bolum(
        "Yığın ve öbek",
        "Yerel değişkenler yığında durur ve fonksiyon bitince kendiliğinden gider. malloc’un verdiği yer öbektedir: free çağrılana ya da program bitene kadar yaşar. Bu yüzden fonksiyon öbekteki adresi döndürebilir.",
        r`
        #include <stdio.h>
        #include <stdlib.h>
        #include <string.h>

        char *kopya(const char *s) {
            char *y = malloc(strlen(s) + 1);
            if (y != NULL) strcpy(y, s);   // yer tam olarak ayrıldı
            return y;
        }

        int main(void) {
            char *ad = kopya("Ada");
            if (ad == NULL) return 1;
            ad[0] = 'E';
            printf("%s\n", ad);
            free(ad);
            return 0;
        }
        `,
        "Eda",
        tablo(
          ["", "Yığın", "Öbek"],
          ["Nasıl alınır?", "int d[10];", "malloc(...)"],
          ["Ne zaman biter?", "Blok bitince", "free çağrılınca"],
          ["Boyutu", "Küçük, baştan belli", "Büyük, çalışırken seçilir"],
        ),
      ),
    ],
    ayrinti: [
      bolum(
        "malloc sıfırlamaz, calloc sıfırlar",
        "malloc’un verdiği yerde eski veriler durabilir. calloc(adet, boyut) alanı sıfırlayarak verir.",
        r`
        #include <stdlib.h>
        int *sayac = calloc(3, sizeof *sayac);
        if (sayac == NULL) return 1;
        sayac[1]++;
        printf("%d %d %d\n", sayac[0], sayac[1], sayac[2]);
        free(sayac);
        `,
        "0 1 0",
      ),
      bolum(
        "Üç klasik hata",
        "Sızıntı: free unutulur, program zamanla şişer. Serbest bırakılmış yeri kullanmak: free’den sonra okumak ya da yazmak. Çift free: aynı adresi iki kez geri vermek. Son ikisi tanımsızdır. free’den sonra işaretçiye NULL vermek işe yarar; free(NULL) zararsızdır.",
        r`
        #include <stdlib.h>
        int *p = malloc(sizeof *p);
        if (p == NULL) return 1;
        *p = 5;
        printf("%d\n", *p);
        free(p);
        p = NULL;
        free(p);              // NULL için hiçbir şey yapmaz
        printf("tamam\n");
        `,
        "5\ntamam",
      ),
      bolum(
        "Kendi bilgisayarında denetlemek",
        "Linux’ta GCC ve Clang’ın -fsanitize=address seçeneği sızıntıyı, taşmayı ve geç kullanımı satırıyla bildirir. Windows’ta Visual Studio’nun /fsanitize=address seçeneği taşmayı ve geç kullanımı yakalar ama sızıntıyı bildirmez; MinGW ile gelen GCC bu seçeneği desteklemez. Laboratuvardaki denetim dizi sınırı ve boş işaretçi gibi hataları yakalar ama her öbek hatasını yakalamaz.",
      ),
    ],
    terimler: [
      [
        "dinamik bellek",
        "dynamic memory",
        "Program çalışırken istenen bellek.",
      ],
      ["öbek", "heap", "malloc’un yer verdiği bellek bölgesi."],
      [
        "bellek sızıntısı",
        "memory leak",
        "Geri verilmeyen ve ulaşılamayan bellek.",
      ],
      [
        "serbest bırakılmış belleği kullanma",
        "use after free",
        "free edilen yere erişme.",
      ],
    ],
    hatalar: [
      [
        "malloc(n) yazıp n int beklemek",
        "malloc bayt sayar; yer dörtte bir kalır.",
        "malloc(n * sizeof *d) yaz.",
      ],
      [
        "NULL denetimini atlamak",
        "Yer ayrılamazsa program çöker.",
        "Hemen ardından denetle.",
      ],
      [
        "Adresi kaybetmek: p = malloc(..) iki kez",
        "İlk alan artık geri verilemez.",
        "Önce free et ya da ayrı işaretçi kullan.",
      ],
    ],
    gercek: [
      "Resim programı, açılan resmin boyutuna göre piksel belleği ister.",
      "Aylarca çalışan bir sunucudaki küçük sızıntı, sonunda belleği doldurur.",
    ],
    kavram: [
      {
        s: "10 double için doğru çağrı hangisi?",
        d: "malloc(10 * sizeof(double))",
        y: {
          "malloc(10)": "Yalnız 10 bayt ister.",
          "malloc(double[10])": "Böyle bir yazım yoktur.",
        },
        n: "Adet çarpı eleman boyutu.",
        i: "malloc neyi sayar?",
      },
      {
        s: "free(p) sonrasında *p okumak ne olur?",
        d: "Tanımsız davranış",
        y: {
          "0 okunur": "Bellek sıfırlanmaz ve artık senin değildir.",
          "Derleme hatası": "Derleyici çoğu kez fark etmez.",
        },
        n: "Yer başkasına verilmiş olabilir.",
        i: "Kiralık evi geri verdikten sonra…",
      },
      {
        s: "Fonksiyon öbekteki adresi döndürürse free kimin işidir?",
        d: "Adresi alan tarafın",
        y: {
          "Kimsenin, kendiliğinden olur": "C’de çöp toplayıcı yoktur.",
          "Döndüren fonksiyonun, return’den önce":
            "O zaman geçersiz adres döner.",
        },
        n: "Bu sorumluluk belgede yazılmalıdır.",
        i: "kopya örneğinde free nerede?",
      },
    ],
    cikti: [
      (z) => {
        const n = int(z, 3, 6);
        return {
          k: r`
          #include <stdlib.h>
          int *d = malloc(${n} * sizeof *d);
          if (d == NULL) return 1;
          for (int i = 0; i < ${n}; i++) d[i] = i * i;
          printf("%d\n", d[${n - 1}]);
          free(d);
          `,
          c: `${(n - 1) ** 2}`,
          n: "Son indisin karesi yazılır.",
          i: "Son indis kaç?",
        };
      },
      {
        k: r`
        #include <stdlib.h>
        int *a = calloc(2, sizeof *a);
        if (a == NULL) return 1;
        int *b = a;
        b[1] = 4;
        printf("%d %d\n", a[0], a[1]);
        free(a);
        `,
        c: "0 4",
        n: "calloc sıfırlar; b aynı yeri gösterir.",
        i: "Kaç tane alan ayrıldı?",
        t: [["0 0", "a ve b tek alanı paylaşır."]],
      },
      {
        k: r`
        #include <stdlib.h>
        int *p = NULL;
        free(p);
        printf("%d\n", p == NULL);
        `,
        c: "1",
        n: "free(NULL) hiçbir şey yapmaz.",
        i: "p değişti mi?",
      },
    ],
    bosluk: [
      {
        s: "Belleği iste ve geri ver.",
        k: r`
        #include <stdlib.h>
        int *p = ___(sizeof *p);
        if (p == NULL) return 1;
        *p = 11;
        printf("%d\n", *p);
        ___(p);
        `,
        a: [["malloc"], ["free"]],
        c: "11",
        n: "Her malloc’un bir free’si olur.",
        i: "“Memory allocate” ve “serbest”.",
        t: [[0, ["new"], "new C++’tadır."]],
      },
      {
        s: "Dört int’lik yer hesabını tamamla.",
        k: r`
        #include <stdlib.h>
        int *d = malloc(4 * ___);
        if (d == NULL) return 1;
        d[3] = 8;
        printf("%d\n", d[3]);
        free(d);
        `,
        a: [["sizeof *d", "sizeof(int)", "sizeof(*d)", "sizeof d[0]"]],
        c: "8",
        n: "Adet, elemanın boyutuyla çarpılır.",
        i: "Bir elemanın kaç bayt olduğunu sor.",
      },
      {
        s: "Yer ayrılamadıysa çık.",
        k: r`
        #include <stdlib.h>
        double *d = malloc(3 * sizeof *d);
        if (d == ___) {
            return 1;
        }
        d[0] = 2.5;
        printf("%.1f\n", d[0]);
        free(d);
        `,
        a: [["NULL", "0"]],
        c: "2.5",
        n: "Başarısızlıkta NULL döner.",
        i: "Boş adres.",
      },
    ],
    kaynaklar: [
      basvuru("memory/malloc", "malloc"),
      basvuru("memory/free", "free"),
      cert("MEM30-C", "Serbest bırakılmış belleği kullanmama"),
    ],
  }),

  ders("k08-buyuyen-dizi", {
    neden:
      "Kaç eleman geleceğini hiç bilmiyorsan dizi doldukça büyütülür. Python listesi ve C++ vector içeride bunu yapar.",
    nerede: "Dosyadan okunan satırlar, arama sonuçları, olay kayıtları.",
    hedefler: [
      "realloc’u güvenli kullanır.",
      "Adet ile kapasiteyi ayırır.",
      "İki katına büyütmenin nedenini açıklar.",
    ],
    on: ["k08-malloc-ve-free"],
    sure: 30,
    zorluk: 5,
    giris: [
      bolum(
        "realloc",
        "realloc alanı yeni boyuta getirir; gerekirse başka yere taşır ve eski içeriği kopyalar. Başarısız olursa NULL döner ama eski alan durur. Bu yüzden sonucu önce geçici işaretçiye al.",
        r`
        #include <stdio.h>
        #include <stdlib.h>

        int main(void) {
            int *d = malloc(2 * sizeof *d);
            if (d == NULL) return 1;
            d[0] = 7;
            d[1] = 8;
            int *yeni = realloc(d, 4 * sizeof *d);
            if (yeni == NULL) {
                free(d);
                return 1;
            }
            d = yeni;
            d[2] = 9;
            printf("%d %d %d\n", d[0], d[1], d[2]);
            free(d);
            return 0;
        }
        `,
        "7 8 9",
      ),
      bolum(
        "Adet ve kapasite",
        "Adet kullanılan, kapasite ayrılan yerdir. Kapasite dolunca iki katına çıkarılır. Her eklemede bir büyütmek yerine böyle yapmak, kopyalama sayısını çok azaltır.",
        r`
        #include <stdbool.h>
        #include <stdio.h>
        #include <stdlib.h>

        typedef struct {
            int *veri;
            int adet, kapasite;
        } Liste;

        bool ekle(Liste *l, int x) {
            if (l->adet == l->kapasite) {
                int k = l->kapasite ? l->kapasite * 2 : 2;
                int *yeni = realloc(l->veri, k * sizeof *yeni);
                if (yeni == NULL) return false;
                l->veri = yeni;
                l->kapasite = k;
            }
            l->veri[l->adet++] = x;
            return true;
        }

        int main(void) {
            Liste l = {0};
            for (int i = 1; i <= 5; i++) {
                if (!ekle(&l, i * 10)) return 1;
                printf("%d/%d ", l.adet, l.kapasite);
            }
            printf("\nson: %d\n", l.veri[l.adet - 1]);
            free(l.veri);
            return 0;
        }
        `,
        "1/2 2/2 3/4 4/4 5/8\nson: 50",
      ),
    ],
    ayrinti: [
      bolum(
        "Neden iki katı?",
        "1000 eleman eklerken her seferinde bir büyütürsen yaklaşık 500 bin kopyalama yapılır. İki katına çıkarırsan toplam kopyalama 1000 dolayında kalır. Karşılığında bir miktar yer boş durur.",
        r`
        long tek = 0, kat = 0;
        int kap = 1;
        for (int n = 1; n < 1000; n++) {
            tek += n;                       // her eklemede n eleman taşınır
            if (n == kap) {
                kat += n;
                kap *= 2;
            }
        }
        printf("%ld %ld\n", tek, kat);
        `,
        "499500 1023",
      ),
      bolum(
        "Eski adresler geçersiz olur",
        "realloc alanı taşıyabilir. Büyütmeden önce alınan &d[0] gibi adresleri saklama; indis sakla.",
      ),
    ],
    terimler: [
      ["yeniden ayırma", "reallocation", "Alanın boyutunu değiştirme."],
      ["kapasite", "capacity", "Ayrılmış ama tamamı kullanılmayan yer."],
      [
        "büyüme çarpanı",
        "growth factor",
        "Dolunca kapasitenin kaç katına çıktığı.",
      ],
    ],
    hatalar: [
      [
        "d = realloc(d, ...) yazmak",
        "Başarısızlıkta d NULL olur, eski alan sızar.",
        "Geçici işaretçi kullan.",
      ],
      [
        "Kapasiteyi güncellemeyi unutmak",
        "Sonraki ekleme sınırı aşar.",
        "Büyütme bittiğinde kapasiteyi yaz.",
      ],
      [
        "Büyütmeden önceki adresi kullanmak",
        "Alan taşınmış olabilir.",
        "İndisle eriş.",
      ],
    ],
    gercek: [
      "Günlük toplayıcı gelen satırları büyüyen dizide biriktirir, sonra topluca yazar.",
      "Metin düzenleyici uzayan satırın arabelleğini katlayarak büyütür.",
    ],
    kavram: [
      {
        s: "realloc NULL döndürürse eski alan ne olur?",
        d: "Olduğu gibi kalır",
        y: {
          "free edilir": "Yalnız başarılı taşımada eski yer bırakılır.",
          Sıfırlanır: "İçerik değişmez.",
        },
        n: "Bu yüzden eski adres saklanmalıdır.",
        i: "Geçici işaretçinin nedeni.",
      },
      {
        s: "adet 6, kapasite 8 ise kaç eleman daha büyütmeden eklenir?",
        d: "2",
        y: { "8": "Altısı dolu.", "6": "Kullanılan sayı bu." },
        n: "Kapasite eksi adet.",
        i: "Boş yer sayısı.",
      },
      {
        s: "realloc(NULL, 40) ne yapar?",
        d: "malloc(40) gibi davranır",
        y: {
          "Hata verir": "Standart buna izin verir.",
          "Hiçbir şey yapmaz": "40 bayt ayırır.",
        },
        n: "Boş listeye ilk ekleme böyle çalışır.",
        i: "Liste l = {0}; ile başlamıştık.",
      },
    ],
    cikti: [
      (z) => {
        const n = int(z, 3, 9);
        let k = 0;
        for (let i = 0; i < n; i++) if (i === k) k = k ? k * 2 : 2;
        return {
          k: r`
          int adet = 0, kapasite = 0;
          for (int i = 0; i < ${n}; i++) {
              if (adet == kapasite) {
                  kapasite = kapasite ? kapasite * 2 : 2;
              }
              adet++;
          }
          printf("%d %d\n", adet, kapasite);
          `,
          c: `${n} ${k}`,
          n: "Kapasite 2, 4, 8, 16 diye büyür.",
          i: "Dolduğunda katla.",
        };
      },
      {
        k: r`
        #include <stdlib.h>
        int *d = malloc(sizeof *d);
        if (d == NULL) return 1;
        d[0] = 3;
        int *y = realloc(d, 2 * sizeof *d);
        if (y == NULL) {
            free(d);
            return 1;
        }
        y[1] = y[0] + 1;
        printf("%d %d\n", y[0], y[1]);
        free(y);
        `,
        c: "3 4",
        n: "realloc eski içeriği korur.",
        i: "y[0] nereden geldi?",
      },
      {
        k: r`
        int kap = 1, buyutme = 0;
        while (kap < 100) {
            kap *= 2;
            buyutme++;
        }
        printf("%d %d\n", kap, buyutme);
        `,
        c: "128 7",
        n: "100 elemana yedi büyütme yeter.",
        i: "2’nin kuvvetleri.",
      },
    ],
    bosluk: [
      {
        s: "Alanı güvenle büyüt.",
        k: r`
        #include <stdlib.h>
        int *d = calloc(1, sizeof *d);
        int *yeni = ___(d, 3 * sizeof *d);
        if (yeni == NULL) {
            free(d);
            return 1;
        }
        d = ___;
        d[2] = 5;
        printf("%d %d\n", d[0], d[2]);
        free(d);
        `,
        a: [["realloc"], ["yeni"]],
        c: "0 5",
        n: "Sonuç önce geçici işaretçide denetlenir.",
        i: "“Re-allocate”, sonra denetlenen adres.",
      },
      {
        s: "Dolu olup olmadığını denetle.",
        k: r`
        int adet = 4, kapasite = 4;
        if (adet ___ kapasite) {
            kapasite *= 2;
        }
        printf("%d\n", kapasite);
        `,
        a: [["==", ">="]],
        c: "8",
        n: "Adet kapasiteye ulaştıysa yer kalmamıştır.",
        i: "Eşitlik.",
      },
      {
        s: "Elemanı sona ekle ve adedi artır.",
        k: r`
        int v[4] = {1, 2};
        int adet = 2;
        v[___] = 3;
        printf("%d %d\n", v[2], adet);
        `,
        a: [["adet++"]],
        c: "3 3",
        n: "adet++ eski değeri indis olur, sonra artar.",
        i: "Artırmayı aynı satırda yap.",
        t: [
          [0, ["++adet"], "Önce artar; 3 numaralı yere yazılır."],
          [0, ["adet"], "Adet artmadan kalır."],
        ],
      },
    ],
    kaynaklar: [
      basvuru("memory/realloc", "realloc"),
      cert("MEM31-C", "Belleği geri verme"),
    ],
  }),

  ders("k08-bagli-liste", {
    neden:
      "Dizinin ortasına ekleme yapmak bütün sonrakileri kaydırır. Bağlı listede yalnız iki adres değişir. Ayrıca ağaç ve kuyruk gibi yapıların temelidir.",
    nerede: "Kuyruklar, geri al geçmişi, işletim sistemi görev listesi.",
    hedefler: [
      "Düğüm yapısı kurar.",
      "Listeyi gezer ve başa ekler.",
      "Bütün düğümleri geri verir.",
    ],
    on: ["k08-buyuyen-dizi"],
    sure: 35,
    zorluk: 5,
    giris: [
      bolum(
        "Düğüm",
        "Her düğüm bir değer ve sonraki düğümün adresini tutar. Sonuncunun adresi NULL’dır. Listenin başını tutan işaretçi yeterlidir.",
        r`
        #include <stdio.h>

        typedef struct Dugum {
            int deger;
            struct Dugum *sonraki;
        } Dugum;

        int main(void) {
            Dugum c = {30, NULL};
            Dugum b = {20, &c};
            Dugum a = {10, &b};
            for (Dugum *p = &a; p != NULL; p = p->sonraki) {
                printf("%d ", p->deger);
            }
            printf("\n");
            return 0;
        }
        `,
        "10 20 30",
      ),
      bolum(
        "Başa ekle, hepsini geri ver",
        "Yeni düğüm eski başı gösterir ve baş olur. Silerken sonraki adresi önce sakla: free’den sonra düğümün içi okunamaz.",
        r`
        #include <stdio.h>
        #include <stdlib.h>

        typedef struct Dugum {
            int deger;
            struct Dugum *sonraki;
        } Dugum;

        Dugum *basa_ekle(Dugum *bas, int x) {
            Dugum *y = malloc(sizeof *y);
            if (y == NULL) return bas;
            y->deger = x;
            y->sonraki = bas;
            return y;
        }

        void bosalt(Dugum *bas) {
            while (bas != NULL) {
                Dugum *sonraki = bas->sonraki;
                free(bas);
                bas = sonraki;
            }
        }

        int main(void) {
            Dugum *l = NULL;
            for (int i = 1; i <= 3; i++) l = basa_ekle(l, i);
            for (Dugum *p = l; p; p = p->sonraki) printf("%d ", p->deger);
            printf("\n");
            bosalt(l);
            return 0;
        }
        `,
        "3 2 1",
      ),
    ],
    ayrinti: [
      bolum(
        "Dizi mi, liste mi?",
        "Dizi bellekte bitişiktir; işlemci onu çok hızlı gezer ve i. elemana doğrudan ulaşır. Listede i. elemana ulaşmak için baştan yürünür. Günlük işlerin çoğunda büyüyen dizi yeterlidir.",
        undefined,
        undefined,
        tablo(
          ["İş", "Dizi", "Bağlı liste"],
          ["i. elemana ulaşma", "Tek adım", "i adım"],
          ["Başa ekleme", "Hepsi kayar", "Tek adım"],
          ["Ek bellek", "Az", "Her düğümde bir adres"],
          ["Baştan sona gezme", "Çok hızlı", "Daha yavaş"],
        ),
      ),
      bolum(
        "Düğüm silmek",
        "Silinecek düğümün öncesindeki bağ, sonrasına çevrilir. Bağın adresini tutmak (Dugum **) baş düğüm için ayrı durum yazmayı gereksiz kılar.",
        r`
        #include <stdio.h>

        typedef struct Dugum {
            int deger;
            struct Dugum *sonraki;
        } Dugum;

        void sil(Dugum **bag, int x) {
            while (*bag != NULL) {
                if ((*bag)->deger == x) {
                    *bag = (*bag)->sonraki;   // malloc ile alındıysa önce sakla, sonra free et
                    return;
                }
                bag = &(*bag)->sonraki;
            }
        }

        int main(void) {
            Dugum c = {3, NULL}, b = {2, &c}, a = {1, &b};
            Dugum *l = &a;
            sil(&l, 1);
            sil(&l, 3);
            for (Dugum *p = l; p; p = p->sonraki) printf("%d\n", p->deger);
            return 0;
        }
        `,
        "2",
      ),
    ],
    terimler: [
      ["düğüm", "node", "Değeri ve sonraki adresi tutan parça."],
      ["bağlı liste", "linked list", "Adreslerle birbirine bağlanan düğümler."],
      ["baş", "head", "Listenin ilk düğümünü gösteren işaretçi."],
    ],
    hatalar: [
      [
        "free(p); p = p->sonraki; yazmak",
        "Geri verilmiş yer okunur.",
        "Sonraki adresi önce sakla.",
      ],
      [
        "Başı kaybetmek",
        "Liste başı ilerletilirse öncekilere ulaşılamaz.",
        "Gezmek için ayrı işaretçi kullan.",
      ],
      [
        "Son düğüme NULL yazmamak",
        "Döngü rastgele adrese gider.",
        "Yeni düğümün bağını hemen ata.",
      ],
    ],
    gercek: [
      "Yazıcı kuyruğu, gelen işleri sona ekler ve baştan alır.",
      "Tarayıcının geri düğmesi son sayfayı başa ekleyen bir liste gibi çalışır.",
    ],
    kavram: [
      {
        s: "Listenin bittiği nasıl anlaşılır?",
        d: "sonraki NULL’dır",
        y: {
          "deger 0’dır": "0 geçerli bir değer olabilir.",
          "Adet değişkeninden": "Tutulabilir ama yapı bunu gerektirmez.",
        },
        n: "Son düğümün gösterecek düğümü yoktur.",
        i: "Boş işaretçi.",
      },
      {
        s: "100 elemanlı listede 50. değere ulaşmak neden yavaştır?",
        d: "Baştan düğüm düğüm yürünür",
        y: {
          "Liste sıralı olmadığı için": "Sıralı olsa da adres hesaplanamaz.",
          "Bellek yetmediği için": "Bellekle ilgisi yok.",
        },
        n: "Düğümler bitişik değildir.",
        i: "d[50] neden hızlıydı?",
      },
      {
        s: "Başa eklemede kaç düğüm yer değiştirir?",
        d: "Hiçbiri",
        y: {
          Hepsi: "Bu, dizide olur.",
          "Yalnız sonuncu": "Son düğüme dokunulmaz.",
        },
        n: "Yeni düğüm eski başı gösterir.",
        i: "Yalnız adresler değişir.",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [int(z, 1, 9), int(z, 1, 9)];
        return {
          k: r`
          #include <stdio.h>

          struct D {
              int n;
              struct D *s;
          };

          int main(void) {
              struct D y = {${b}, NULL};
              struct D x = {${a}, &y};
              printf("%d\n", x.n * 10 + x.s->n);
              return 0;
          }
          `,
          c: `${a * 10 + b}`,
          n: "x.s, y’nin adresidir; x.s->n y’nin değeridir.",
          i: "Oku izle.",
        };
      },
      {
        k: r`
        #include <stdio.h>

        struct D {
            int n;
            struct D *s;
        };

        int main(void) {
            struct D c = {3, NULL}, b = {2, &c}, a = {1, &b};
            a.s = &c;
            for (struct D *p = &a; p; p = p->s) printf("%d ", p->n);
            printf("\n");
            return 0;
        }
        `,
        c: "1 3",
        n: "a artık c’yi gösterdiği için b atlanır.",
        i: "Hangi bağ değişti?",
        t: [["1 2 3", "b listeden çıkarıldı."]],
      },
      {
        k: r`
        #include <stdio.h>

        struct D {
            int n;
            struct D *s;
        };

        int main(void) {
            struct D a = {5, NULL}, b = {4, &a}, c = {9, &b};
            int adet = 0, en = 0;
            for (struct D *p = &c; p; p = p->s) {
                adet++;
                if (p->n > en) en = p->n;
            }
            printf("%d %d\n", adet, en);
            return 0;
        }
        `,
        c: "3 9",
        n: "Üç düğüm gezilir, en büyük değer tutulur.",
        i: "Baştaki düğüm c.",
      },
    ],
    bosluk: [
      {
        s: "Listeyi gez.",
        k: r`
        #include <stdio.h>

        struct D {
            int n;
            struct D *s;
        };

        int main(void) {
            struct D b = {8, NULL}, a = {7, &b};
            for (struct D *p = &a; p != NULL; p = ___) {
                printf("%d\n", p->n);
            }
            return 0;
        }
        `,
        a: [["p->s", "(*p).s"]],
        c: "7\n8",
        n: "Her turda sonraki düğüme geçilir.",
        i: "Düğümün ikinci üyesi.",
        t: [[0, ["p + 1"], "Düğümler bitişik değildir."]],
      },
      {
        s: "Yeni düğümü başa bağla.",
        k: r`
        #include <stdio.h>

        struct D {
            int n;
            struct D *s;
        };

        int main(void) {
            struct D eski = {2, NULL};
            struct D *bas = &eski;
            struct D yeni = {1, ___};
            bas = ___;
            printf("%d %d\n", bas->n, bas->s->n);
            return 0;
        }
        `,
        a: [["bas", "&eski"], ["&yeni"]],
        c: "1 2",
        n: "Yeni düğüm eski başı gösterir, sonra kendisi baş olur.",
        i: "Önce bağla, sonra başı değiştir.",
      },
      {
        s: "Geri vermeden önce sonraki adresi sakla.",
        k: r`
        #include <stdio.h>
        #include <stdlib.h>

        struct D {
            struct D *s;
        };

        int main(void) {
            struct D *l = calloc(1, sizeof *l);
            int n = 0;
            while (l != NULL) {
                struct D *sonra = ___;
                free(l);
                l = sonra;
                n++;
            }
            printf("%d\n", n);
            return 0;
        }
        `,
        a: [["l->s", "(*l).s"]],
        c: "1",
        n: "free’den sonra l->s okunamaz.",
        i: "Düğümün bağı.",
      },
    ],
    kaynaklar: [
      basvuru("language/struct", "Kendini gösteren yapı"),
      cert("MEM30-C", "Serbest bırakılmış belleği kullanmama"),
    ],
  }),
);
