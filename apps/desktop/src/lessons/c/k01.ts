/** K01 İlk program: main ve printf, biçim belirteçleri, hata okuma. */
import { basvuru, bolum, ders, dersler, int, pick, r, tablo } from "./ortak.ts";

export const LESSONS = dersler(
  ders("k01-ilk-program", {
    neden:
      "Bir programın en küçük eksiksiz hâlini satır satır bilirsen sonraki her örneği okuyabilirsin.",
    nerede: "Her C dosyasının başında ve sonunda.",
    hedefler: [
      "#include, main, printf ve return satırlarının görevini açıklar.",
      "Metne satır sonu ekler.",
      "Yorum yazar.",
    ],
    on: ["k00-derleme"],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum(
        "Satır satır",
        [
          "#include <stdio.h> ekrana yazma fonksiyonunun bildirimini getirir. int main(void) programın başlangıcıdır; int, sonunda bir sayı döndüreceğini, void hiçbir şey almadığını söyler. Süslü ayraçlar gövdeyi sınırlar.",
          "printf metni ekrana yazar. return 0 işletim sistemine “sorunsuz bitti” der. Her komut noktalı virgülle biter.",
        ],
        r`
        #include <stdio.h>

        int main(void) {
            printf("Merhaba, dünya!\n");
            return 0;
        }
        `,
        "Merhaba, dünya!",
      ),
      bolum(
        "Satır sonu: \\n",
        'printf kendiliğinden alt satıra geçmez. Alt satıra geçmek istediğin yere \\n yazarsın. Ters bölüyle başlayan bu ikililere kaçış dizisi denir: \\t sekme, \\" çift tırnak, \\\\ ters bölü yazar.',
        r`
        printf("bir ");
        printf("iki\n");
        printf("Ad:\tAda\n");
        printf("\"tırnak\" ve \\ işareti\n");
        `,
        `
        bir iki
        Ad:	Ada
        "tırnak" ve \\ işareti
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Yorum yazmak",
        "// satırın sonuna kadar, /* ile */ arası birden çok satırı kapsar. Derleyici yorumları atlar. Yorum, kodun ne yaptığını değil neden öyle yaptığını anlatır.",
        r`
        // Genel KDV oranı 2023 yılında %18’den %20’ye çıktı
        printf("%d\n", 20);
        /* Bu satır
           geçici olarak kapalı:
        printf("deneme\n"); */
        `,
        "20",
      ),
      bolum(
        "puts: metin ve satır sonu",
        "Yalnız metin yazacaksan puts kısadır ve satır sonunu kendisi ekler. Değer yazdırmak için printf gerekir.",
        r`
        puts("Birinci satır");
        puts("İkinci satır");
        `,
        "Birinci satır\nİkinci satır",
      ),
      bolum(
        "return değeri nereye gider?",
        "main’in döndürdüğü sayı programı başlatan yere ulaşır. 0 başarı, başka bir sayı sorun demektir. Betikler ve kurulum araçları bu sayıya bakarak devam eder ya da durur.",
      ),
    ],
    terimler: [
      [
        "başlık dosyası",
        "header file",
        "Fonksiyonların bildirimlerini taşıyan .h dosyası.",
      ],
      [
        "kaçış dizisi",
        "escape sequence",
        "Ters bölüyle yazılan özel karakter: \\n, \\t.",
      ],
      [
        "çıkış kodu",
        "exit code",
        "main’in döndürdüğü sayı; 0 başarı demektir.",
      ],
      ["yorum", "comment", "Derleyicinin atladığı açıklama."],
    ],
    hatalar: [
      [
        "#include <stdio.h> satırını unutmak",
        "Derleyici printf’i tanımaz.",
        "Dosyanın en üstüne başlığı ekle.",
      ],
      [
        "\\n yerine /n yazmak",
        "Eğik çizgi sıradan bir karakterdir; ekranda /n görünür.",
        "Ters bölü kullan: \\n.",
      ],
      [
        "Noktalı virgülü unutmak",
        "Derleyici iki satırı tek satır gibi okur.",
        "Komutun sonuna ; koy; ileti çoğu kez bir alt satırı gösterir.",
      ],
    ],
    gercek: [
      "Komut satırı araçları sonucunu printf ile yazar, başarısını çıkış koduyla bildirir.",
      "Otomatik testler programı çalıştırıp çıkış kodu 0 mı diye bakar.",
    ],
    kavram: [
      {
        s: "main’in sonundaki return 0 ne anlama gelir?",
        d: "Program sorunsuz bitti",
        y: {
          "Ekrana 0 yaz": "Ekrana yazan printf’tir.",
          "Programı başa sar": "return bitirir, tekrar başlatmaz.",
        },
        n: "0 başarı kodudur.",
        i: "Bu sayı kime ulaşır?",
      },
      {
        s: "Ekrana ters bölü işareti yazdırmak için metne ne konur?",
        d: "\\\\",
        y: {
          "\\": "Tek ters bölü, sonraki karakterle birlikte kaçış dizisi sayılır.",
          "//": "Metnin içinde iki eğik çizgi olur; dışında yorum başlatır.",
        },
        n: "İki ters bölü ekranda bir tane görünür.",
        i: "Kaçış dizilerini hatırla.",
      },
      {
        s: "puts ile printf arasındaki fark nedir?",
        d: "puts satır sonunu kendisi ekler",
        y: {
          "puts yalnız sayı yazar": "puts metin alır.",
          "Fark yoktur": "printf \\n yazılmadıkça alt satıra geçmez.",
        },
        n: "puts metin ve satır sonu yazar.",
        i: "puts örneğinde \\n var mı?",
      },
    ],
    cikti: [
      {
        k: r`
        printf("a");
        printf("b\n");
        printf("c\n");
        `,
        c: "ab\nc",
        n: "İlk printf’te \\n olmadığı için b aynı satıra yazılır.",
        i: "Alt satıra ne zaman geçilir?",
        t: [["a\nb\nc", "printf kendiliğinden alt satıra geçmez."]],
      },
      (z) => {
        const [a, b] = [
          pick(z, ["Ada", "Can", "Ece"]),
          pick(z, ["mavi", "yeşil", "sarı"]),
        ];
        return {
          k: r`
          printf("${a}\n");
          // printf("gizli\n");
          printf("${b}\n");
          `,
          c: `${a}\n${b}`,
          n: "// ile başlayan satır çalışmaz.",
          i: "Hangi satır yorum?",
          t: [[`${a}\ngizli\n${b}`, "Ortadaki satır yorumdur."]],
        };
      },
      {
        k: r`
        puts("üst");
        printf("alt\n");
        puts("son");
        `,
        c: "üst\nalt\nson",
        n: "puts satır sonunu ekler, printf’e \\n yazılmıştır.",
        i: "Her satır ayrı mı biter?",
      },
    ],
    bosluk: [
      {
        s: "İki sözcüğün alt alta yazılması için kaçış dizisini ekle.",
        k: r`printf("üst___alt\n");`,
        a: [["\\n"]],
        c: "üst\nalt",
        n: "\\n metnin ortasında da alt satıra geçirir.",
        i: "Satır sonu dizisi.",
        t: [[0, ["/n"], "Eğik çizgi değil, ters bölü gerekir."]],
      },
      {
        s: "Metni satır sonuyla yazan kısa fonksiyonu yaz.",
        k: r`
        ___("bir");
        ___("iki");
        `,
        a: [["puts"], ["puts"]],
        c: "bir\niki",
        n: "puts her metinden sonra alt satıra geçer.",
        i: "Dört harfli, “put string”.",
        t: [[0, ["printf"], "printf alt satıra geçmez; sözcükler birleşir."]],
      },
      {
        s: "Ortadaki satırı yoruma çevir.",
        k: r`
        printf("A\n");
        ___ printf("B\n");
        printf("C\n");
        `,
        a: [["//"]],
        c: "A\nC",
        n: "// satırın geri kalanını yorum yapar.",
        i: "İki işaret.",
        t: [[0, ["#"], "# Python’da yorumdur; C’de önişlemciye aittir."]],
      },
    ],
    kaynaklar: [
      basvuru("io/fprintf", "printf"),
      basvuru("io/puts", "puts"),
      basvuru("language/escape", "Kaçış dizileri"),
    ],
  }),

  ders("k01-bicim-belirtecleri", {
    neden:
      "printf, metnin içine değer yerleştirir. Yanlış belirteç yazarsan ekranda anlamsız sayılar görürsün.",
    nerede: "Fatura, tablo, kayıt dosyası, hata ayıklama satırı.",
    hedefler: [
      "%d, %f, %s ve %c arasında doğru seçimi yapar.",
      "Ondalık basamak sayısını ayarlar.",
      "Sütunları genişlikle hizalar.",
    ],
    on: ["k01-ilk-program"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "Belirteç ile değer eşleşir",
        "printf metinde % gördüğünde virgülden sonraki sıradaki değeri oraya yazar. Belirteç değerin türünü söyler: %d tam sayı, %f ondalıklı sayı, %s metin, %c tek karakter.",
        r`
        printf("%s %d yaşında, notu %c\n", "Ada", 19, 'A');
        printf("%d + %d = %d\n", 2, 3, 2 + 3);
        `,
        "Ada 19 yaşında, notu A\n2 + 3 = 5",
      ),
      bolum(
        "Ondalık basamak",
        "%f altı basamak yazar. %.2f iki basamağa yuvarlar; sayının kendisi değişmez, yalnız yazılışı değişir.",
        r`
        double fiyat = 49.9;
        printf("%f\n", fiyat);
        printf("%.2f TL\n", fiyat);
        printf("%.0f\n", 2.6);
        `,
        "49.900000\n49.90 TL\n3",
      ),
    ],
    ayrinti: [
      bolum(
        "Genişlik ve hizalama",
        "%5d en az beş karakterlik yer ayırır ve sayıyı sağa yaslar. Eksi işareti sola yaslar. %05d boşluk yerine sıfır koyar.",
        r`
        printf("[%5d]\n", 42);
        printf("[%-5d]\n", 42);
        printf("[%05d]\n", 42);
        printf("%-8s%6.2f\n", "kalem", 12.5);
        `,
        "[   42]\n[42   ]\n[00042]\nkalem    12.50",
      ),
      bolum(
        "Sık kullanılan belirteçler",
        "Yüzde işaretinin kendisini yazmak için %% kullanılır.",
        r`
        printf("%x %X %o\n", 255, 255, 8);
        printf("%%%d indirim\n", 20);
        `,
        "ff FF 10\n%20 indirim",
        tablo(
          ["Belirteç", "Tür", "Örnek"],
          ["%d", "int", "-7"],
          ["%u", "unsigned int", "7"],
          ["%ld", "long", "3000000000 gibi büyük sayılar (long 64 bit ise)"],
          ["%zu", "size_t", "sizeof ve strlen sonucu"],
          ["%f", "double", "3.140000"],
          ["%c", "karakter", "A"],
          ["%s", "metin", "Ada"],
          ["%x", "unsigned int", "Onaltılık: ff"],
          ["%p", "adres", "İşaretçinin değeri; (void *) ile verilir"],
        ),
      ),
      bolum(
        "Belirteç yanlışsa",
        "Derleyici uyarır ama program çalışır. printf değeri yanlış türde okur ve sonuç güvenilmez olur. Doğrusu, belirteci türe uydurmaktır.",
        r`
        double oran = 3.5;
        printf("%.1f\n", oran);      // doğru
        printf("%d\n", (int)oran);   // bilerek tam sayıya çevir
        `,
        "3.5\n3",
      ),
    ],
    terimler: [
      [
        "biçim metni",
        "format string",
        "printf’in ilk değeri; belirteçleri taşır.",
      ],
      [
        "biçim belirteci",
        "format specifier",
        "Değerin nasıl yazılacağını söyleyen % ikilisi.",
      ],
      [
        "alan genişliği",
        "field width",
        "Değere ayrılan en az karakter sayısı.",
      ],
    ],
    hatalar: [
      [
        "double değeri %d ile yazmak",
        "printf int bekler, bellekteki baytları yanlış okur.",
        "%f ya da %.2f kullan.",
      ],
      [
        "Değerden fazla belirteç yazmak",
        "Karşılığı olmayan belirtecin davranışı tanımsızdır; çoğu kez ilgisiz bir değer yazılır.",
        "Belirteç ve değer sayısını eşitle.",
      ],
      [
        "Metin için %c kullanmak",
        "%c tek karakter ister.",
        "Metinde %s, tek karakterde %c yaz.",
      ],
    ],
    gercek: [
      "Market fişinde ürün adı sola, fiyat sağa yaslanır: %-20s%8.2f.",
      "Kayıt dosyasındaki saat 09:05:03 biçiminde yazılır: %02d:%02d:%02d.",
    ],
    kavram: [
      {
        s: "Bir ürünün fiyatı (double) iki basamakla nasıl yazılır?",
        d: "%.2f",
        y: {
          "%d": "%d tam sayı içindir.",
          "%2f": "Bu, genişlik verir; basamak sayısı için nokta gerekir.",
        },
        n: "Noktadan sonraki sayı basamak sayısıdır.",
        i: "Nokta nerede durur?",
      },
      {
        s: "printf(\"%s\", 'A') neden yanlıştır?",
        d: "%s metin ister, 'A' tek karakterdir",
        y: {
          "Tırnaklar ters":
            "Tek tırnak karakter için doğrudur; belirteç yanlıştır.",
          "Virgül fazla": "Değer virgülle ayrılır.",
        },
        n: "Tek karakter %c ile yazılır.",
        i: "Belirteç hangi türü bekliyor?",
      },
      {
        s: "strlen’in sonucu (size_t) hangi belirteçle yazılır?",
        d: "%zu",
        y: {
          "%d": "%d int içindir; size_t daha büyük olabilir.",
          "%s": "strlen metin değil sayı döndürür.",
        },
        n: "size_t’nin belirteci %zu’dur.",
        i: "Tabloda size_t satırını bul.",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [int(z, 10, 99), int(z, 1, 9)];
        return {
          k: r`
          printf("%d/%02d\n", ${a}, ${b});
          `,
          c: `${a}/0${b}`,
          n: "%02d iki basamak ayırır ve boşluğu sıfırla doldurur.",
          i: "Kaç karakter yer ayrılıyor?",
          t: [[`${a}/${b}`, "Tek basamaklı sayının önüne 0 gelir."]],
        };
      },
      (z) => {
        const a = int(z, 1, 8);
        return {
          k: r`
          double x = ${a}.256;
          printf("%.1f\n", x);
          `,
          c: `${a}.3`,
          n: "Bir basamağa yuvarlanır.",
          i: "İkinci basamak 5, sonrası 6; yukarı yuvarlanır.",
          t: [
            [`${a}.2`, "Kesilmez, yuvarlanır."],
            [`${a}.256000`, "%.1f tek basamak yazar."],
          ],
        };
      },
      {
        k: r`
        printf("[%4s]\n", "ev");
        printf("[%-4s]\n", "ev");
        `,
        c: "[  ev]\n[ev  ]",
        n: "Genişlik sağa, eksi işareti sola yaslar.",
        i: "Dört karakterlik yerde iki harf.",
        t: [
          [
            "[ev  ]\n[  ev]",
            "Eksi işareti sola yaslar; ikinci satır sola yaslı olan.",
          ],
        ],
      },
    ],
    bosluk: [
      {
        s: "Ad, yaş ve notu yazdır.",
        k: r`printf("___ ___ ___\n", "Can", 20, 'B');`,
        a: [["%s"], ["%d"], ["%c"]],
        c: "Can 20 B",
        n: "Metin, tam sayı ve karakter sırayla eşleşir.",
        i: "Değerlerin türüne bak.",
        t: [[0, ["%c"], '"Can" tek karakter değil, metindir.']],
      },
      {
        s: "Fiyatı iki ondalık basamakla yaz.",
        k: r`
        double fiyat = 7.5;
        printf("___ TL\n", fiyat);
        `,
        a: [["%.2f"]],
        c: "7.50 TL",
        n: "%.2f iki basamak yazar.",
        i: "Nokta, basamak sayısı, tür harfi.",
        t: [[0, ["%f"], "%f altı basamak yazar."]],
      },
      {
        s: "Ekrana yüzde işareti yazdır.",
        k: r`printf("%d___\n", 50);`,
        a: [["%%"]],
        c: "50%",
        n: "%% ekranda tek yüzde işareti olur.",
        i: "İşareti iki kez yaz.",
        t: [[0, ["%"], "Tek % yeni bir belirteç başlatır."]],
      },
    ],
    kaynaklar: [basvuru("io/fprintf", "Biçim belirteçleri")],
  }),

  ders("k01-hata-okuma", {
    neden:
      "C derleyicisi hatayı satır ve sütunla söyler. İletiyi okumayı bilen kişi dakikalarca kod taramaz.",
    nerede: "Derlemenin başarısız olduğu her an.",
    hedefler: [
      "İletiden satırı, türü ve nedeni ayırır.",
      "İlk hatadan başlar.",
      "Çalışma sırasında duran programı derleme hatasından ayırır.",
    ],
    on: ["k01-bicim-belirtecleri"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum(
        "İletinin parçaları",
        "program.c:5:17: error: expected ';' at end of declaration. Sırasıyla dosya, satır, sütun, tür ve açıklama. Laboratuvar aynı iletiyi Türkçe açıklar, özgün metni de altında gösterir.",
        r`
        #include <stdio.h>

        int main(void) {
            int toplam = 0
            printf("%d\n", toplam);
            return 0;
        }
        `,
        undefined,
        { compileError: "expected ';' at end of declaration" },
      ),
      bolum(
        "İlk hatadan başla",
        "Tek bir eksik işaret ardından gelen satırları da bozar ve derleyici on hata yazabilir. En üsttekini düzelt, yeniden derle; ötekilerin çoğu kaybolur. Aşağıda değişken hiç bildirilmemiştir.",
        r`
        #include <stdio.h>

        int main(void) {
            sayac = 1;
            printf("%d\n", sayac);
            return 0;
        }
        `,
        undefined,
        { compileError: "use of undeclared identifier 'sayac'" },
      ),
    ],
    ayrinti: [
      bolum(
        "Çalışırken durmak",
        "Derleme başarılıdır ama program bir satırda durur. Buradaki laboratuvar sıfıra bölmeyi ve dizi dışına çıkmayı yakalayıp satırını gösterir. Kendi bilgisayarındaki derleyici çoğu kez hiçbir şey söylemez; yanlış sonuç üretebilir.",
        r`
        #include <stdio.h>

        int main(void) {
            int kisi = 0;
            printf("Hesap başlıyor\n");
            printf("%d\n", 100 / kisi);
            return 0;
        }
        `,
        "Hesap başlıyor",
        { tuzak: ["sifiraBolme", 6] },
      ),
      bolum(
        "Sık görülen iletiler",
        "İletinin tamamını değil, anahtar sözcüğünü ara.",
        undefined,
        undefined,
        tablo(
          ["İleti", "Türkçesi", "İlk bakılacak yer"],
          [
            "expected ';'",
            "Noktalı virgül eksik",
            "Gösterilen satırın ve bir üstünün sonu",
          ],
          [
            "use of undeclared identifier",
            "Bu ad tanımlı değil",
            "Yazım ve bildirim",
          ],
          [
            "call to undeclared library function",
            "Fonksiyon bilinmiyor",
            "Eksik #include",
          ],
          [
            "format specifies type",
            "Belirteç türe uymuyor",
            "printf ya da scanf metni",
          ],
          ["undefined symbol", "Gövde bulunamadı", "Yazılmamış fonksiyon"],
        ),
      ),
      bolum(
        "Yarıya bölerek arama",
        "Yanlış sonucun nereden geldiğini bilmiyorsan ara değerleri yazdır. Ortadaki değer doğruysa hata aşağıda, yanlışsa yukarıdadır. Her adımda aranacak bölüm yarıya iner.",
        r`
        int adet = 3;
        double fiyat = 12.5;
        double ara = adet * fiyat;
        printf("ara = %.2f\n", ara);   // geçici denetim satırı
        double son = ara * 1.20;
        printf("%.2f\n", son);
        `,
        "ara = 37.50\n45.00",
      ),
    ],
    terimler: [
      [
        "derleme hatası",
        "compile error",
        "Kurala uymayan kod; program oluşmaz.",
      ],
      [
        "çalışma zamanı hatası",
        "run-time error",
        "Program çalışırken çıkan sorun.",
      ],
      ["mantık hatası", "logic error", "Program çalışır ama sonuç yanlıştır."],
    ],
    hatalar: [
      [
        "Son hatadan başlamak",
        "Alttaki hatalar çoğu kez üsttekinin sonucudur.",
        "İlk iletiyi düzelt ve yeniden derle.",
      ],
      [
        "Yalnız gösterilen satıra bakmak",
        "Eksik ; bir sonraki satırda fark edilebilir.",
        "Bir üst satırın sonunu da denetle.",
      ],
      [
        "Uyarıyı kapatmak için kodu rastgele değiştirmek",
        "Neden anlaşılmadan yapılan değişiklik yeni hata üretir.",
        "Önce iletinin ne istediğini çevir.",
      ],
    ],
    gercek: [
      "Ekip arkadaşına “çalışmıyor” demek yerine iletinin ilk satırını gönderirsen yanıt birkaç dakikada gelir.",
      "Sürüm sunucusu derleme hatasında dosya ve satırı kayda yazar; sorumlu kişi oradan başlar.",
    ],
    kavram: [
      {
        s: "Derleyici sekiz hata yazdı. Nereden başlarsın?",
        d: "En üstteki hatadan",
        y: {
          "En alttakinden": "Alttakiler çoğu kez ilkinin sonucudur.",
          "Hepsini birden düzeltirim":
            "Birçoğu gerçek değildir; ilk düzeltmeyle kaybolur.",
        },
        n: "İlk hata düzelince ötekilerin çoğu gider.",
        i: "Hatalar birbirini tetikler.",
      },
      {
        s: "program.c:12:5: error satırındaki 12 nedir?",
        d: "Satır numarası",
        y: {
          "Hata sayısı": "Hata sayısı en sonda yazılır.",
          "Sütun numarası": "Sütun ikinci sayıdır: 5.",
        },
        n: "Dosya, satır, sütun sırasıyla yazılır.",
        i: "Dosya adından sonraki ilk sayı.",
      },
      {
        s: "Program derlendi, çalıştı ama ortalamayı yanlış yazdı. Bu ne tür hatadır?",
        d: "Mantık hatası",
        y: {
          "Derleme hatası": "Program derlendi.",
          "Bağlama hatası": "Bağlanmasaydı çalışmazdı.",
        },
        n: "Kurallara uyan ama yanlış hesap yapan kod mantık hatası taşır.",
        i: "Derleyici bir şey söyledi mi?",
      },
    ],
    cikti: [
      (z) => {
        const a = int(z, 2, 9);
        return {
          k: r`
          int a = ${a};
          printf("a = %d\n", a);
          a = a * a;
          printf("a = %d\n", a);
          `,
          c: `a = ${a}\na = ${a * a}`,
          n: "Denetim satırı değişmeden önceki ve sonraki değeri gösterir.",
          i: "İkinci yazdırmadan önce a ne oldu?",
          t: [[`a = ${a}\na = ${a}`, "Aradaki satır a’yı değiştirir."]],
        };
      },
      {
        k: r`
        int n = 10;
        if (n > 5)
            printf("büyük\n");
            printf("bitti\n");
        `,
        c: "büyük\nbitti",
        n: "Koşul doğru olduğu için ikisi de yazılır; ikinci satır zaten koşula bağlı değildir.",
        i: "Süslü ayraç yoksa if yalnız bir komutu kapsar.",
      },
      {
        k: r`
        int n = 2;
        if (n > 5)
            printf("büyük\n");
            printf("bitti\n");
        `,
        c: "bitti",
        n: "Girinti yanıltıcıdır: ikinci printf if’in dışındadır.",
        i: "C girintiye bakmaz.",
        t: [["", "İkinci satır koşula bağlı değildir, hep çalışır."]],
      },
    ],
    bosluk: [
      {
        s: "Derleyici “use of undeclared identifier 'yas'” dedi. Bildirimi tamamla.",
        k: r`
        ___ yas = 20;
        printf("%d\n", yas);
        `,
        a: [["int"]],
        c: "20",
        n: "Değişken türüyle birlikte bildirilir.",
        i: "Tam sayı türü.",
      },
      {
        s: "“expected ')'” iletisini gider.",
        k: r`printf("%d\n", (2 + 3___ * 4);`,
        a: [[")"]],
        c: "20",
        n: "Açılan her ayraç kapanır.",
        i: "Hangi ayraç açık kaldı?",
      },
      {
        s: "Ara değeri tek ondalık basamakla yazan belirteci ekle.",
        k: r`
        double ara = 2.5 * 4;
        printf("ara = ___\n", ara);
        `,
        a: [["%.1f"]],
        c: "ara = 10.0",
        n: "double için %f kullanılır; .1 tek basamak yazar.",
        i: "Tek ondalık basamak isteniyor.",
        t: [[0, ["%d"], "ara double türünde."]],
      },
    ],
    kaynaklar: [
      basvuru("language/basic_concepts", "Temel kavramlar"),
      basvuru("language/behavior", "Tanımsız davranış"),
    ],
  }),
);
