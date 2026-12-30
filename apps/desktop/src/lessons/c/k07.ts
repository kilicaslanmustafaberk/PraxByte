/** K07 Kendi türlerin: struct, enum ve typedef, bit işlemleri. */
import { basvuru, bolum, ders, dersler, int, pick, r, tablo } from "./ortak.ts";

export const LESSONS = dersler(
  ders("k07-struct", {
    neden:
      "Bir ürünün adı, fiyatı ve stoğu birlikte anlamlıdır. struct farklı türden değerleri tek ad altında toplar.",
    nerede: "Kayıtlar, koordinatlar, dosya başlıkları, ayarlar.",
    hedefler: [
      "struct tanımlar ve üyelerine ulaşır.",
      ". ile -> arasında seçim yapar.",
      "struct dizisi kurar.",
    ],
    on: ["k06-const-isaretci"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Üyeleri olan tür",
        "struct Urun yeni bir türdür. Üyelere nokta ile ulaşılır. İlk değer üye adıyla verilirse sıra önemini yitirir. Tanımın sonundaki noktalı virgül unutulmaz.",
        r`
        #include <stdio.h>

        struct Urun {
            char ad[20];
            double fiyat;
            int stok;
        };

        int main(void) {
            struct Urun u = {.ad = "Defter", .fiyat = 35.5, .stok = 12};
            u.stok -= 2;
            printf("%s %.2f %d\n", u.ad, u.fiyat, u.stok);
            return 0;
        }
        `,
        "Defter 35.50 10",
      ),
      bolum(
        "Adresten ulaşmak: ->",
        "struct fonksiyona verilince bütünüyle kopyalanır. Değiştirmek ya da kopyalamamak için adresi verilir. Adres üzerinden üyeye p->uye ile ulaşılır; (*p).uye yazımının kısasıdır.",
        r`
        #include <stdio.h>

        struct Hesap {
            int no;
            double bakiye;
        };

        void yatir(struct Hesap *h, double tutar) {
            h->bakiye += tutar;
        }

        int main(void) {
            struct Hesap h = {101, 50};
            yatir(&h, 25);
            printf("%d: %.0f\n", h.no, h.bakiye);
            return 0;
        }
        `,
        "101: 75",
      ),
    ],
    ayrinti: [
      bolum(
        "struct dizisi",
        "Her eleman bir kayıttır. Önce indis, sonra nokta gelir.",
        r`
        #include <stdio.h>

        struct Ogrenci {
            const char *ad;
            int puan;
        };

        int main(void) {
            struct Ogrenci sinif[] = {{"Ada", 90}, {"Can", 55}, {"Ece", 72}};
            int n = sizeof sinif / sizeof sinif[0];
            for (int i = 0; i < n; i++) {
                if (sinif[i].puan >= 60) printf("%s\n", sinif[i].ad);
            }
            return 0;
        }
        `,
        "Ada\nEce",
      ),
      bolum(
        "Atama kopyalar",
        "Diziler atanamaz ama struct atanabilir; içindeki dizi de kopyalanır. Karşılaştırma ise üye üye yapılır, == çalışmaz.",
        r`
        #include <stdio.h>

        struct Nokta {
            int x, y;
        };

        int main(void) {
            struct Nokta a = {1, 2};
            struct Nokta b = a;
            b.x = 9;
            printf("%d %d\n", a.x, b.x);
            printf("%d\n", a.x == b.x && a.y == b.y);
            return 0;
        }
        `,
        "1 9\n0",
      ),
      bolum(
        "Boyut, üyelerin toplamından büyük olabilir",
        "İşlemci int’i 4’ün katı adreste ister; derleyici araya boş bayt koyar. Buna hizalama dolgusu denir. Dosyaya yazarken bu yüzden sizeof kullanılır, elle toplanmaz. Dosya başka bir bilgisayarda okunacaksa üyeleri tek tek yazmak daha güvenlidir.",
        r`
        #include <stdio.h>

        struct K {
            char harf;
            int sayi;
        };

        int main(void) {
            printf("%zu %zu\n", sizeof(char) + sizeof(int), sizeof(struct K));
            return 0;
        }
        `,
        "5 8",
      ),
    ],
    terimler: [
      ["yapı", "struct", "Farklı türden değerleri birleştiren tür."],
      ["üye", "member", "struct içindeki her değer."],
      ["ok işleci", "arrow operator", "Adres üzerinden üyeye ulaşan ->."],
      ["hizalama dolgusu", "padding", "Üyelerin arasına konan boş baytlar."],
    ],
    hatalar: [
      [
        "Tanımın sonundaki ; unutmak",
        "Sonraki satır tanımın parçası sayılır.",
        "} ardından ; koy.",
      ],
      [
        "İşaretçide nokta kullanmak",
        "h bir adres; üyesi yok.",
        "h->bakiye yaz.",
      ],
      [
        "İki struct’ı == ile karşılaştırmak",
        "C buna izin vermez.",
        "Üyeleri tek tek karşılaştır.",
      ],
    ],
    gercek: [
      "BMP dosyasının başındaki genişlik, yükseklik ve renk bilgisi bir struct ile okunur.",
      "Oyunda her düşmanın konumu ve canı struct dizisinde durur.",
    ],
    kavram: [
      {
        s: "struct Hesap *h için bakiye nasıl okunur?",
        d: "h->bakiye",
        y: {
          "h.bakiye": "h adres; nokta struct’ın kendisinde kullanılır.",
          "*h.bakiye": "Nokta önce işlenir; hata verir.",
        },
        n: "Adres üzerinden ok kullanılır.",
        i: "(*h).bakiye yazımının kısası.",
      },
      {
        s: "Fonksiyona struct adresle neden verilir?",
        d: "Kopyalamamak ve asıl kaydı değiştirebilmek için",
        y: {
          "struct kopyalanamadığı için": "Kopyalanır; büyükse pahalıdır.",
          "-> yalnız fonksiyonda çalıştığı için": "Her yerde çalışır.",
        },
        n: "Adres küçüktür ve asıl kaydı gösterir.",
        i: "yatir örneği.",
      },
      {
        s: "struct Nokta b = a; sonrasında b değişirse a ne olur?",
        d: "Aynı kalır",
        y: {
          "O da değişir": "Atama kopya çıkarır.",
          Silinir: "a yerinde durur.",
        },
        n: "Üyeler kopyalanmıştır.",
        i: "1 9 çıktısı.",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [int(z, 2, 9), int(z, 2, 9)];
        return {
          k: r`
          #include <stdio.h>

          struct Kutu {
              int en, boy;
          };

          void buyut(struct Kutu *k) {
              k->en++;
          }

          int main(void) {
              struct Kutu k = {${a}, ${b}};
              buyut(&k);
              printf("%d\n", k.en * k.boy);
              return 0;
          }
          `,
          c: `${(a + 1) * b}`,
          n: "Adres verildiği için asıl kutunun eni artar.",
          i: "Önce en’i artır, sonra çarp.",
          t: [[`${a * b}`, "buyut asıl kaydı değiştirdi."]],
        };
      },
      {
        k: r`
        #include <stdio.h>

        struct S {
            int n;
        };

        void f(struct S s) {
            s.n = 100;
        }

        int main(void) {
            struct S s = {4};
            f(s);
            printf("%d\n", s.n);
            return 0;
        }
        `,
        c: "4",
        n: "struct kopyalanır; içerideki değişiklik dışarı yansımaz.",
        i: "Parametrede yıldız var mı?",
        t: [["100", "Kopya değişti, asıl değil."]],
      },
      {
        k: r`
        #include <stdio.h>

        struct P {
            int x, y, z;
        };

        int main(void) {
            struct P p = {.z = 3, .x = 1};
            printf("%d %d %d\n", p.x, p.y, p.z);
            return 0;
        }
        `,
        c: "1 0 3",
        n: "Verilmeyen üye 0 olur.",
        i: "y’ye değer verildi mi?",
      },
    ],
    bosluk: [
      {
        s: "Üyelere ulaş.",
        k: r`
        #include <stdio.h>

        struct Zaman {
            int saat, dk;
        };

        int main(void) {
            struct Zaman z = {9, 30};
            struct Zaman *p = &z;
            printf("%d:%d\n", z___saat, p___dk);
            return 0;
        }
        `,
        a: [["."], ["->"]],
        c: "9:30",
        n: "Kendisinde nokta, adresinde ok.",
        i: "z bir struct, p bir adres.",
        t: [[1, ["."], "p işaretçidir."]],
      },
      {
        s: "Yeni türü tanımla.",
        k: r`
        #include <stdio.h>

        ___ Renk {
            int r, g, b;
        }___

        int main(void) {
            struct Renk k = {255, 0, 0};
            printf("%d\n", k.r);
            return 0;
        }
        `,
        a: [["struct"], [";"]],
        c: "255",
        n: "Tanım struct ile başlar, noktalı virgülle biter.",
        i: "“Yapı” ve bitiş işareti.",
      },
      {
        s: "Dizideki ikinci kaydın yaşını yazdır.",
        k: r`
        #include <stdio.h>

        struct Kisi {
            const char *ad;
            int yas;
        };

        int main(void) {
            struct Kisi l[] = {{"Ada", 20}, {"Can", 31}};
            printf("%d\n", ___);
            return 0;
        }
        `,
        a: [["l[1].yas", "(l + 1)->yas"]],
        c: "31",
        n: "Önce eleman, sonra üye seçilir.",
        i: "İkinci elemanın indisi 1.",
        t: [[0, ["l.yas[1]"], "Dizinin üyesi yok; elemanın var."]],
      },
    ],
    kaynaklar: [
      basvuru("language/struct", "struct"),
      basvuru("language/struct_initialization", "İlk değer verme"),
    ],
  }),

  ders("k07-enum-ve-typedef", {
    neden:
      "Kodda durum == 2 yazarsan bir ay sonra 2’nin ne olduğunu hatırlamazsın. enum sayılara ad, typedef türlere kısa ad verir.",
    nerede: "Durumlar, menü seçenekleri, hata kodları.",
    hedefler: [
      "enum ile adlandırılmış sabitler tanımlar.",
      "typedef ile kısa tür adı kurar.",
      "enum’u switch ile kullanır.",
    ],
    on: ["k07-struct"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum(
        "Adlı sabitler",
        "enum listesindeki adlar 0’dan başlayan tam sayılardır. Birine değer verirsen sonrakiler oradan devam eder.",
        r`
        enum Isik { KIRMIZI, SARI, YESIL };
        enum Hata { TAMAM = 0, DOSYA_YOK = 10, YETKI_YOK };
        enum Isik i = YESIL;
        printf("%d %d %d\n", KIRMIZI, i, YETKI_YOK);
        `,
        "0 2 11",
      ),
      bolum(
        "typedef: kısa ad",
        "Her yerde struct Nokta yazmak yerine türe Nokta adını verebilirsin. Yeni bir tür oluşmaz, var olana ikinci ad verilir.",
        r`
        #include <stdio.h>

        typedef struct {
            double x, y;
        } Nokta;

        Nokta orta(Nokta a, Nokta b) {
            Nokta o = {(a.x + b.x) / 2, (a.y + b.y) / 2};
            return o;
        }

        int main(void) {
            Nokta o = orta((Nokta){0, 0}, (Nokta){4, 6});
            printf("%.1f %.1f\n", o.x, o.y);
            return 0;
        }
        `,
        "2.0 3.0",
      ),
    ],
    ayrinti: [
      bolum(
        "enum ve switch birlikte",
        "default yazmazsan ve listeye yeni ad eklenirse derleyici eksik case için uyarır. Bu, büyüyen projelerde işe yarar.",
        r`
        #include <stdio.h>

        typedef enum { BEKLIYOR, CALISIYOR, BITTI } Durum;

        const char *durum_adi(Durum d) {
            switch (d) {
            case BEKLIYOR:
                return "bekliyor";
            case CALISIYOR:
                return "çalışıyor";
            case BITTI:
                return "bitti";
            }
            return "bilinmiyor";
        }

        int main(void) {
            printf("%s\n", durum_adi(CALISIYOR));
            return 0;
        }
        `,
        "çalışıyor",
      ),
      bolum(
        "enum sınır denetlemez",
        "enum değişkenine listede olmayan sayı da atanabilir. Dışarıdan gelen sayıyı enum’a çevirmeden önce aralığını denetle.",
        r`
        enum Gun { PZT, SAL, CAR, GUN_SAYISI };
        int gelen = 9;
        if (gelen >= 0 && gelen < GUN_SAYISI) {
            printf("geçerli\n");
        } else {
            printf("geçersiz gün: %d\n", gelen);
        }
        `,
        "geçersiz gün: 9",
      ),
    ],
    terimler: [
      ["numaralandırma", "enumeration", "Adlı tam sayı sabitleri; enum."],
      ["tür takma adı", "type alias", "typedef ile verilen ikinci ad."],
      [
        "sihirli sayı",
        "magic number",
        "Anlamı yazılmamış, kodun içine gömülü sayı.",
      ],
    ],
    hatalar: [
      [
        "Adlar arasına ; koymak",
        "enum listesi virgülle ayrılır.",
        "Virgül kullan.",
      ],
      [
        "enum değerini adıyla yazdırmaya çalışmak",
        "%d yalnız sayıyı yazar.",
        "Ad döndüren küçük bir fonksiyon yaz.",
      ],
      [
        "typedef’le işaretçiyi gizlemek",
        "Okuyan, değişkenin adres olduğunu göremez.",
        "Yıldızı kullanıldığı yerde bırak.",
      ],
    ],
    gercek: [
      "Çamaşır makinesi yazılımında SU_AL, YIKA, SIK durumları enum’dur.",
      "size_t ve uint8_t adları typedef ile verilmiştir.",
    ],
    kavram: [
      {
        s: "enum { A, B = 5, C }; için C kaçtır?",
        d: "6",
        y: {
          "2": "B’ye değer verilince sayım oradan sürer.",
          "5": "5, B’nin değeridir.",
        },
        n: "Bir öncekinin bir fazlası.",
        i: "B’den sonra gelen.",
      },
      {
        s: "typedef ne yapar?",
        d: "Var olan türe ikinci ad verir",
        y: {
          "Yeni değişken oluşturur": "Değişken değil, tür adı tanımlar.",
          "Bellek ayırır": "Çalışırken hiçbir işi yoktur.",
        },
        n: "Yazımı kısaltır.",
        i: "“type definition”.",
      },
      {
        s: "if (d == 2) yerine if (d == BITTI) yazmanın yararı nedir?",
        d: "Anlam okunur ve değer tek yerde durur",
        y: {
          "Daha hızlı çalışır": "Derlenmiş hâli aynıdır.",
          "Hata vermez": "İkisi de derlenir.",
        },
        n: "Sihirli sayı kalmaz.",
        i: "Kodu kim okuyacak?",
      },
    ],
    cikti: [
      (z) => {
        const n = int(z, 3, 9);
        return {
          k: r`
          enum { A = ${n}, B, C };
          printf("%d %d\n", B, A + C);
          `,
          c: `${n + 1} ${n + n + 2}`,
          n: "Her ad öncekinin bir fazlasıdır; adlar sayı gibi toplanır.",
          i: "Önce üçünün değerini yaz.",
        };
      },
      {
        k: r`
        typedef int Kurus;
        Kurus fiyat = 1250;
        printf("%d.%02d TL\n", fiyat / 100, fiyat % 100);
        `,
        c: "12.50 TL",
        n: "Kurus, int’in ikinci adıdır.",
        i: "Bölüm ve kalan.",
      },
      {
        k: r`
        enum Yon { KUZEY, DOGU, GUNEY, BATI };
        enum Yon y = BATI;
        y = (enum Yon)((y + 1) % 4);
        printf("%d\n", y);
        `,
        c: "0",
        n: "3 + 1 = 4 ve 4 % 4 = 0: kuzeye dönülür.",
        i: "BATI kaç?",
        t: [["4", "% 4 başa döndürür."]],
      },
    ],
    bosluk: [
      {
        s: "Durum adlarını tanımla.",
        k: r`
        ___ Durum { KAPALI, ACIK };
        enum Durum d = ACIK;
        printf("%d\n", d);
        `,
        a: [["enum"]],
        c: "1",
        n: "İkinci ad 1 değerini alır.",
        i: "“Enumeration”.",
        t: [[0, ["struct"], "struct üyeleri tür ister."]],
      },
      {
        s: "Kısa tür adı ver.",
        k: r`
        ___ unsigned char Bayt;
        Bayt b = 200;
        printf("%d\n", b);
        `,
        a: [["typedef"]],
        c: "200",
        n: "Bayt artık unsigned char yerine geçer.",
        i: "“Type define”.",
        t: [
          [
            0,
            ["#define"],
            "#define ile önce Bayt, sonra karşılığı yazılırdı ve sona noktalı virgül konmazdı.",
          ],
        ],
      },
      {
        s: "Sayımı 1’den başlat.",
        k: r`
        enum Ay { OCAK = ___, SUBAT, MART };
        printf("%d\n", MART);
        `,
        a: [["1"]],
        c: "3",
        n: "İlk ad 1 olunca üçüncüsü 3 olur.",
        i: "Ay numarası.",
      },
    ],
    kaynaklar: [
      basvuru("language/enum", "enum"),
      basvuru("language/typedef", "typedef"),
    ],
  }),

  ders("k07-bitler", {
    neden:
      "Sekiz ışığın açık-kapalı bilgisi tek bayta sığar. Donanım, dosya biçimi ve izin kodları bitlerle çalışır.",
    nerede: "Arduino pinleri, dosya izinleri, renk değerleri, ağ paketleri.",
    hedefler: [
      "&, |, ^, ~ ve kaydırmayı kullanır.",
      "Tek biti açar, kapatır, sorar.",
      "Renk değerini parçalarına ayırır.",
    ],
    on: ["k07-enum-ve-typedef"],
    sure: 30,
    zorluk: 4,
    giris: [
      bolum(
        "Bit bit işlem",
        "& iki biti de 1 olanı, | en az biri 1 olanı, ^ farklı olanı 1 yapar. << sola, >> sağa kaydırır. Mantıksal && ve || ile karıştırma: onlar bütün sayıya bakar.",
        r`
        unsigned a = 12;   // 1100
        unsigned b = 10;   // 1010
        printf("%u %u %u\n", a & b, a | b, a ^ b);
        printf("%u %u\n", 1u << 3, a >> 2);
        `,
        "8 14 6\n8 3",
        tablo(
          ["a", "b", "a & b", "a | b", "a ^ b"],
          ["0", "0", "0", "0", "0"],
          ["0", "1", "0", "1", "1"],
          ["1", "0", "0", "1", "1"],
          ["1", "1", "1", "1", "0"],
        ),
      ),
      bolum(
        "Tek biti yönetmek",
        "1u << n, yalnız n numaralı biti 1 olan maskedir. | ile açılır, & ~ ile kapatılır, ^ ile çevrilir, & ile sorulur.",
        r`
        unsigned isik = 0;
        isik |= 1u << 2;          // 2 numarayı aç
        isik |= 1u << 0;          // 0 numarayı aç
        printf("%u\n", isik);
        isik &= ~(1u << 0);       // 0 numarayı kapat
        printf("%u\n", isik);
        printf("%s\n", (isik & (1u << 2)) ? "açık" : "kapalı");
        `,
        "5\n4\naçık",
      ),
    ],
    ayrinti: [
      bolum(
        "İzin kodları",
        "Her izin bir bittir. Birden çok izin | ile birleştirilir. Linux’taki 6 değeri okuma (4) ve yazmadır (2).",
        r`
        enum { CALISTIR = 1, YAZ = 2, OKU = 4 };
        unsigned izin = OKU | YAZ;
        printf("%u\n", izin);
        printf("%d %d\n", (izin & YAZ) != 0, (izin & CALISTIR) != 0);
        `,
        "6\n1 0",
      ),
      bolum(
        "Rengi parçalamak",
        "Web rengi #3366CC üç baytı tek sayıda tutar. Kaydırıp 0xFF ile maskelemek her parçayı ayırır.",
        r`
        unsigned renk = 0x3366CC;
        printf("%u %u %u\n", (renk >> 16) & 0xFF, (renk >> 8) & 0xFF, renk & 0xFF);
        unsigned geri = (51u << 16) | (102u << 8) | 204u;
        printf("%06X\n", geri);
        `,
        "51 102 204\n3366CC",
      ),
      bolum(
        "İşaretsiz tür kullan",
        "Eksi bir sayıyı sola kaydırmak tanımsızdır; sağa kaydırınca boşalan bitlere ne geleceğini derleyici belirler. Bit sayısı kadar ya da daha fazla kaydırmak da tanımsızdır: unsigned burada 32 bittir, en çok 31 kaydırılır. char ve short, işlemden önce int’e çevrildiği için sınırları onların kendi bit sayısı değildir. Bit işlerinde unsigned kullan. Karşılaştırmayla birlikte ayraç koy: & işleci == ’den sonra yapılır.",
        r`
        #include <stdio.h>

        int main(void) {
            int n = 32;
            unsigned m = 1u << n;
            printf("%u\n", m);
            return 0;
        }
        `,
        undefined,
        { tuzak: ["gecersizKaydirma", 5] },
      ),
    ],
    terimler: [
      [
        "bit işlemi",
        "bitwise operation",
        "Sayının bitleri üzerinde yapılan işlem.",
      ],
      ["maske", "mask", "İlgilenilen bitleri seçen sayı."],
      ["kaydırma", "shift", "Bitleri sola ya da sağa taşıma."],
      ["bayrak", "flag", "Açık-kapalı bilgisini tutan bit."],
    ],
    hatalar: [
      [
        "& yerine && yazmak",
        "Sonuç yalnız 0 ya da 1 olur.",
        "Bit seçerken tek & kullan.",
      ],
      [
        "izin & YAZ == 0 yazmak",
        "Önce YAZ == 0 hesaplanır.",
        "(izin & YAZ) == 0 yaz.",
      ],
      [
        "Biti - ile kapatmak",
        "Bit zaten kapalıysa sayı bozulur.",
        "&= ~maske kullan.",
      ],
    ],
    gercek: [
      "Arduino Uno’da PORTB |= 1 << 5; satırı 13 numaralı pini açar.",
      "IP adresinin ağ kısmı alt ağ maskesiyle & yapılarak bulunur.",
    ],
    kavram: [
      {
        s: "n’nin 3 numaralı bitini açan satır hangisi?",
        d: "n |= 1u << 3;",
        y: {
          "n &= 1u << 3;": "Öteki bitleri siler.",
          "n = 3;": "Bütün sayı değişir.",
        },
        n: "| ötekileri bozmadan ekler.",
        i: "“Ya da”.",
      },
      {
        s: "5 & 2 kaçtır?",
        d: "0",
        y: { "7": "7, 5 | 2’dir.", "1": "1, 5 && 2’nin sonucudur." },
        n: "101 ve 010 ortak 1 taşımaz.",
        i: "İkilik yaz.",
      },
      {
        s: "Çift sayıyı bitle nasıl anlarız?",
        d: "(n & 1) == 0",
        y: {
          "(n | 1) == 0": "| 1 sonucu hiç 0 olmaz.",
          "n >> 1 == 0": "Bu yarısını sorar.",
        },
        n: "Son bit 0 ise sayı çifttir.",
        i: "En sağdaki bit.",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [int(z, 5, 15), int(z, 3, 12)];
        return {
          k: r`printf("%d %d\n", ${a} & ${b}, ${a} | ${b});`,
          c: `${a & b} ${a | b}`,
          n: "Sayıları ikilikte alt alta yaz.",
          i: `${a.toString(2).padStart(4, "0")} ve ${b.toString(2).padStart(4, "0")}`,
          t: [
            [
              `${a & b} ${a + b}`,
              "| toplama değildir; ortak bit iki kez sayılmaz.",
            ],
          ].filter(([y]) => y !== `${a & b} ${a | b}`) as [string, string][],
        };
      },
      (z) => {
        const n = pick(z, [2, 3, 4, 5]);
        return {
          k: r`printf("%u\n", (1u << ${n}) - 1);`,
          c: `${2 ** n - 1}`,
          n: `${n} tane art arda 1 bitinden oluşan maske.`,
          i: `2 üzeri ${n} eksi 1.`,
        };
      },
      {
        k: r`
        unsigned n = 6;
        n ^= 3;
        printf("%u ", n);
        n ^= 3;
        printf("%u\n", n);
        `,
        c: "5 6",
        n: "Aynı maskeyle iki kez ^ yapmak başa döndürür.",
        i: "110 ^ 011.",
      },
    ],
    bosluk: [
      {
        s: "4 numaralı ışığı aç, ötekilere dokunma.",
        k: r`
        unsigned isik = 3;
        isik ___ 1u << 4;
        printf("%u\n", isik);
        `,
        a: [["|=", "+=", "^="]],
        c: "19",
        n: "|= biti ekler. Bit zaten açıksa da güvenli olan odur.",
        i: "“Ya da” ve atama.",
        t: [[0, ["="], "Öteki ışıklar söner: 16."]],
      },
      {
        s: "Alt baytı ayır.",
        k: r`
        unsigned deger = 0x12AB;
        printf("%X\n", deger ___ 0xFF);
        `,
        a: [["&"]],
        c: "AB",
        n: "0xFF yalnız son sekiz biti seçer.",
        i: "Maskeleme işleci.",
        t: [
          [0, ["|"], "Son baytı FF yapar."],
          [0, ["&&"], "Sonuç 1 olur."],
        ],
      },
      {
        s: "Sayıyı kaydırarak 8’e böl.",
        k: r`printf("%u\n", 80u ___ 3);`,
        a: [[">>"]],
        c: "10",
        n: "Sağa üç kaydırma 8’e bölmektir.",
        i: "Sağa.",
        t: [[0, ["<<"], "Sola kaydırma çarpar: 640."]],
      },
    ],
    kaynaklar: [basvuru("language/operator_arithmetic", "Bit işleçleri")],
  }),
);
