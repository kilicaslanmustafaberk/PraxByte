/** K02 Değerler: değişken, tam sayı türleri, ondalık ve char, işlemler, scanf. */
import { basvuru, bolum, ders, dersler, int, pick, r } from "./ortak.ts";

export const LESSONS = dersler(
  ders("k02-degiskenler", {
    neden:
      "Program, değerleri adlarıyla tutar. C’de adın yanında tür de yazılır; derleyici bellekte ne kadar yer gerektiğini bundan bilir.",
    nerede: "Her programda: puan, fiyat, sayaç, ayar.",
    hedefler: [
      "Değişken bildirir ve ilk değer verir.",
      "Değeri günceller.",
      "const ile değişmez değer tanımlar.",
    ],
    on: ["k01-hata-okuma"],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum(
        "Tür, ad, değer",
        "int puan = 10; satırı bellekte bir tam sayılık yer ayırır, ona puan adını verir ve 10 yazar. Sonradan değer değiştirirken türü yeniden yazmazsın.",
        r`
        int puan = 10;
        printf("%d\n", puan);
        puan = 25;
        puan = puan + 5;
        printf("%d\n", puan);
        `,
        "10\n30",
      ),
      bolum(
        "İlk değeri olmayan değişken",
        "C, yerel değişkeni kendiliğinden sıfırlamaz. İlk değer vermezsen orada daha önce ne kaldıysa o durur; sonuç her çalıştırmada değişebilir. Bu yüzden bildirirken değer ver.",
        r`
        int toplam = 0;   // sayaç ve toplamlar 0 ile başlar
        toplam += 4;
        toplam += 6;
        printf("%d\n", toplam);
        `,
        "10",
      ),
    ],
    ayrinti: [
      bolum(
        "const: değişmeyecek değer",
        "Değişmesini istemediğin değere const eklersin. Yanlışlıkla değiştirmeye çalışırsan derleyici engeller.",
        r`
        #include <stdio.h>

        int main(void) {
            const int GUN = 7;
            GUN = 8;
            printf("%d\n", GUN);
            return 0;
        }
        `,
        undefined,
        {
          compileError:
            "cannot assign to variable 'GUN' with const-qualified type",
        },
      ),
      bolum(
        "Ad kuralları",
        "Harf, rakam ve alt çizgi kullanılır; rakamla başlayamaz; büyük küçük harf farklıdır. Türkçe harf kullanma: her derleyici kabul etmez. Birden çok sözcüğü alt çizgiyle ayırmak C’de yaygındır: toplam_tutar.",
      ),
      bolum(
        "Aynı satırda birden çok değişken",
        "Aynı türden değişkenler virgülle birlikte bildirilebilir. Her birine ilk değerini ayrı verirsin.",
        r`
        int en = 4, boy = 3;
        int alan = en * boy;
        printf("%d x %d = %d\n", en, boy, alan);
        `,
        "4 x 3 = 12",
      ),
    ],
    terimler: [
      ["değişken", "variable", "Türü ve adı olan bellek yeri."],
      ["bildirim", "declaration", "Adın ve türün derleyiciye tanıtılması."],
      [
        "ilk değer verme",
        "initialization",
        "Değişken oluşurken içine değer konması.",
      ],
      ["sabit", "constant", "Program boyunca değişmeyen değer."],
    ],
    hatalar: [
      [
        "İlk değer vermeden kullanmak",
        "Bellekte kalan rastgele değer okunur.",
        "Bildirirken değer ver; sayaçlara 0 yaz.",
      ],
      [
        "Aynı değişkeni iki kez bildirmek",
        "int x = 1; ardından int x = 2; yeni bir bildirimdir.",
        "İkinci satırda türü yazma: x = 2;",
      ],
      [
        "Kullandıktan sonra bildirmek",
        "Derleyici yukarıdan aşağı okur.",
        "Bildirimi ilk kullanımdan önceye al.",
      ],
    ],
    gercek: [
      "Bir oyunda can, puan ve seviye ayrı int değişkenlerdir.",
      "KDV oranı const tutulur; hesap satırlarında yanlışlıkla değişmez.",
    ],
    kavram: [
      {
        s: "int x; satırından hemen sonra x’in değeri nedir?",
        d: "Belirsizdir",
        y: {
          "0": "Yerel değişken kendiliğinden sıfırlanmaz.",
          NULL: "NULL adresler içindir.",
        },
        n: "İlk değer verilmeyen yerel değişkenin değeri belirsizdir.",
        i: "C sıfırlar mı?",
      },
      {
        s: "Hangisi geçerli bir değişken adıdır?",
        d: "toplam_2",
        y: {
          "2toplam": "Ad rakamla başlayamaz.",
          "toplam-2": "- çıkarma işlemidir.",
        },
        n: "Harfle başlar, harf, rakam ve alt çizgi içerir.",
        i: "İlk karaktere bak.",
      },
      {
        s: "const ne sağlar?",
        d: "Değer sonradan değiştirilemez",
        y: {
          "Değişken daha hızlı olur": "Amaç hız değil, korumadır.",
          "Değer dosyada saklanır": "Değişken program bitince yok olur.",
        },
        n: "Atama denemesi derleme hatası verir.",
        i: "GUN = 8; satırına ne oldu?",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [int(z, 2, 9), int(z, 2, 9)];
        return {
          k: r`
          int x = ${a};
          int y = x;
          x = x + ${b};
          printf("%d %d\n", x, y);
          `,
          c: `${a + b} ${a}`,
          n: "y, x’in o andaki değerini kopyalar; x sonradan değişince y değişmez.",
          i: "y’ye ne zaman değer verildi?",
          t: [[`${a + b} ${a + b}`, "y, x’e bağlı kalmaz; kopyadır."]],
        };
      },
      (z) => {
        const a = int(z, 3, 9);
        return {
          k: r`
          int n = ${a};
          n = n * 2;
          n = n - 1;
          printf("%d\n", n);
          `,
          c: `${a * 2 - 1}`,
          n: "Atamalar sırayla çalışır.",
          i: "Her satırdan sonra n’yi yaz.",
          t: [[`${a * 2}`, "Son satırda 1 çıkarılıyor."]],
        };
      },
      {
        k: r`
        int a = 1, b = 2;
        int gecici = a;
        a = b;
        b = gecici;
        printf("%d %d\n", a, b);
        `,
        c: "2 1",
        n: "Geçici değişken eski a’yı saklar; değerler yer değiştirir.",
        i: "a değişmeden önce nerede saklandı?",
        t: [["2 2", "Eski a gecici’de saklandığı için kaybolmaz."]],
      },
    ],
    bosluk: [
      {
        s: "Tam sayı değişkeni bildir ve değiştir.",
        k: r`
        ___ sayi = 8;
        ___ = sayi + 2;
        printf("%d\n", sayi);
        `,
        a: [["int"], ["sayi"]],
        c: "10",
        n: "Tür yalnız bildirimde yazılır.",
        i: "İkinci boşluk yeni değişken değil.",
        t: [
          [1, ["int sayi"], "Tür yeniden yazılırsa ikinci bir bildirim olur."],
        ],
      },
      {
        s: "Değerin değişmesini engelle.",
        k: r`
        ___ int AY = 12;
        printf("%d\n", AY);
        `,
        a: [["const"]],
        c: "12",
        n: "const, sonradan atamayı yasaklar.",
        i: "“constant” sözcüğünün kısası.",
      },
      {
        s: "Toplamı doğru başlat.",
        k: r`
        int toplam = ___;
        toplam = toplam + 15;
        printf("%d\n", toplam);
        `,
        a: [["0"]],
        c: "15",
        n: "Toplama başlamadan önce değer 0 olmalıdır.",
        i: "Toplamayı etkilemeyen sayı.",
      },
    ],
    kaynaklar: [
      basvuru("language/declarations", "Bildirimler"),
      basvuru("language/const", "const"),
    ],
  }),

  ders("k02-tamsayi-turleri", {
    neden:
      "Her tür belli sayıda bayt kaplar ve sınırı vardır. Sınırı aşan hesap yanlış sonuç verir; bu yüzden türü bilerek seçersin.",
    nerede:
      "Sayaçlar, dosya boyutları, süre, para (kuruş olarak), küçük kartlarda bellek tasarrufu.",
    hedefler: [
      "char, short, int, long ve long long boyutlarını sorgular.",
      "Taşmanın ne olduğunu açıklar.",
      "unsigned türün davranışını bilir.",
    ],
    on: ["k02-degiskenler"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Boyutu sormak: sizeof",
        "sizeof bir türün ya da değişkenin kaç bayt olduğunu verir. Standart yalnız en küçük boyutları belirler; int bugünkü bilgisayarlarda 4 bayttır. long Windows’ta 4, Linux’ta 8 bayttır.",
        r`
        printf("char %zu\n", sizeof(char));
        printf("short %zu\n", sizeof(short));
        printf("int %zu\n", sizeof(int));
        printf("long long %zu\n", sizeof(long long));
        `,
        "char 1\nshort 2\nint 4\nlong long 8",
      ),
      bolum(
        "Sınırlar",
        "Sınır değerleri limits.h içindedir. 4 baytlık int yaklaşık 2,1 milyara kadar sayar. Daha büyük sayı gerekiyorsa long long kullanılır ve değerin sonuna LL yazılır.",
        r`
        #include <limits.h>
        printf("%d\n", INT_MAX);
        long long nufus = 8000000000LL;
        printf("%lld\n", nufus);
        `,
        "2147483647\n8000000000",
      ),
    ],
    ayrinti: [
      bolum(
        "Taşma",
        "int sınırını aşan hesabın sonucu C’de tanımlı değildir: her şey olabilir. Bu laboratuvar taşmayı yakalar ve programı durdurur. Kendi bilgisayarında çoğu kez eksi bir sayı görürsün ve hata fark edilmez.",
        r`
        #include <limits.h>
        #include <stdio.h>

        int main(void) {
            int n = INT_MAX;
            n = n + 1;
            printf("%d\n", n);
            return 0;
        }
        `,
        undefined,
        { tuzak: ["tamsayiTasmasi", 6] },
      ),
      bolum(
        "unsigned: eksisiz sayı",
        "unsigned türler yalnız 0 ve artıları tutar. Sınırı geçince baştan başlar; bu davranış tanımlıdır. 0’dan 1 çıkarınca en büyük değer gelir ve döngülerde sık hata yapar.",
        r`
        unsigned int n = 0;
        n = n - 1;
        printf("%u\n", n);
        unsigned char k = 255;
        k++;
        printf("%d\n", k);
        `,
        "4294967295\n0",
      ),
      bolum(
        "Boyutu kesin türler",
        "stdint.h, boyutu adında yazan türler verir: int32_t, uint8_t. Dosya biçimi, ağ paketi ve donanım kaydı gibi yerlerde bunlar kullanılır.",
        r`
        #include <stdint.h>
        uint8_t parlaklik = 200;
        int32_t gelir = -150000;
        printf("%d %d %zu\n", parlaklik, (int)gelir, sizeof gelir);
        `,
        "200 -150000 4",
      ),
    ],
    terimler: [
      ["bayt", "byte", "8 bitlik bellek birimi; char bir bayttır."],
      ["taşma", "overflow", "Sonucun türün sınırına sığmaması."],
      [
        "işaretsiz tür",
        "unsigned type",
        "Yalnız sıfır ve artı değer tutan tür.",
      ],
      [
        "sabit genişlikli tür",
        "fixed-width type",
        "Boyutu adında yazan tür: int32_t.",
      ],
    ],
    hatalar: [
      [
        "Büyük çarpımı int ile yapmak",
        "Ara sonuç sınırı aşar; sonucu long long değişkene koymak yetmez.",
        "Çarpanlardan birini long long yap: (long long)a * b.",
      ],
      [
        "unsigned ile geriye saymak",
        "i >= 0 koşulu her zaman doğrudur, döngü bitmez.",
        "Geri sayımda int kullan ya da koşulu i > 0 kurup gövdede i - 1 yaz.",
      ],
      [
        "int’in her yerde 4 bayt olduğunu varsaymak",
        "Küçük kartlarda 2 bayttır.",
        "Boyut önemliyse int32_t gibi türleri kullan.",
      ],
    ],
    gercek: [
      "YouTube’un izlenme sayacı int sınırını aşınca 64 bit sayıya geçildi.",
      "Arduino Uno’da int 2 bayttır; 40.000 ms bekleme süresi unsigned long ile tutulur.",
    ],
    kavram: [
      {
        s: "3.000.000.000 sayısı (üç milyar) hangi türe güvenle sığar?",
        d: "long long",
        y: {
          int: "int en çok yaklaşık 2,1 milyar tutar.",
          short: "short en çok 32.767 tutar.",
        },
        n: "long long en az 64 bittir.",
        i: "INT_MAX değerini hatırla.",
      },
      {
        s: "unsigned int n = 0; n--; sonrasında n ne olur?",
        d: "En büyük unsigned değer",
        y: {
          "-1": "unsigned eksi değer tutamaz.",
          "0 kalır": "Çıkarma yapılır ve baştan sarar.",
        },
        n: "İşaretsiz türler sınırda başa sarar.",
        i: "Eksi olamıyorsa nereye gider?",
      },
      {
        s: "sizeof(int) neyi verir?",
        d: "int’in kaç bayt olduğunu",
        y: {
          "int’in en büyük değerini": "O değer INT_MAX’tır.",
          "Kaç basamaklı olduğunu": "Basamak değil bayt sayılır.",
        },
        n: "sizeof bayt sayısı verir.",
        i: "İlk örneğin çıktısı.",
      },
    ],
    cikti: [
      (z) => {
        const a = int(z, 1, 9);
        return {
          k: r`
          unsigned char n = 250;
          n = n + ${a + 5};
          printf("%d\n", n);
          `,
          c: `${(250 + a + 5) % 256}`,
          n: "unsigned char 0–255 arasıdır; 256’da başa döner.",
          i: "Toplamdan 256 çıkar.",
          t: [[`${255 + a}`, "Bu değer bir bayta sığmaz."]],
        };
      },
      {
        k: r`
        printf("%zu %zu\n", sizeof(char), sizeof(long long));
        `,
        c: "1 8",
        n: "char 1, long long 8 bayttır.",
        i: "Boyut örneğine bak.",
      },
      {
        k: r`
        int saniye = 3;
        long long ns = saniye * 1000000000LL;
        printf("%lld\n", ns);
        `,
        c: "3000000000",
        n: "LL sayesinde çarpma 64 bitte yapılır.",
        i: "Çarpanlardan biri long long.",
      },
    ],
    bosluk: [
      {
        s: "Dünya nüfusunu tutacak türü seç.",
        k: r`
        ___ nufus = 8100000000LL;
        printf("%lld\n", nufus);
        `,
        a: [["long long", "long long int"]],
        c: "8100000000",
        n: "int’e sığmaz; long long gerekir.",
        i: "İki sözcüklü tür.",
        t: [[0, ["int"], "Sekiz milyar int sınırının üstünde."]],
      },
      {
        s: "short türünün kaç bayt olduğunu yazdır.",
        k: r`printf("%zu\n", ___(short));`,
        a: [["sizeof"]],
        c: "2",
        n: "sizeof bayt sayısını verir.",
        i: "“size of”.",
      },
      {
        s: "Çarpmanın taşmaması için dönüştür.",
        k: r`
        int a = 100000, b = 50000;
        long long s = (___)a * b;
        printf("%lld\n", s);
        `,
        a: [["long long"]],
        c: "5000000000",
        n: "Çarpanlardan biri long long olunca çarpma 64 bitte yapılır.",
        i: "Sonucun türüyle aynı.",
        t: [[0, ["int"], "Çarpma yine int’te yapılır ve taşar."]],
      },
    ],
    kaynaklar: [
      basvuru("language/arithmetic_types", "Aritmetik türler"),
      basvuru("types/integer", "Sabit genişlikli türler"),
      basvuru("types/limits", "Sınırlar"),
    ],
  }),

  ders("k02-ondalik-ve-char", {
    neden:
      "Fiyat ve ölçüm kesirli olur; harfler de aslında küçük sayılardır. İki tür arasındaki dönüşümü bilmezsen kesir sessizce kaybolur.",
    nerede: "Ortalama, sıcaklık, metin çözme, büyük-küçük harf çevirme.",
    hedefler: [
      "double ile kesirli hesap yapar.",
      "char’ın sayı olduğunu gösterir.",
      "Tür dönüşümünü bilerek yapar.",
    ],
    on: ["k02-tamsayi-turleri"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "double",
        "Kesirli değerler double ile tutulur; ondalık ayracı noktadır. float daha az yer kaplar ama daha az basamak tutar. Kararsızsan double seç.",
        r`
        double boy = 1.74;
        double kilo = 68.5;
        printf("%.1f\n", kilo / (boy * boy));
        `,
        "22.6",
      ),
      bolum(
        "char bir sayıdır",
        "'A' tek tırnakla yazılır ve karakterin kod numarasını taşır: 65. Bu yüzden harfle toplama yapılabilir. Aynı değeri %c harf, %d sayı olarak yazar.",
        r`
        char harf = 'A';
        printf("%c %d\n", harf, harf);
        harf = harf + 2;
        printf("%c\n", harf);
        printf("%d\n", '7' - '0');
        `,
        "A 65\nC\n7",
      ),
    ],
    ayrinti: [
      bolum(
        "Kendiliğinden dönüşüm",
        "int ile double karışınca hesap double yapılır. double değeri int’e koyarsan kesir atılır, yuvarlanmaz.",
        r`
        int a = 7;
        double x = a / 2.0;
        int kesik = (int)x;
        printf("%.1f %d\n", x, kesik);
        `,
        "3.5 3",
      ),
      bolum(
        "Yuvarlamak",
        "math.h içindeki round en yakın tam sayıya, floor aşağıya, ceil yukarıya yuvarlar. Sonuçları double türündedir.",
        r`
        #include <math.h>
        printf("%.0f %.0f %.0f\n", round(3.6), floor(3.6), ceil(3.2));
        printf("%d\n", (int)round(2.5));
        `,
        "4 3 4\n3",
      ),
      bolum(
        "0.1 tam olarak saklanamaz",
        "İkilik sistemde 0.1 sonsuz basamaklıdır; bellekte çok yakın bir değer durur. Bu yüzden ondalık sayılar == ile değil, aradaki farkın küçüklüğüyle karşılaştırılır. Para kuruş olarak tam sayıyla tutulur.",
        r`
        #include <math.h>
        double t = 0.1 + 0.2;
        printf("%d\n", t == 0.3);
        printf("%d\n", fabs(t - 0.3) < 0.000001);
        printf("%.17f\n", t);
        `,
        "0\n1\n0.30000000000000004",
      ),
    ],
    terimler: [
      [
        "ondalıklı sayı",
        "floating-point number",
        "Kesirli kısmı olan, yaklaşık saklanan sayı.",
      ],
      ["tür dönüşümü", "type conversion", "Değerin başka türe çevrilmesi."],
      ["dönüştürme işleci", "cast", "Dönüşümü açıkça yazmak: (int)x."],
      ["ASCII", "ASCII", "Harflerin ve işaretlerin sayı karşılıkları: 'A' 65."],
    ],
    hatalar: [
      [
        "Ondalık ayracı olarak virgül yazmak",
        "1,74 C’de iki ayrı değer demektir.",
        "Nokta kullan: 1.74.",
      ],
      [
        "7 / 2 sonucunun 3.5 olmasını beklemek",
        "İki tam sayının bölümü tam sayıdır.",
        "Birini double yap: 7 / 2.0.",
      ],
      [
        "'5' ile 5’i aynı sanmak",
        "'5' karakterin kodudur: 53.",
        "Sayıya çevirmek için '5' - '0' yaz.",
      ],
    ],
    gercek: [
      "Kasa programı 19,90 TL’yi 1990 kuruş olarak int’te tutar; toplamda kuruş kaymaz.",
      "Sıcaklık algılayıcısı ham sayı verir, program onu double dereceye çevirir.",
    ],
    kavram: [
      {
        s: "(int)4.9 kaç eder?",
        d: "4",
        y: {
          "5": "Dönüşüm yuvarlamaz, kesri atar.",
          "4.9": "int kesir tutmaz.",
        },
        n: "Kesirli kısım atılır.",
        i: "Yuvarlama için round gerekir.",
      },
      {
        s: "'B' - 'A' kaçtır?",
        d: "1",
        y: {
          B: "Çıkarma sayı verir.",
          "Hata verir": "char sayıdır; çıkarma yapılabilir.",
        },
        n: "ASCII’de A’dan Z’ye harflerin kodları art ardadır.",
        i: "65 ve 66.",
      },
      {
        s: "Fiyatları neden kuruş olarak tam sayıyla tutarız?",
        d: "Ondalık sayılar yaklaşık saklanır",
        y: {
          "Tam sayı daha az yer kaplar": "Asıl neden doğruluktur.",
          "double toplanamaz": "Toplanır ama küçük kaymalar birikir.",
        },
        n: "0.1 gibi değerler tam saklanamaz.",
        i: "0.1 + 0.2 örneğini hatırla.",
      },
    ],
    cikti: [
      (z) => {
        const a = int(z, 1, 5) * 2 + 1;
        return {
          k: r`
          printf("%d %.1f\n", ${a} / 2, ${a} / 2.0);
          `,
          c: `${(a - 1) / 2} ${(a / 2).toFixed(1)}`,
          n: "İlk bölme tam sayıdır, ikincisi ondalıklıdır.",
          i: "Bölenlerin türü farklı.",
          t: [
            [
              `${(a / 2).toFixed(1)} ${(a / 2).toFixed(1)}`,
              "İki int’in bölümü kesir vermez.",
            ],
          ],
        };
      },
      (z) => {
        const n = int(z, 1, 5);
        return {
          k: r`
          char h = 'a' + ${n};
          printf("%c\n", h);
          `,
          c: String.fromCharCode(97 + n),
          n: "Harf kodları sıralıdır; toplama ileriye götürür.",
          i: `a’dan sonra ${n} harf ilerle.`,
          t: [["a", "Toplama yapıldı; harf değişti."]],
        };
      },
      {
        k: r`
        int n = 9.99;
        printf("%d\n", n);
        `,
        c: "9",
        n: "int’e konan ondalık sayının kesri atılır.",
        i: "Yuvarlama yok.",
        t: [["10", "C yuvarlamaz, keser."]],
      },
    ],
    bosluk: [
      {
        s: "Kesirli bölme yaptır.",
        k: r`
        int toplam = 7, adet = 2;
        printf("%.1f\n", (___)toplam / adet);
        `,
        a: [["double", "float"]],
        c: "3.5",
        n: "Bölünen double olunca bölme kesirli yapılır.",
        i: "Kesirli sayı türü.",
        t: [[0, ["int"], "int kalırsa kesir kaybolur ve belirteç uymaz."]],
      },
      {
        s: "Karakteri rakam değerine çevir.",
        k: r`
        char k = '8';
        printf("%d\n", k - ___);
        `,
        a: [["'0'", "48"]],
        c: "8",
        n: "Rakam karakterlerinin kodları '0'’dan başlar.",
        i: "Sıfır karakteri; tek tırnakla.",
        t: [[0, ["0"], "0 sayısını çıkarırsan kod değişmez: 56."]],
      },
      {
        s: "En yakın tam sayıya yuvarla.",
        k: r`
        #include <math.h>
        printf("%.0f\n", ___(7.8));
        `,
        a: [["round", "ceil"]],
        c: "8",
        n: "round en yakına yuvarlar; burada ceil de 8 verir.",
        i: "İngilizce “yuvarla”.",
        t: [[0, ["floor"], "floor aşağı yuvarlar: 7."]],
      },
    ],
    kaynaklar: [
      basvuru("language/conversion", "Tür dönüşümleri"),
      basvuru("numeric/math", "math.h"),
      basvuru("language/ascii", "ASCII tablosu"),
    ],
  }),

  ders("k02-aritmetik", {
    neden:
      "Hesabın sonucu yalnız sayılara değil, türlere ve işlem sırasına da bağlıdır. Bölme ve kalan ikilisi birçok problemi tek satırda çözer.",
    nerede: "Süreyi parçalamak, tek-çift bulmak, sayfa sayısı hesaplamak.",
    hedefler: [
      "/ ve % işlemlerini doğru kullanır.",
      "Öncelik sırasını ayraçla denetler.",
      "++ ve += kısaltmalarını okur.",
    ],
    on: ["k02-ondalik-ve-char"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "Bölme ve kalan",
        "İki tam sayının bölümü tam sayıdır; kesir atılır. % kalanı verir. İkisi birlikte süreyi, parayı, basamakları ayırır.",
        r`
        int dakika = 135;
        printf("%d saat %d dakika\n", dakika / 60, dakika % 60);
        printf("%d\n", 17 % 2);
        `,
        "2 saat 15 dakika\n1",
      ),
      bolum(
        "Öncelik",
        "Çarpma, bölme ve kalan toplama ile çıkarmadan önce yapılır. Aynı öncelikte soldan sağa gidilir. Emin değilsen ayraç koy; okuyan da rahat eder.",
        r`
        printf("%d\n", 2 + 3 * 4);
        printf("%d\n", (2 + 3) * 4);
        printf("%d\n", 20 / 4 * 2);
        `,
        "14\n20\n10",
      ),
    ],
    ayrinti: [
      bolum(
        "Kısaltmalar",
        "toplam += 5, toplam = toplam + 5 demektir. sayac++ bir artırır. sayac++ ifadenin içinde kullanılırsa önce eski değeri verir, sonra artırır; ++sayac önce artırır.",
        r`
        int n = 5;
        n += 3;
        n *= 2;
        printf("%d\n", n);
        int a = n++;
        int b = ++n;
        printf("%d %d %d\n", a, b, n);
        `,
        "16\n16 18 18",
      ),
      bolum(
        "Eksi sayılarda",
        "Bölme sıfıra doğru keser; kalanın işareti bölünenin işaretidir. Bu, Python’dan farklıdır.",
        r`
        printf("%d %d\n", -7 / 2, -7 % 2);
        `,
        "-3 -1",
      ),
      bolum(
        "Sıfıra bölme",
        "Tam sayıyı sıfıra bölmek tanımsızdır. Bölen dışarıdan geliyorsa önce denetle.",
        r`
        int toplam = 90, kisi = 0;
        if (kisi != 0) {
            printf("%d\n", toplam / kisi);
        } else {
            printf("Kişi yok\n");
        }
        `,
        "Kişi yok",
      ),
    ],
    terimler: [
      ["kalan", "remainder", "Tam bölmeden artan: 17 % 5, 2 eder."],
      [
        "işlem önceliği",
        "operator precedence",
        "Ayraçsız ifadede hangi işlemin önce yapılacağı.",
      ],
      ["artırma işleci", "increment operator", "Değeri bir artıran ++."],
    ],
    hatalar: [
      [
        "Ortalamayı tam sayıyla hesaplamak",
        "(3 + 4) / 2 kesirsiz 3 verir.",
        "2.0’a böl ya da birini double’a çevir.",
      ],
      [
        "% işlecini ondalık sayıda kullanmak",
        "% yalnız tam sayılar içindir.",
        "math.h içindeki fmod kullan.",
      ],
      [
        "i = i++ yazmak",
        "Aynı değişken bir ifadede iki kez değişir; sonucu tanımsızdır.",
        "Yalnız i++ yaz.",
      ],
    ],
    gercek: [
      "Bir listede sayfa sayısı (kayit + 9) / 10 ile bulunur: 23 kayıt 3 sayfadır.",
      "Vardiya programı gun % 7 ile haftanın gününü bulur.",
    ],
    kavram: [
      {
        s: "n çift mi diye nasıl sorulur?",
        d: "n % 2 == 0",
        y: {
          "n / 2 == 0": "Bu yalnız n -1, 0 ya da 1 iken doğrudur.",
          "n % 2 == 1": "Bu tek sayıyı bulur.",
        },
        n: "Çift sayının 2’ye bölümünden kalan 0’dır.",
        i: "Kalanı düşün.",
      },
      {
        s: "10 / 4 kaçtır?",
        d: "2",
        y: {
          "2.5": "İki int’in bölümü int’tir.",
          "3": "Yuvarlanmaz, kesilir.",
        },
        n: "Kesirli kısım atılır.",
        i: "Türler tam sayı.",
      },
      {
        s: "int a = 5; int b = a++; sonrasında a ve b?",
        d: "a 6, b 5",
        y: {
          "a 6, b 6": "a++ önce eski değeri verir.",
          "a 5, b 6": "Artan a’dır.",
        },
        n: "Sonek ++ eski değeri verip sonra artırır.",
        i: "++ a’nın sağında.",
      },
    ],
    cikti: [
      (z) => {
        const n = int(z, 70, 199);
        return {
          k: r`
          int sn = ${n};
          printf("%d:%02d\n", sn / 60, sn % 60);
          `,
          c: `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`,
          n: "Bölüm dakikayı, kalan saniyeyi verir.",
          i: "60’a böl.",
        };
      },
      (z) => {
        const [a, b, c] = [int(z, 2, 9), int(z, 2, 5), int(z, 2, 5)];
        return {
          k: r`printf("%d\n", ${a} + ${b} * ${c});`,
          c: `${a + b * c}`,
          n: "Önce çarpma yapılır.",
          i: "Öncelik sırası.",
          t: [[`${(a + b) * c}`, "Toplama çarpmadan sonra yapılır."]],
        };
      },
      {
        k: r`
        int n = 482;
        printf("%d %d\n", n % 10, n / 10);
        `,
        c: "2 48",
        n: "10’a bölümden kalan son basamaktır; 10’a bölmek son basamağı atar.",
        i: "Son basamak nasıl ayrılır?",
        t: [["2 48.2", "Tam sayı bölmesinde kesir olmaz."]],
      },
    ],
    bosluk: [
      {
        s: "Sayının son basamağını bul.",
        k: r`
        int n = 357;
        printf("%d\n", n ___ 10);
        `,
        a: [["%"]],
        c: "7",
        n: "% 10 son basamağı verir.",
        i: "Kalan işleci.",
        t: [[0, ["/"], "/ son basamağı atar: 35."]],
      },
      {
        s: "Toplamı kısa yazımla artır.",
        k: r`
        int toplam = 10;
        toplam ___ 7;
        printf("%d\n", toplam);
        `,
        a: [["+="]],
        c: "17",
        n: "+= ekleyip atar.",
        i: "İki işaret, eşittir sonda.",
        t: [[0, ["=+"], "toplam = +7 olur; sonuç 7."]],
      },
      {
        s: "Önce toplama yapılsın.",
        k: r`printf("%d\n", ___4 + 6___ / 2);`,
        a: [["("], [")"]],
        c: "5",
        n: "Ayraç, toplamayı öne alır.",
        i: "Ayraçla sar.",
      },
    ],
    kaynaklar: [
      basvuru("language/operator_arithmetic", "Aritmetik işleçler"),
      basvuru("language/operator_precedence", "İşlem önceliği"),
      basvuru("language/operator_incdec", "Artırma ve azaltma"),
    ],
  }),

  ders("k02-scanf", {
    neden:
      "Kullanıcıdan değer almak programı işe yarar kılar. scanf değeri doğrudan değişkenin adresine yazar; bu yüzden & gerekir.",
    nerede: "Komut satırı araçları, ödev programları, küçük oyunlar.",
    hedefler: [
      "scanf ile sayı okur.",
      "& işaretinin nedenini söyler.",
      "Dönüş değerini denetler.",
    ],
    on: ["k02-aritmetik"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "Adresini ver, değer gelsin",
        'scanf("%d", &yas) klavyeden tam sayı okur ve yas’ın durduğu yere yazar. &yas “yas’ın adresi” demektir. Laboratuvarda program değer isteyince yanıt kutusu açılır.',
        r`
        int yas;
        printf("Yaşın: ");
        scanf("%d", &yas);
        printf("10 yıl sonra %d\n", yas + 10);
        `,
        "Yaşın: 10 yıl sonra 29",
        { input: ["19"] },
      ),
      bolum(
        "Okundu mu?",
        "scanf kaç değer okuyabildiğini döndürür. Kullanıcı sayı yerine harf yazarsa 0 döner ve değişken değişmez. Hiçbir şey okunamadan girdi biterse eksi bir sayı olan EOF döner. Sonucu 1 ile karşılaştırmak iki durumu da yakalar. Dönüş değerini denetlemeden kullanmak, rastgele değerle hesap yapmak demektir.",
        r`
        int adet = 0;
        if (scanf("%d", &adet) == 1) {
            printf("%d adet\n", adet);
        } else {
            printf("Sayı bekliyordum\n");
        }
        `,
        "Sayı bekliyordum",
        { input: ["beş"] },
      ),
    ],
    ayrinti: [
      bolum(
        "Birden çok değer",
        "Belirteçleri art arda yazarsın; boşluk ve satır sonu ayırıcı sayılır. double okurken %lf yazılır; printf’teki %f’ten farklı olduğu için sık karışır.",
        r`
        int adet;
        double fiyat;
        if (scanf("%d %lf", &adet, &fiyat) == 2) {
            printf("%.2f\n", adet * fiyat);
        }
        `,
        "37.50",
        { input: ["3 12.5"] },
      ),
      bolum(
        "Tek karakter okumak",
        "%c boşluğu da karakter sayar; önceki satırın Enter’ı okunur. Belirtecin önüne boşluk koyarsan aradaki boşluklar atlanır.",
        r`
        int n;
        char h;
        scanf("%d", &n);
        scanf(" %c", &h);
        printf("%d%c\n", n, h);
        `,
        "7x",
        { input: ["7", "x"] },
      ),
      bolum(
        "Metin okurken sınır koy",
        "%s boşluğa kadar okur ve dizinin boyunu bilmez. 10 elemanlık dizi için en çok 9 karakter iste: %9s. Boşluk içeren satırlar için fgets kullanılır; onu metinler modülünde göreceksin.",
        r`
        char ad[10];
        if (scanf("%9s", ad) == 1) {
            printf("Merhaba %s\n", ad);
        }
        `,
        "Merhaba Abdurrahm",
        {
          input: ["Abdurrahman Emin"],
          not: "Yalnız ilk sözcüğün ilk 9 harfi okunur; sınır diziyi korur.",
        },
      ),
    ],
    terimler: [
      [
        "standart girdi",
        "standard input",
        "Programın klavyeden okuduğu akış; stdin.",
      ],
      [
        "adres işleci",
        "address-of operator",
        "Değişkenin bellekteki yerini veren &.",
      ],
      ["dönüş değeri", "return value", "Fonksiyonun geri verdiği sonuç."],
    ],
    hatalar: [
      [
        "& işaretini unutmak",
        "scanf, değişkenin değerini adres sanıp başka yere yazar.",
        "Sayı ve karakterde &degisken yaz. Diziler zaten adrestir.",
      ],
      ["double’ı %f ile okumak", "scanf’te %f float içindir.", "%lf kullan."],
      [
        "Dönüş değerini denetlememek",
        "Yanlış girdide eski ya da belirsiz değerle devam edilir.",
        "== 1 karşılaştırması yap.",
      ],
    ],
    gercek: [
      "Kurulum betiği port numarası sorar; sayı gelmezse varsayılanı kullanır.",
      "Ölçüm programı dosyadan art arda sayı okur, scanf 1 döndürmeyince durur.",
    ],
    kavram: [
      {
        s: 'scanf("%d %d", &a, &b) satırına “5 elma” yazılırsa ne döner?',
        d: "1",
        y: { "2": "İkinci değer sayı değil.", "0": "İlk değer okundu." },
        n: "Okunabilen değer sayısı döner.",
        i: "Kaç tanesi sayıydı?",
      },
      {
        s: "scanf neden &yas ister?",
        d: "Değeri yazacağı yeri bilmesi gerekir",
        y: {
          "yas çok küçük olduğu için": "Boyutla ilgisi yok.",
          "& metni sayıya çevirdiği için": "Çevirmeyi %d yapar.",
        },
        n: "& değişkenin adresini verir.",
        i: "Fonksiyon senin değişkenine nasıl ulaşır?",
      },
      {
        s: "double okumak için scanf’te hangi belirteç yazılır?",
        d: "%lf",
        y: { "%f": "scanf’te %f float okur.", "%d": "%d tam sayı okur." },
        n: "l harfi double olduğunu söyler.",
        i: "printf’tekinden bir harf uzun.",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [int(z, 2, 9), int(z, 2, 9)];
        return {
          k: r`
          int a, b;
          scanf("%d %d", &a, &b);
          printf("%d\n", a * b);
          `,
          g: [`${a}`, `${b}`],
          c: `${a * b}`,
          n: "Satır sonu da ayırıcıdır; iki değer okunur.",
          i: "İki sayıyı çarp.",
        };
      },
      (z) => {
        const a = pick(z, ["on", "x", "yok"]);
        return {
          k: r`
          int n = 3;
          int okunan = scanf("%d", &n);
          printf("%d %d\n", okunan, n);
          `,
          g: [a],
          c: "0 3",
          n: "Harf sayıya çevrilemez; 0 döner ve n değişmez.",
          i: "n’nin ilk değeri ne?",
          t: [
            ["1 3", "Okuma başarısız; 0 döner."],
            ["0 0", "n değişmeden kalır."],
          ],
        };
      },
      {
        k: r`
        int n, toplam = 0;
        while (scanf("%d", &n) == 1) {
            toplam += n;
        }
        printf("%d\n", toplam);
        `,
        g: ["4", "6", "son"],
        c: "10",
        n: "“son” sayı olmadığı için döngü biter.",
        i: "Hangi girdide 1 dönmez?",
      },
    ],
    bosluk: [
      {
        s: "Değişkenin adresini ver.",
        k: r`
        int n = 0;
        int okunan = scanf("%d", ___n);
        printf("%d\n", okunan < 1);
        `,
        a: [["&"]],
        c: "1",
        n: "& değişkenin yerini scanf’e bildirir.",
        i: "Adres işleci.",
        t: [[0, ["*"], "* adresteki değere ulaşır; burada adres gerekir."]],
      },
      {
        s: "Girdi yoksa uyar.",
        k: r`
        int n;
        if (scanf("%d", &n) ___ 1) {
            printf("Sayı gelmedi\n");
        }
        `,
        a: [["!=", "<"]],
        c: "Sayı gelmedi",
        n: "1 dönmediyse değer okunmamıştır.",
        i: "“Eşit değilse”.",
        t: [[0, ["=="], "Bu, sayı geldiğinde doğru olur."]],
      },
      {
        s: "double okuyan belirteci yaz.",
        k: r`
        double x = 1.5;
        if (scanf("___", &x) != 1) {
            printf("%.1f\n", x);
        }
        `,
        a: [["%lf"]],
        c: "1.5",
        n: "scanf’te double %lf ile okunur.",
        i: "%f’in önüne bir harf.",
        t: [[0, ["%f"], "%f float’a yazar; derleyici uyarır."]],
      },
    ],
    kaynaklar: [basvuru("io/fscanf", "scanf")],
  }),
);
