/** K00 Başlangıç: C nedir, koddan programa giden yol. */
import { basvuru, bolum, ders, dersler, int, r, tablo } from "./ortak.ts";

export const LESSONS = dersler(
  ders("k00-c-nedir", {
    neden:
      "C, işletim sistemlerinin ve küçük cihazların dilidir. Az şeyi gizler; programın bellekte ne yaptığını onunla açıkça görürsün.",
    nerede:
      "Linux ve Windows çekirdeğinde, Arduino gibi kartlarda, veritabanı motorlarında ve Python yorumlayıcısının kendisinde.",
    hedefler: [
      "C’nin nerelerde kullanıldığını söyler.",
      "C ile C++’ın iki ayrı dil olduğunu bilir.",
      "Bir C programında main’in görevini tanır.",
    ],
    on: [],
    sure: 15,
    zorluk: 1,
    giris: [
      bolum(
        "Küçük bir dil",
        "C’de az sayıda kural vardır. Program, sırayla çalışan satırlardan ve onları gruplayan fonksiyonlardan oluşur. Çalışma main adlı fonksiyondan başlar. Aşağıdaki programı “Çalıştır” ile gerçekten derleyip deneyebilirsin.",
        r`
        #include <stdio.h>

        int main(void) {
            printf("Merhaba C!\n");
            return 0;
        }
        `,
        "Merhaba C!",
      ),
      bolum(
        "C ile C++ aynı şey değil",
        "C++, C’den doğdu ama ayrı bir dildir. C’de class, cout, vector ve string yoktur. Bir kaynakta cout görüyorsan o kod C++’tır. Bu eğitimdeki programlar C17 kurallarıyla derlenir; C++ yazımı hata verir.",
        r`
        #include <stdio.h>

        int main(void) {
            std::cout << "Merhaba";
            return 0;
        }
        `,
        undefined,
        { compileError: "use of undeclared identifier 'std'" },
      ),
    ],
    ayrinti: [
      bolum(
        "C neyi sana bırakır?",
        "Python’da liste büyür, bellek kendiliğinden temizlenir. C’de dizinin boyunu sen bilirsin, aldığın belleği sen geri verirsin. Karşılığında program hızlıdır, küçüktür ve ne yaptığı bellidir.",
        undefined,
        undefined,
        tablo(
          ["İş", "Python", "C"],
          ["Metin birleştirme", "a + b", "Yer ayır, kopyala"],
          ["Listeye ekleme", "liste.append(x)", "Yer yoksa realloc ile büyüt"],
          ["Bellek temizliği", "Kendiliğinden", "free ile sen yaparsın"],
          ["Tür hatası", "Çalışırken çıkar", "Çoğunu derleyici söyler"],
        ),
      ),
      bolum(
        "Standartlar",
        "Dilin kuralları belgelerle sabitlenir: C89, C99, C11, C17 ve C23. Burada C17 kullanılır. Derleyicinin hangi standardı uyguladığını programın içinden de okuyabilirsin.",
        r`
        printf("%ld\n", __STDC_VERSION__);
        `,
        "201710",
      ),
    ],
    terimler: [
      ["standart", "standard", "Dilin kurallarını belirleyen ortak belge."],
      [
        "standart kitaplık",
        "standard library",
        "Her C derleyicisiyle gelen hazır fonksiyonlar: printf, malloc, strlen.",
      ],
      [
        "main fonksiyonu",
        "main function",
        "Programın çalışmaya başladığı fonksiyon.",
      ],
    ],
    hatalar: [
      [
        "C++ örneğini C sanmak",
        "İki dil benzer görünür, aramalarda örnekler karışır.",
        "iostream, cout ya da class görüyorsan kod C++’tır; C’de stdio.h ve printf ara.",
      ],
      [
        "C’yi yalnız eski bir dil sanmak",
        "Dil 1970’lerde doğdu ama hâlâ güncellenir.",
        "Yaygın işletim sistemlerinin çekirdeğinde C vardır.",
      ],
      [
        "main’i farklı adla yazmak",
        "Bağlayıcı başlangıç noktasını main adıyla arar.",
        "Adı küçük harfle ve aynen main yaz.",
      ],
    ],
    gercek: [
      "Bir akıllı priz üreticisi, 32 KB belleği olan denetleyicide C kullanır; Python yorumlayıcısı o belleğe sığmaz.",
      "SQLite tek bir C kitaplığıdır ve telefonların neredeyse hepsinde çalışır.",
    ],
    kavram: [
      {
        s: "Bu satır hangi dile aittir?",
        k: r`std::cout << "Merhaba";`,
        d: "C++",
        y: {
          C: "C’de std:: ve cout yoktur; printf kullanılır.",
          "Her ikisi": "C derleyicisi bu satırı reddeder.",
        },
        n: "std::cout C++ kitaplığındadır.",
        i: "“C ile C++ aynı şey değil” bölümüne bak.",
      },
      {
        s: "Bir C programı çalışmaya nereden başlar?",
        d: "main fonksiyonundan",
        y: {
          "Dosyanın ilk satırından":
            "İlk satırlar çoğu kez #include ve tanımlardır.",
          "En üstteki fonksiyondan":
            "Fonksiyonların yazılış sırası başlangıcı belirlemez.",
        },
        n: "İşletim sistemi programı başlatınca main çağrılır.",
        i: "Her örnekte bulunan fonksiyon hangisi?",
      },
      {
        s: "C’de ayırdığın belleği kim geri verir?",
        d: "Programı yazan kişi, free ile",
        y: {
          "Dil kendiliğinden": "Çöp toplayıcı Python ve JavaScript’te vardır.",
          "Bellek geri verilmez": "Geri verilmezse program zamanla şişer.",
        },
        n: "C’de belleğin sorumluluğu yazandadır.",
        i: "Python ile C’yi karşılaştıran tabloya bak.",
      },
    ],
    cikti: [
      {
        k: r`
        printf("bir\n");
        printf("iki\n");
        `,
        c: "bir\niki",
        n: "Satırlar yazıldıkları sırayla çalışır.",
        i: "Yukarıdan aşağıya oku.",
        t: [["iki\nbir", "Sıra ters; üstteki satır önce çalışır."]],
      },
      (z) => {
        const n = int(z, 2, 9);
        return {
          k: r`
          printf("Sayı: %d\n", ${n});
          `,
          c: `Sayı: ${n}`,
          n: "%d yerine virgülden sonraki tam sayı yazılır.",
          i: "%d bir yer tutucudur.",
          t: [["Sayı: %d", "%d ekrana yazılmaz; yerine değer gelir."]],
        };
      },
      {
        k: r`
        #include <stdio.h>

        int main(void) {
            printf("önce\n");
            return 0;
            printf("sonra\n");
        }
        `,
        c: "önce",
        n: "return main’i bitirir; altındaki satır çalışmaz.",
        i: "return’den sonra ne olur?",
        t: [["önce\nsonra", "return programı bitirir."]],
      },
    ],
    bosluk: [
      {
        s: "Programın başladığı fonksiyonun adını yaz.",
        k: r`
        #include <stdio.h>

        int ___(void) {
            printf("Hazır\n");
            return 0;
        }
        `,
        a: [["main"]],
        c: "Hazır",
        n: "Başlangıç fonksiyonunun adı main’dir.",
        i: "Dört harfli, küçük harflerle.",
        t: [[0, ["Main"], "C büyük küçük harf ayırır; Main başka bir addır."]],
      },
      {
        s: "Ekrana yazan C fonksiyonunu tamamla.",
        k: r`___("Merhaba\n");`,
        a: [["printf"]],
        c: "Merhaba",
        n: "Ekrana yazmak için printf kullanılır.",
        i: "İlk örnekteki fonksiyon.",
        t: [
          [0, ["cout"], "cout C++’ta vardır."],
          [0, ["print"], "print Python’dadır; C’de printf yazılır."],
        ],
      },
      {
        s: "Kitaplık başlığını tamamla.",
        k: r`
        #include <___>

        int main(void) {
            printf("Tamam\n");
            return 0;
        }
        `,
        a: [["stdio.h"]],
        c: "Tamam",
        n: "printf, stdio.h içinde bildirilir.",
        i: "Standart giriş-çıkış başlığı; .h ile biter.",
        t: [[0, ["iostream"], "iostream C++ başlığıdır."]],
      },
    ],
    kaynaklar: [
      basvuru("language/main_function", "main fonksiyonu"),
      basvuru("language/history", "C’nin tarihi"),
    ],
  }),

  ders("k00-derleme", {
    neden:
      "“Derleme hatası” ile “bağlama hatası” farklı yerlerde çıkar. Adımları bilirsen iletinin hangi adımdan geldiğini anlar, doğru yere bakarsın.",
    nerede:
      "Her C programında; büyük projelerde derleme adımları ayrı dosyalar için ayrı çalışır.",
    hedefler: [
      "Dört adımı sırasıyla sayar.",
      "Derleme hatasını bağlama hatasından ayırır.",
      "Uyarının programı durdurmadığını bilir.",
    ],
    on: ["k00-c-nedir"],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum(
        "Dört adım",
        "Kaynak dosya önce önişlemciden geçer: # ile başlayan satırlar uygulanır. Sonra derleyici kodu makine koduna çevirir ve nesne dosyası oluşur. Bağlayıcı, nesne dosyalarını ve kitaplığı birleştirip çalıştırılabilir programı üretir. En sonda program çalışır.",
        undefined,
        undefined,
        tablo(
          ["Adım", "Girdi", "Çıktı", "Tipik hata"],
          [
            "Önişleme",
            "program.c",
            "Genişlemiş metin",
            "Başlık dosyası bulunamadı",
          ],
          ["Derleme", "Genişlemiş metin", "program.o", "Noktalı virgül eksik"],
          [
            "Bağlama",
            "program.o ve kitaplık",
            "Çalıştırılabilir dosya",
            "undefined symbol",
          ],
          ["Çalıştırma", "Program", "Ekrandaki sonuç", "Sıfıra bölme"],
        ),
      ),
      bolum(
        "Derlenmeyen program hiç çalışmaz",
        "C’de tek bir yazım hatası programın tamamını durdurur; ilk printf bile çalışmaz. Python da yazım hatası olan dosyayı çalıştırmaz, ama bilinmeyen bir adı ancak o satıra gelince fark eder. C derleyicisi bunu da baştan yakalar. Aşağıda noktalı virgül eksiktir.",
        r`
        #include <stdio.h>

        int main(void) {
            printf("Bu yazılmaz\n");
            int sayi = 5
            printf("%d\n", sayi);
            return 0;
        }
        `,
        undefined,
        { compileError: "expected ';'" },
      ),
    ],
    ayrinti: [
      bolum(
        "Kendi bilgisayarında derlemek",
        "GCC ya da Clang kuruluysa uçbirimde tek satır yeter: gcc -Wall -Wextra -std=c17 program.c -o program. -Wall ve -Wextra uyarıları açar, -std=c17 standardı seçer, -o sonucun adını verir. Uygulamadaki laboratuvar aynı uyarıları kendisi açar.",
      ),
      bolum(
        "Bağlama hatası",
        "Fonksiyonu bildirip gövdesini yazmazsan derleyici ses çıkarmaz: gövdenin başka bir dosyada olduğunu varsayar. Bağlayıcı onu hiçbir yerde bulamayınca undefined symbol der. GCC aynı durumda undefined reference yazar.",
        r`
        #include <stdio.h>

        int topla(int a, int b);

        int main(void) {
            printf("%d\n", topla(2, 3));
            return 0;
        }
        `,
        undefined,
        { compileError: "undefined symbol: topla" },
      ),
      bolum(
        "Uyarı ile hata farklıdır",
        "Uyarı alan program derlenir ve çalışır. Yine de uyarılar çoğu kez gerçek bir yanlışı gösterir. Burada karşılaştırma yerine atama yazılmıştır.",
        r`
        int n = 3;
        if (n = 5) {
            printf("n %d oldu\n", n);
        }
        `,
        "n 5 oldu",
        { uyari: "using the result of an assignment as a condition" },
      ),
    ],
    terimler: [
      ["kaynak dosya", "source file", "Senin yazdığın .c dosyası."],
      [
        "nesne dosyası",
        "object file",
        "Derlenmiş ama henüz bağlanmamış parça; .o ya da .obj.",
      ],
      [
        "bağlayıcı",
        "linker",
        "Nesne dosyalarını ve kitaplığı tek programda birleştiren araç.",
      ],
      [
        "uyarı",
        "warning",
        "Programı durdurmayan ama kuşkulu yeri gösteren ileti.",
      ],
    ],
    hatalar: [
      [
        "Uyarıları okumadan geçmek",
        "Program çalıştığı için sorun yok sanılır.",
        "Uyarı çıkmayana kadar düzelt; çoğu gerçek hatadır.",
      ],
      [
        "Kodu değiştirip yeniden derlememek",
        "Çalışan program eski koddan üretilmiştir.",
        "Her değişiklikten sonra derle. Laboratuvarda “Çalıştır” bunu kendisi yapar.",
      ],
      [
        "undefined symbol iletisinde yazım hatası aramak",
        "Bu ileti bağlayıcıdan gelir; çoğu kez satır numarası yoktur.",
        "Gövdesi yazılmamış ya da adı farklı yazılmış fonksiyonu bul.",
      ],
    ],
    gercek: [
      "Büyük bir projede yalnız değişen dosya derlenir, sonra hepsi yeniden bağlanır; böylece dakikalar kazanılır.",
      "Şirketler derlemeyi -Werror ile yapar: tek uyarı bile sürümü durdurur.",
    ],
    kavram: [
      {
        s: "“undefined symbol: topla” iletisi hangi adımda çıkar?",
        d: "Bağlama",
        y: {
          Derleme: "Derleyici yalnız bildirimi görür ve kabul eder.",
          Çalıştırma: "Program hiç oluşmadığı için çalışamaz.",
        },
        n: "Bağlayıcı fonksiyonun gövdesini arar ve bulamaz.",
        i: "Gövdeyi kim arar?",
      },
      {
        s: "Uyarı veren ama hatası olmayan program için hangisi doğru?",
        d: "Derlenir ve çalışır",
        y: {
          Derlenmez: "Derlemeyi yalnız hata durdurur.",
          "Kesinlikle doğru sonuç verir":
            "Uyarı, sonucun yanlış olabileceğini söyler.",
        },
        n: "Uyarı durdurmaz ama dikkat ister.",
        i: "Atama yazılan if örneği çalışmış mıydı?",
      },
      {
        s: "#include satırını hangi adım uygular?",
        d: "Önişleme",
        y: {
          Bağlama: "Bağlayıcı kaynak metni görmez.",
          Çalıştırma: "Program çalışırken # satırları artık yoktur.",
        },
        n: "# ile başlayan satırlar önişlemcinindir.",
        i: "Tablonun ilk satırı.",
      },
    ],
    cikti: [
      (z) => {
        const a = int(z, 2, 6);
        return {
          k: r`
          int n = ${a};
          if (n == ${a + 1}) {
              printf("eşit\n");
          }
          printf("%d\n", n);
          `,
          c: `${a}`,
          n: "== karşılaştırır, n’yi değiştirmez.",
          i: "Koşul doğru mu?",
          t: [[`eşit\n${a}`, `n ${a}; ${a + 1} ile eşit değil.`]],
        };
      },
      {
        k: r`
        int n = 0;
        if (n = 7) {
            printf("%d\n", n);
        }
        `,
        c: "7",
        n: "= atama yapar; atamanın değeri 7 olduğu için koşul doğru sayılır.",
        i: "= ile == farkı.",
        t: [["0", "Koşulun içindeki = n’yi 7 yaptı."]],
      },
      {
        k: r`
        #include <stdio.h>
        #define SINIR 3

        int main(void) {
            printf("%d\n", SINIR + 1);
            return 0;
        }
        `,
        c: "4",
        n: "Önişlemci SINIR yerine 3 yazar, derleyici 3 + 1 görür.",
        i: "SINIR’ın yerine sayıyı koy.",
      },
    ],
    bosluk: [
      {
        s: "Eksik noktalama işaretini koy.",
        k: r`
        int sayi = 5___
        printf("%d\n", sayi);
        `,
        a: [[";"]],
        c: "5",
        n: "Her bildirim ve komut noktalı virgülle biter.",
        i: "Satır sonu işareti.",
        t: [[0, [":", ","], "Komutu bitiren işaret ; olmalı."]],
      },
      {
        s: "Karşılaştırma işlecini yaz.",
        k: r`
        int n = 5;
        if (n ___ 5) {
            printf("evet\n");
        }
        `,
        a: [["=="]],
        c: "evet",
        n: "Eşitlik sorusu == ile yazılır.",
        i: "Bir tane yetmez.",
        t: [[0, ["="], "= atamadır; derleyici de uyarır."]],
      },
      {
        s: "Sabiti önişlemciyle tanımla.",
        k: r`
        #include <stdio.h>
        #___ GUN 7

        int main(void) {
            printf("%d\n", GUN * 2);
            return 0;
        }
        `,
        a: [["define"]],
        c: "14",
        n: "#define bir ada metin karşılığı verir.",
        i: "İngilizce “tanımla”.",
      },
    ],
    kaynaklar: [
      basvuru("language/translation_phases", "Çeviri aşamaları"),
      basvuru("preprocessor", "Önişlemci"),
    ],
  }),
);
