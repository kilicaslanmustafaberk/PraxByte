/** K06 İşaretçiler: adres, parametre olarak adres, dizi ile ilişkisi, const. */
import { basvuru, bolum, cert, ders, dersler, int, r, tablo } from "./ortak.ts";

export const LESSONS = dersler(
  ders("k06-adres-ve-isaretci", {
    neden:
      "Bellekteki her değerin bir adresi vardır. İşaretçi o adresi tutar; C’nin gücü de hatalarının çoğu da buradan gelir.",
    nerede: "scanf, diziler, dinamik bellek, bağlı liste, donanım yazmaçları.",
    hedefler: [
      "& ve * işleçlerini ayırır.",
      "İşaretçi üzerinden değer değiştirir.",
      "NULL denetimi yapar.",
    ],
    on: ["k05-satir-okuma"],
    sure: 30,
    zorluk: 4,
    giris: [
      bolum(
        "Adres ve adresteki değer",
        "&x, x’in nerede durduğunu verir. int *p bir int’in adresini tutan değişkendir. *p, o adrese gidip oradaki değeri okur ya da yazar. Ev adresi benzetmesi işe yarar: p kâğıttaki adres, *p evin kendisidir.",
        r`
        int x = 10;
        int *p = &x;
        printf("%d %d\n", x, *p);
        *p = 25;
        printf("%d\n", x);
        printf("%d\n", p == &x);
        `,
        "10 10\n25\n1",
      ),
      bolum(
        "Hiçbir yeri göstermemek: NULL",
        "Gösterecek yeri olmayan işaretçiye NULL verilir. NULL üzerinden değer okumak tanımsızdır: laboratuvar programı durdurup satırı gösterir, başka bir ortamda program çökebilir ya da yanlış değerle sürebilir. Kullanmadan önce denetle.",
        r`
        #include <stdio.h>

        int main(void) {
            int *p = NULL;
            if (p == NULL) {
                printf("gösterecek yer yok\n");
            }
            printf("%d\n", *p);
            return 0;
        }
        `,
        "gösterecek yer yok",
        { tuzak: ["bosIsaretci", 8] },
      ),
    ],
    ayrinti: [
      bolum(
        "İki işaretçi, tek değer",
        "Atama p’nin tuttuğu adresi kopyalar; değeri değil. İki işaretçi aynı yeri gösterirse birinden yapılan değişikliği öteki de görür.",
        r`
        int a = 1, b = 2;
        int *p = &a, *q = &b;
        q = p;        // q artık a’yı gösterir
        *q = 9;
        printf("%d %d\n", a, b);
        q = &b;
        *q = *p;      // değer kopyalanır
        printf("%d %d\n", a, b);
        `,
        "9 2\n9 9",
      ),
      bolum(
        "Yıldızın iki anlamı",
        "Bildirimde int *p, “p bir int işaretçisidir” der. Satırda *p = 5, “p’nin gösterdiği yere 5 yaz” der. int *p, q; yazarsan q sıradan int olur; yıldız yalnız yanındaki adı etkiler.",
        r`
        int x = 3;
        int *p = &x, q = 7;
        *p += q;
        printf("%d %d\n", x, q);
        `,
        "10 7",
      ),
      bolum(
        "İşaretçinin türü neden var?",
        "Adres yalnız başlangıcı söyler. Oradan kaç bayt okunacağını ve nasıl yorumlanacağını türü belirler. Bu yüzden int * ile double * birbirinin yerine kullanılmaz.",
      ),
    ],
    terimler: [
      ["işaretçi", "pointer", "Bir değerin bellek adresini tutan değişken."],
      ["adres", "address", "Değerin bellekteki yeri."],
      ["içeriğe erişme", "dereference", "Adresteki değere * ile ulaşma."],
      [
        "boş işaretçi",
        "null pointer",
        "Hiçbir yeri göstermeyen işaretçi; NULL.",
      ],
    ],
    hatalar: [
      [
        "İlk değer vermeden *p = 5 yazmak",
        "p rastgele bir adres tutar.",
        "Önce &x ya da NULL ver.",
      ],
      [
        "p = 5 ile *p = 5 karıştırmak",
        "İlki adresi, ikincisi değeri değiştirir.",
        "Değer için yıldız koy.",
      ],
      [
        "NULL denetimini atlamak",
        "Bulunamayan sonuçlar NULL döner.",
        "Kullanmadan önce p != NULL sor.",
      ],
    ],
    gercek: [
      "Arduino’da bir pinin çıkışı, belli bir adrese yazılarak değiştirilir.",
      "İşletim sistemi büyük veriyi kopyalamak yerine adresini gönderir.",
    ],
    kavram: [
      {
        s: "int x = 4; int *p = &x; için *p nedir?",
        d: "x’in değeri, 4",
        y: {
          "x’in adresi": "Adres p’nin kendisidir.",
          "p’nin adresi": "O &p ile alınır.",
        },
        n: "Yıldız adresteki değere gider.",
        i: "Kâğıttaki adres mi, ev mi?",
      },
      {
        s: "p = q; satırı ne yapar? (ikisi de int *)",
        d: "p, q’nun gösterdiği yeri gösterir",
        y: {
          "q’nun gösterdiği değeri kopyalar": "Bunun için *p = *q yazılır.",
          "İki değeri yer değiştirir": "Yalnız p değişir.",
        },
        n: "Adres kopyalanır.",
        i: "Yıldız yok.",
      },
      {
        s: "int *a, b; bildiriminde b’nin türü nedir?",
        d: "int",
        y: {
          "int *": "Yıldız yalnız a’ya aittir.",
          "Hata verir": "Yazım geçerlidir.",
        },
        n: "Her işaretçinin yanına ayrı yıldız yazılır.",
        i: "Yıldız kimin yanında?",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [int(z, 1, 9), int(z, 10, 20)];
        return {
          k: r`
          int a = ${a};
          int *p = &a;
          a = ${b};
          printf("%d\n", *p);
          `,
          c: `${b}`,
          n: "p değeri değil yeri tutar; a değişince *p de yeni değeri okur.",
          i: "p a’nın kopyası mı?",
          t: [[`${a}`, "İşaretçi eski değeri saklamaz."]],
        };
      },
      {
        k: r`
        int a = 1, b = 2;
        int *p = &a;
        *p = 5;
        p = &b;
        *p = 7;
        printf("%d %d\n", a, b);
        `,
        c: "5 7",
        n: "İlk yazma a’ya, p değiştikten sonraki yazma b’ye gider.",
        i: "p her adımda nereyi gösteriyor?",
        t: [["7 2", "p, ikinci yazmadan önce b’ye çevrildi."]],
      },
      (z) => {
        const a = int(z, 2, 6);
        return {
          k: r`
          int x = ${a};
          int *p = &x, *q = &x;
          *p = *p + 1;
          *q = *q * 2;
          printf("%d\n", x);
          `,
          c: `${(a + 1) * 2}`,
          n: "İki işaretçi de x’i değiştirir.",
          i: "Sırayla uygula.",
        };
      },
    ],
    bosluk: [
      {
        s: "x’i işaretçiyle değiştir.",
        k: r`
        int x = 1;
        int *p = ___x;
        ___p = 8;
        printf("%d\n", x);
        `,
        a: [["&"], ["*"]],
        c: "8",
        n: "& adresi alır, * o adrese yazar.",
        i: "Önce adres, sonra içerik.",
        t: [[0, ["*"], "x bir işaretçi değil; *x yazılamaz."]],
      },
      {
        s: "Boş işaretçiyi denetle.",
        k: r`
        int *p = NULL;
        if (p ___ NULL) {
            printf("dolu\n");
        } else {
            printf("boş\n");
        }
        `,
        a: [["!="]],
        c: "boş",
        n: "p NULL olduğu için else çalışır.",
        i: "“Eşit değilse”.",
        t: [[0, ["=="], "dolu yazılır; koşul ters olur."]],
      },
      {
        s: "Ondalıklı sayıyı gösteren işaretçiyi bildir.",
        k: r`
        double oran = 1.5;
        ___p = &oran;
        printf("%.1f\n", *p);
        `,
        a: [["double *", "double* ", "const double *"]],
        c: "1.5",
        n: "İşaretçinin türü gösterdiği değerin türüyle aynıdır.",
        i: "Tür adı ve yıldız.",
        t: [[0, ["int *"], "Türler uymaz; derleyici reddeder."]],
      },
    ],
    kaynaklar: [
      basvuru("language/pointer", "İşaretçiler"),
      cert("EXP34-C", "Boş işaretçiyi kullanmama"),
    ],
  }),

  ders("k06-isaretci-parametre", {
    neden:
      "Fonksiyona değerin kopyası gider. Çağıranın değişkenini değiştirmek ya da birden çok sonuç döndürmek için adresi verirsin.",
    nerede: "scanf, yer değiştirme, başarı kodu ile birlikte sonuç döndürme.",
    hedefler: [
      "Adres alan fonksiyon yazar.",
      "İki sonucu birden döndürür.",
      "Başarı kodu düzenini kullanır.",
    ],
    on: ["k06-adres-ve-isaretci"],
    sure: 25,
    zorluk: 4,
    giris: [
      bolum(
        "Yer değiştirme",
        "degistir iki adres alır ve o adreslerdeki değerleri değiştirir. Çağrıda & yazılır. scanf’in neden & istediği de budur.",
        r`
        #include <stdio.h>

        void degistir(int *a, int *b) {
            int gecici = *a;
            *a = *b;
            *b = gecici;
        }

        int main(void) {
            int x = 3, y = 8;
            degistir(&x, &y);
            printf("%d %d\n", x, y);
            return 0;
        }
        `,
        "8 3",
      ),
      bolum(
        "İki sonuç",
        "return tek değer döndürür. İkinci sonucun yazılacağı yeri çağıran verir.",
        r`
        #include <stdio.h>

        void uclar(const int d[], int n, int *az, int *cok) {
            *az = *cok = d[0];
            for (int i = 1; i < n; i++) {
                if (d[i] < *az) *az = d[i];
                if (d[i] > *cok) *cok = d[i];
            }
        }

        int main(void) {
            int olcum[] = {7, 2, 9, 4};
            int az, cok;
            uclar(olcum, 4, &az, &cok);
            printf("%d - %d\n", az, cok);
            return 0;
        }
        `,
        "2 - 9",
      ),
    ],
    ayrinti: [
      bolum(
        "Başarı kodu ve sonuç",
        "Yaygın düzen: fonksiyon başarıyı return ile, sonucu adres üzerinden verir. Çağıran önce başarıyı denetler, sonra sonucu kullanır.",
        r`
        #include <stdbool.h>
        #include <stdio.h>

        bool bol(int a, int b, int *sonuc) {
            if (b == 0) return false;
            *sonuc = a / b;
            return true;
        }

        int main(void) {
            int s;
            if (bol(20, 4, &s)) printf("%d\n", s);
            if (!bol(1, 0, &s)) printf("bölünemez\n");
            return 0;
        }
        `,
        "5\nbölünemez",
      ),
      bolum(
        "Yıldızsız deneme",
        "a = b; yazmak yalnız yerel işaretçiyi değiştirir. Çağıranın değerleri aynı kalır.",
        r`
        #include <stdio.h>

        void olmaz(int *a, int *b) {
            int *g = a;
            a = b;
            b = g;
            (void)a;
            (void)b;
        }

        int main(void) {
            int x = 3, y = 8;
            olmaz(&x, &y);
            printf("%d %d\n", x, y);
            return 0;
        }
        `,
        "3 8",
      ),
    ],
    terimler: [
      [
        "adresle geçirme",
        "pass by address",
        "Parametreye değişkenin yerini vermek.",
      ],
      [
        "çıkış parametresi",
        "output parameter",
        "Fonksiyonun sonucunu yazdığı adres.",
      ],
      ["başarı kodu", "status code", "İşlemin sonucunu bildiren dönüş değeri."],
    ],
    hatalar: [
      [
        "Çağrıda & yazmamak",
        "Değer adres sanılır; derleyici tür uyuşmazlığı bildirir.",
        "degistir(&x, &y) yaz.",
      ],
      [
        "İşaretçiyi değiştirip değeri değiştirdiğini sanmak",
        "Yerel kopya değişir.",
        "*a = ... yaz.",
      ],
      [
        "Başarısız çağrının sonucunu kullanmak",
        "Çıkış parametresine hiç yazılmamış olabilir.",
        "Önce dönüş değerini denetle.",
      ],
    ],
    gercek: [
      "Dosya okuma fonksiyonu okunan bayt sayısını çıkış parametresine yazar, hatayı return ile bildirir.",
      "Windows API fonksiyonlarının çoğu bu düzeni kullanır.",
    ],
    kavram: [
      {
        s: "Fonksiyonun çağırandaki int’i değiştirmesi için parametre türü ne olmalı?",
        d: "int *",
        y: {
          int: "Kopya gelir; çağıran değişmez.",
          "const int *": "const yazmayı yasaklar.",
        },
        n: "Adres gerekir.",
        i: "degistir örneğine bak.",
      },
      {
        s: "bol(a, b, &s) false döndürdüyse s hakkında ne söylenir?",
        d: "Güvenilmez, kullanılmamalı",
        y: {
          "0’dır": "Fonksiyon s’ye hiç yazmadı.",
          "Son bölümdür": "Bölme yapılmadı.",
        },
        n: "Yalnız başarıda sonuç yazılır.",
        i: "return false’tan önce ne yapıldı?",
      },
      {
        s: 'scanf("%d", &n) neden adres ister?',
        d: "n’ye değer yazacağı için",
        y: {
          "n’yi okuyacağı için": "Yalnız okusaydı kopya yeterdi.",
          "n küçük olduğu için": "Boyutla ilgisi yok.",
        },
        n: "scanf’in ikinci parametresi çıkış parametresidir.",
        i: "Hangi yönde veri gidiyor?",
      },
    ],
    cikti: [
      (z) => {
        const a = int(z, 1, 9);
        return {
          k: r`
          #include <stdio.h>

          void f(int a, int *b) {
              a++;
              (*b)++;
          }

          int main(void) {
              int x = ${a}, y = ${a};
              f(x, &y);
              printf("%d %d\n", x, y);
              return 0;
          }
          `,
          c: `${a} ${a + 1}`,
          n: "x’in kopyası, y’nin kendisi artar.",
          i: "Hangisinin adresi verildi?",
          t: [[`${a + 1} ${a + 1}`, "x kopyayla gitti."]],
        };
      },
      {
        k: r`
        #include <stdio.h>

        void sifirla(int *p) {
            *p = 0;
            p = NULL;
        }

        int main(void) {
            int n = 6;
            int *q = &n;
            sifirla(q);
            printf("%d %d\n", n, q == NULL);
            return 0;
        }
        `,
        c: "0 0",
        n: "Değer sıfırlanır; q ise değişmez, çünkü işaretçinin kendisi kopyalanır.",
        i: "p ile q aynı değişken mi?",
        t: [["0 1", "p’ye NULL vermek q’yu etkilemez."]],
      },
      {
        k: r`
        #include <stdio.h>

        void parcala(int dk, int *s, int *d) {
            *s = dk / 60;
            *d = dk % 60;
        }

        int main(void) {
            int saat, dakika;
            parcala(200, &saat, &dakika);
            printf("%d:%d\n", saat, dakika);
            return 0;
        }
        `,
        c: "3:20",
        n: "200 = 3 × 60 + 20.",
        i: "Bölüm ve kalan.",
      },
    ],
    bosluk: [
      {
        s: "Fonksiyon çağıranın sayacını artırsın.",
        k: r`
        #include <stdio.h>

        void artir(int ___n) {
            *n += 1;
        }

        int main(void) {
            int s = 4;
            artir(___s);
            printf("%d\n", s);
            return 0;
        }
        `,
        a: [["*"], ["&"]],
        c: "5",
        n: "Parametre işaretçi, argüman adrestir.",
        i: "Bildirimde yıldız, çağrıda ve işareti.",
      },
      {
        s: "Sonucu çıkış parametresine yaz.",
        k: r`
        #include <stdio.h>

        void kare(int n, int *sonuc) {
            ___ = n * n;
        }

        int main(void) {
            int k = 0;
            kare(9, &k);
            printf("%d\n", k);
            return 0;
        }
        `,
        a: [["*sonuc"]],
        c: "81",
        n: "Adresin içine yazılır.",
        i: "Yıldızı unutma.",
        t: [
          [
            0,
            ["sonuc"],
            "Adresin kendisi değiştirilmeye çalışılır; tür uymaz.",
          ],
        ],
      },
      {
        s: "Başarıyı denetle.",
        k: r`
        #include <stdio.h>

        int oku(int *n) {
            *n = 12;
            return 1;
        }

        int main(void) {
            int n;
            if (___) {
                printf("%d\n", n);
            }
            return 0;
        }
        `,
        a: [["oku(&n)", "oku(&n) == 1", "oku(&n) != 0"]],
        c: "12",
        n: "Koşulda çağrılır; başarı 1 döner.",
        i: "Fonksiyonu adresle çağır.",
        t: [[0, ["oku(n)"], "Adres yerine değer verildi."]],
      },
    ],
    kaynaklar: [
      basvuru("language/pointer", "İşaretçiler"),
      basvuru("language/operator_member_access", "Üye ve içerik erişimi"),
    ],
  }),

  ders("k06-isaretci-ve-dizi", {
    neden:
      "Dizinin adı çoğu yerde ilk elemanın adresine dönüşür. Bunu bilince C’deki dizi ve metin fonksiyonlarının hepsi anlaşılır.",
    nerede: "Metin işleme, veri bloklarını gezme, dinamik diziler.",
    hedefler: [
      "p + i ile d[i] arasındaki bağı kurar.",
      "İşaretçiyle dizi gezer.",
      "sizeof tuzağını bilir.",
    ],
    on: ["k06-isaretci-parametre"],
    sure: 25,
    zorluk: 4,
    giris: [
      bolum(
        "d[i] aslında *(d + i)",
        "İşaretçiye 1 eklemek bir bayt değil, bir eleman ileri gider. int 4 baytsa adres 4 artar. Köşeli ayraç bu yazımın kısasıdır.",
        r`
        int d[] = {10, 20, 30};
        int *p = d;             // &d[0] ile aynı
        printf("%d %d %d\n", *p, *(p + 1), p[2]);
        p++;
        printf("%d %d\n", *p, p[1]);
        `,
        "10 20 30\n20 30",
      ),
      bolum(
        "Bitiş adresiyle gezmek",
        "Başlangıç ve bitiş adresi verilen bir dizi, sayaç kullanmadan gezilir. Bitiş, son elemanın bir sonrasıdır: karşılaştırılabilir ama içeriği okunmaz.",
        r`
        #include <stdio.h>

        int topla(const int *bas, const int *son) {
            int t = 0;
            while (bas != son) {
                t += *bas;
                bas++;
            }
            return t;
        }

        int main(void) {
            int d[] = {4, 5, 6, 7};
            printf("%d\n", topla(d, d + 4));
            printf("%d\n", topla(d + 1, d + 3));
            return 0;
        }
        `,
        "22\n11",
      ),
    ],
    ayrinti: [
      bolum(
        "İki adresin farkı",
        "Aynı dizideki iki adresin farkı, aradaki eleman sayısıdır. Aranan yerin sıra numarası böyle bulunur.",
        r`
        #include <string.h>
        const char *s = "program.c";
        const char *nokta = strrchr(s, '.');
        printf("%d %s\n", (int)(nokta - s), nokta);
        `,
        "7 .c",
      ),
      bolum(
        "Dizi ile işaretçi aynı şey değildir",
        "sizeof dizide bütün yeri, işaretçide yalnız adresin boyutunu verir. Laboratuvar 32 bit WebAssembly kullandığı için adres 4 bayttır; 64 bit bilgisayarda 8 olur. Dizinin adına atama da yapılamaz.",
        r`
        int d[10] = {0};
        int *p = d;
        printf("%zu %zu\n", sizeof d, sizeof p);
        printf("%d\n", p == d);
        `,
        "40 4\n1",
      ),
      bolum(
        "Metin gezme kalıbı",
        "*p koşulu, sonlandırıcı sıfıra gelince yanlış olur. Standart kitaplığın metin fonksiyonları böyle yazılmıştır.",
        r`
        #include <stdio.h>

        int say(const char *s, char aranan) {
            int n = 0;
            for (; *s; s++) {
                if (*s == aranan) n++;
            }
            return n;
        }

        int main(void) {
            printf("%d\n", say("karabatak", 'a'));
            return 0;
        }
        `,
        "4",
      ),
    ],
    terimler: [
      [
        "işaretçi aritmetiği",
        "pointer arithmetic",
        "Adresi eleman eleman ilerletme.",
      ],
      [
        "işaretçiye dönüşme",
        "array decay",
        "Dizi adının ilk elemanın adresine çevrilmesi.",
      ],
      [
        "bitişin bir sonrası",
        "one past the end",
        "Karşılaştırmada kullanılan, okunmayan adres.",
      ],
    ],
    hatalar: [
      [
        "Fonksiyonda sizeof ile adet bulmak",
        "Parametre işaretçidir; adresin boyutu gelir.",
        "Adedi ayrı parametreyle ver.",
      ],
      [
        "*p++ ile (*p)++ karıştırmak",
        "İlki adresi, ikincisi değeri artırır.",
        "Ayraç koy ya da iki satıra böl.",
      ],
      [
        "Bitiş adresini okumak",
        "Orada eleman yoktur.",
        "Koşulda != son kullan, içeride okuma.",
      ],
    ],
    gercek: [
      "Ses programı örnekleri kopyalamadan, bloğun başlangıç adresini ve boyunu gezerek işler.",
      "memcpy, strlen ve qsort hep adres ve uzunlukla çalışır.",
    ],
    kavram: [
      {
        s: "int *p için p + 1 nereyi gösterir?",
        d: "Sonraki int’i",
        y: {
          "Sonraki baytı": "Adım, türün boyutu kadardır.",
          "p’nin değerinin bir fazlasını": "Değeri artıran *p + 1’dir.",
        },
        n: "Eleman eleman ilerlenir.",
        i: "Türü neden vardı?",
      },
      {
        s: "d[3] ile aynı olan hangisi?",
        d: "*(d + 3)",
        y: {
          "*d + 3": "Bu, ilk elemanın değerine 3 ekler.",
          "&d + 3": "Bu, dizinin dışındaki bir adrestir.",
        },
        n: "Önce ilerle, sonra içeriği al.",
        i: "Ayraç önemli.",
      },
      {
        s: "int d[5]; için d = NULL; yazılabilir mi?",
        d: "Hayır, dizi adına atama yapılamaz",
        y: {
          "Evet, dizi boşalır": "Dizi bir işaretçi değişkeni değildir.",
          "Evet, bellek geri verilir":
            "Dizinin belleği kapsamla birlikte biter.",
        },
        n: "Dizinin yeri sabittir.",
        i: "Dizi ile işaretçi farkı.",
      },
    ],
    cikti: [
      (z) => {
        const l = [int(z, 1, 9), int(z, 1, 9), int(z, 1, 9)];
        return {
          k: r`
          int d[] = {${l.join(", ")}};
          int *p = d;
          printf("%d %d\n", *p + 1, *(p + 1));
          `,
          c: `${(l[0] as number) + 1} ${l[1]}`,
          n: "İlki değere, ikincisi adrese 1 ekler.",
          i: "Ayracın yerine bak.",
        };
      },
      {
        k: r`
        char s[] = "merhaba";
        char *p = s + 3;
        printf("%s %c\n", p, *p);
        `,
        c: "haba h",
        n: "%s adresten sıfıra kadar, %c tek karakter yazar.",
        i: "3 numaralı harf hangisi?",
        t: [["merhaba h", "Yazma p’den başlar."]],
      },
      {
        k: r`
        int d[] = {3, 6, 9};
        int *p = d;
        int a = *p++;
        int b = *p;
        printf("%d %d\n", a, b);
        `,
        c: "3 6",
        n: "*p++ önce değeri verir, sonra adresi ilerletir.",
        i: "p kaç kez ilerledi?",
        t: [["4 4", "Artan değer değil, adrestir."]],
      },
    ],
    bosluk: [
      {
        s: "İşaretçiyle ikinci elemana ulaş.",
        k: r`
        int d[] = {5, 15, 25};
        int *p = d;
        printf("%d\n", ___);
        `,
        a: [["*(p + 1)", "p[1]", "d[1]", "*(d + 1)", "*(p+1)"]],
        c: "15",
        n: "p + 1 ikinci elemanın adresidir.",
        i: "Köşeli ayraç da olur.",
        t: [[0, ["*p + 1"], "İlk elemana 1 eklenir: 6."]],
      },
      {
        s: "Metni sonuna kadar gez.",
        k: r`
        const char *s = "abc";
        int n = 0;
        while (___) {
            n++;
            s++;
        }
        printf("%d\n", n);
        `,
        a: [["*s", "*s != '\\0'", "*s != 0"]],
        c: "3",
        n: "Sonlandırıcı sıfırda koşul yanlış olur.",
        i: "Adresin değil, içeriğin değeri.",
      },
      {
        s: "Döngüyü bitiş adresinde durdur.",
        k: r`
        int d[] = {1, 2, 3, 4};
        int t = 0;
        for (int *p = d; p != d + ___; p++) {
            t += *p;
        }
        printf("%d\n", t);
        `,
        a: [["4"]],
        c: "10",
        n: "Bitiş adresi eleman sayısı kadar ileridedir.",
        i: "Dört eleman.",
        t: [[0, ["3"], "Son eleman atlanır: 6."]],
      },
    ],
    kaynaklar: [
      basvuru("language/array", "Dizi ve işaretçi"),
      basvuru("language/operator_arithmetic", "İşaretçi aritmetiği"),
    ],
  }),

  ders("k06-const-isaretci", {
    neden:
      "Fonksiyonun diziyi yalnız okuyacağını başlığında söylersen hem okuyan rahatlar hem derleyici yanlışlıkla yazmayı engeller.",
    nerede: "Kitaplık başlıkları, metin parametreleri, ayar tabloları.",
    hedefler: [
      "const’un neyi koruduğunu okur.",
      "Yalnız okuyan parametreyi const yazar.",
      "Geçersiz kalan işaretçiyi tanır.",
    ],
    on: ["k06-isaretci-ve-dizi"],
    sure: 20,
    zorluk: 4,
    giris: [
      bolum(
        "Değeri korumak",
        "const int *p, “p üzerinden değer değiştirilemez” demektir. p başka yeri gösterebilir. Yalnız okuyan her parametre böyle yazılır.",
        r`
        #include <stdio.h>

        double ortalama(const int d[], int n) {
            int t = 0;
            for (int i = 0; i < n; i++) t += d[i];
            return n > 0 ? (double)t / n : 0;
        }

        int main(void) {
            const int puan[] = {60, 75, 90};
            printf("%.1f\n", ortalama(puan, 3));
            return 0;
        }
        `,
        "75.0",
      ),
      bolum(
        "Derleyici engeller",
        "const üzerinden yazmaya çalışmak derleme hatasıdır. Böylece hata, müşterinin bilgisayarında değil senin ekranında çıkar.",
        r`
        #include <stdio.h>

        void yaz(const char *s) {
            s[0] = 'X';
            printf("%s\n", s);
        }

        int main(void) {
            yaz("ada");
            return 0;
        }
        `,
        undefined,
        { compileError: "read-only variable is not assignable" },
      ),
    ],
    ayrinti: [
      bolum(
        "Sağdan sola oku",
        "const yıldızın solundaysa değer, sağındaysa adres sabittir.",
        r`
        int a = 1, b = 2;
        const int *p = &a;    // değer korunur, p değişebilir
        p = &b;
        int *const q = &a;    // q hep a’yı gösterir, değer değişebilir
        *q = 5;
        printf("%d %d\n", *p, a);
        `,
        "2 5",
        tablo(
          ["Yazım", "Değer değişir mi?", "Adres değişir mi?"],
          ["int *p", "Evet", "Evet"],
          ["const int *p", "Hayır", "Evet"],
          ["int *const p", "Evet", "Hayır"],
        ),
      ),
      bolum(
        "Artık olmayan yeri göstermek",
        "Bloktan çıkan yerel değişkenin ya da free edilen belleğin adresi geçersizdir. const bunu önlemez. İşaretçi, gösterdiği değerden uzun yaşamamalıdır.",
        r`
        int kalici = 0;
        int *p = &kalici;
        {
            int gecici = 7;
            *p = gecici;      // değeri kopyala, adresini alma
        }
        printf("%d\n", *p);
        `,
        "7",
      ),
    ],
    terimler: [
      [
        "const doğruluğu",
        "const correctness",
        "Değişmeyecek her şeyi const yazma alışkanlığı.",
      ],
      [
        "sarkan işaretçi",
        "dangling pointer",
        "Artık var olmayan yeri gösteren işaretçi.",
      ],
      ["salt okunur", "read-only", "Okunabilen ama değiştirilemeyen."],
    ],
    hatalar: [
      [
        "const’u dönüştürmeyle kaldırmak",
        "Asıl değer sabitse yazmak tanımsızdır.",
        "Değiştirmen gerekiyorsa kopya çıkar.",
      ],
      [
        "Metin parametresini char * yazmak",
        "Fonksiyonun metni değiştirebileceği sanılır.",
        "Yalnız okuyorsan const char * yaz.",
      ],
      [
        "Yerel dizinin adresini döndürmek",
        "Fonksiyon bitince yeri geri verilir.",
        "Diziyi çağıran versin ya da malloc kullan.",
      ],
    ],
    gercek: [
      "strlen’in başlığı const char * alır; metnini değiştirmeyeceğine söz verir.",
      "Gömülü cihazda const tablo RAM yerine flash belleğe konabilir.",
    ],
    kavram: [
      {
        s: "const int *p için hangisi hata verir?",
        d: "*p = 3;",
        y: {
          "p = &x;": "Adres değişebilir.",
          "int y = *p;": "Okumak serbesttir.",
        },
        n: "Korunan, gösterilen değerdir.",
        i: "const yıldızın solunda.",
      },
      {
        s: "int *const p için hangisi hata verir?",
        d: "p = &x;",
        y: { "*p = 3;": "Değer değişebilir.", "(*p)++;": "Değer değişebilir." },
        n: "Adres sabittir.",
        i: "const p’nin hemen solunda.",
      },
      {
        s: "Sarkan işaretçi nedir?",
        d: "Artık geçerli olmayan yeri gösteren işaretçi",
        y: {
          "NULL olan işaretçi":
            "NULL denetlenebilir; sarkan işaretçi dolu görünür.",
          "Türü yanlış işaretçi": "Bu tür uyuşmazlığıdır.",
        },
        n: "Adres durur ama yeri başkasına verilmiştir.",
        i: "Yerel değişken bitince ne olur?",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [int(z, 1, 9), int(z, 1, 9)];
        return {
          k: r`
          int a = ${a}, b = ${b};
          const int *p = &a;
          a = a + 10;
          printf("%d ", *p);
          p = &b;
          printf("%d\n", *p);
          `,
          c: `${a + 10} ${b}`,
          n: "const yalnız p üzerinden yazmayı yasaklar; a’nın kendisi değişebilir.",
          i: "a const mu?",
          t: [[`${a} ${b}`, "a doğrudan değişti; p yeni değeri okur."]],
        };
      },
      {
        k: r`
        int d[] = {1, 2, 3};
        int *const p = d;
        *p = 9;
        p[2] = 7;
        printf("%d %d %d\n", d[0], d[1], d[2]);
        `,
        c: "9 2 7",
        n: "Adres sabit, değerler değişebilir.",
        i: "const neyi koruyor?",
      },
      {
        k: r`
        #include <stdio.h>

        int bul(const char *s, char c) {
            for (int i = 0; s[i]; i++) {
                if (s[i] == c) return i;
            }
            return -1;
        }

        int main(void) {
            printf("%d %d\n", bul("masa", 's'), bul("masa", 'z'));
            return 0;
        }
        `,
        c: "2 -1",
        n: "Bulunursa indis, bulunmazsa -1 döner.",
        i: "s kaçıncı sırada?",
        t: [["3 -1", "İndisler 0’dan başlar."]],
      },
    ],
    bosluk: [
      {
        s: "Fonksiyon metni değiştirmeyeceğine söz versin.",
        k: r`
        #include <stdio.h>

        void yaz(___ char *s) {
            printf("%s\n", s);
        }

        int main(void) {
            yaz("rapor");
            return 0;
        }
        `,
        a: [["const"]],
        c: "rapor",
        n: "const char *, metnin yalnız okunacağını söyler.",
        i: "“Sabit”.",
      },
      {
        s: "Değerin değişmesine izin ver, adresi sabitle.",
        k: r`
        int n = 1;
        int * ___ p = &n;
        *p = 6;
        printf("%d\n", n);
        `,
        a: [["const"]],
        c: "6",
        n: "Yıldızın sağındaki const adresi sabitler.",
        i: "Aynı sözcük, farklı yer.",
      },
      {
        s: "Yerel değişkenin adresini değil değerini kopyala.",
        k: r`
        int sonuc = 0;
        int *p = &sonuc;
        {
            int ara = 40;
            ___ = ara + 2;
        }
        printf("%d\n", sonuc);
        `,
        a: [["*p", "sonuc", "p[0]"]],
        c: "42",
        n: "Değer, yaşamaya devam eden yere yazılır.",
        i: "p’nin gösterdiği yer.",
        t: [[0, ["p"], "Sayı adrese atanamaz."]],
      },
    ],
    kaynaklar: [
      basvuru("language/const", "const"),
      cert("DCL30-C", "Yerel değişkenin adresini döndürmeme"),
    ],
  }),
);
