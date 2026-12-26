/**
 * C uygulamalı çalışmaları (0.9.7). Çıktılar tools/egitim/calisma-dogrula.mjs ile gerçek C derleyicisinden
 * alınıp denetlenir.
 */
import { IS_C } from "./is-c.ts";
import { kod, type Uygulama } from "./tip.ts";

export const UYGULAMALAR: Uygulama[] = [
  {
    id: "c.uygulama.otopark",
    ad: "Otopark ücreti",
    sure: "15–25 dakika",
    senaryo:
      "Sitenin otoparkında ilk 30 dakika ücretsiz. Sonrasında başlayan her saat için 40 TL alınıyor ve günlük ücret 200 TL'yi geçmiyor. Görevli çıkan araçların dakikalarını sırayla yazıyor; ücretleri ve günün toplamını istiyor.",
    hedefler: [
      "Başlayan saati tam sayı bölmesiyle bulmak",
      "Sınır değerlerini doğru tarafa koymak",
      "Okunan değerin sayı olduğunu denetlemek",
    ],
    dersler: [
      ["c.k02-aritmetik", "İşlemler"],
      ["c.k02-scanf", "Klavyeden okuma"],
      ["c.k03-if", "Karar vermek: if"],
      ["c.k03-for", "for döngüsü"],
    ],
    ornekler: [
      {
        ad: "Dört araç",
        giris: "4\n25\n31\n150\n600",
        cikis:
          "1. araç: 0 TL\n2. araç: 40 TL\n3. araç: 120 TL\n4. araç: 200 TL\nToplam: 360 TL",
      },
      { ad: "Boş gün", giris: "0", cikis: "Toplam: 0 TL" },
    ],
    uclar: [
      [
        "3\n30\n60\n61",
        "1. araç: 0 TL\n2. araç: 40 TL\n3. araç: 80 TL\nToplam: 120 TL",
      ],
      ["2\n300\n301", "1. araç: 200 TL\n2. araç: 200 TL\nToplam: 400 TL"],
      ["1\n0", "1. araç: 0 TL\nToplam: 0 TL"],
    ],
    adimlar: [
      {
        ad: "Araç sayısını oku",
        gorev:
          'scanf\'in dönüş değerini denetle. Sayı okunamazsa "Sayı bekleniyordu" yaz ve 1 döndürerek bitir.',
        ipuclari: [
          "scanf okuyabildiği değer sayısını döndürür: != 1 ise okuma olmamıştır.",
        ],
      },
      {
        ad: "Başlayan saati bul",
        gorev: "61 dakika iki saat sayılır, 60 dakika bir saat.",
        ipuclari: [
          "Tam sayı bölmesi aşağı yuvarlar. Bölmeden önce 59 eklemek yukarı yuvarlar.",
        ],
      },
      {
        ad: "Kuralları sırala",
        gorev:
          "Ücretsiz süreyi ve günlük üst sınırı uygula, her ücreti ve toplamı yaz.",
        ipuclari: [
          "Önce ücretsiz süreyi ayır, sonra ücreti hesapla, en son sınırla.",
        ],
      },
    ],
    baslangic: kod(`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);

    for (int i = 1; i <= n; i++) {
        int dakika;
        scanf("%d", &dakika);
        int ucret = dakika / 60 * 40;
        printf("%d. araç: %d TL\\n", i, ucret);
    }
    return 0;
}`),
    hatalar: [
      {
        hata: "61 dakika için bir saat ücret almak",
        neden: "dakika / 60 kalanı atar; başlayan saat hesaba katılmaz.",
      },
      {
        hata: "30 dakikada ücret almak",
        neden: "Sınır < 30 yazılmış; 30 da ücretsizdir.",
      },
      {
        hata: 'scanf("%d", dakika) yazmak',
        neden: "scanf değerin kendisini değil adresini ister: &dakika.",
      },
    ],
    sinirlar: [
      "Tam 30 ve tam 60 dakika",
      "Üst sınıra tam ulaşan 300 dakika",
      "Hiç araç olmaması",
    ],
    cozum: kod(`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) {
        printf("Sayı bekleniyordu\\n");
        return 1;
    }

    int toplam = 0;
    for (int i = 1; i <= n; i++) {
        int dakika;
        if (scanf("%d", &dakika) != 1) {
            printf("Sayı bekleniyordu\\n");
            return 1;
        }
        int ucret = 0;
        if (dakika > 30) {
            int saat = (dakika + 59) / 60;
            ucret = saat * 40;
            if (ucret > 200) {
                ucret = 200;
            }
        }
        printf("%d. araç: %d TL\\n", i, ucret);
        toplam += ucret;
    }
    printf("Toplam: %d TL\\n", toplam);
    return 0;
}`),
    alternatif: {
      ad: "Hesabı fonksiyona ayırmak",
      kod: kod(`
#include <stdio.h>

int ucret(int dakika) {
    if (dakika <= 30) {
        return 0;
    }
    int saat = dakika / 60;
    if (dakika % 60 != 0) {
        saat++;
    }
    return saat >= 5 ? 200 : saat * 40;
}

int main(void) {
    int n;
    int toplam = 0;
    if (scanf("%d", &n) != 1) {
        printf("Sayı bekleniyordu\\n");
        return 1;
    }
    for (int i = 1; i <= n; i++) {
        int dakika;
        if (scanf("%d", &dakika) != 1) {
            printf("Sayı bekleniyordu\\n");
            return 1;
        }
        printf("%d. araç: %d TL\\n", i, ucret(dakika));
        toplam += ucret(dakika);
    }
    printf("Toplam: %d TL\\n", toplam);
    return 0;
}`),
      fark: "Kural tek fonksiyonda durur ve ayrı ayrı denenebilir. Kalan sıfır değilse saati artırmak, 59 eklemekten daha açık okunur.",
    },
    oz: [
      "Tam 30, 60 ve 61 dakikayı elle denedim.",
      "scanf'in dönüş değerine bakıyorum.",
      "Tam sayı bölmesinin kalanı attığını biliyorum.",
    ],
    yanlis: ["dakika > 30", "dakika >= 30"],
  },
  {
    id: "c.uygulama.sicaklik",
    ad: "Bir haftalık sıcaklık",
    sure: "20–30 dakika",
    senaryo:
      "Balkondaki termometreden her gün bir değer yazdın. En fazla 31 ölçüm var; bazı günler eksi. En düşüğü, en yükseği, ortalamayı ve kaç günün ortalamadan sıcak geçtiğini bulmak istiyorsun.",
    hedefler: [
      "Diziyi yalnız dolu bölümü kadar gezmek",
      "En küçüğü doğru değerle başlatmak",
      "Tam sayılardan ondalık ortalama almak",
    ],
    dersler: [
      ["c.k02-ondalik-ve-char", "Ondalık sayı ve karakter"],
      ["c.k02-scanf", "Klavyeden okuma"],
      ["c.k03-for", "for döngüsü"],
      ["c.k05-diziler", "Diziler"],
    ],
    ornekler: [
      {
        ad: "Yedi gün",
        giris: "7\n12 15 -2 8 8 20 3",
        cikis:
          "En düşük: -2\nEn yüksek: 20\nOrtalama: 9.1\nOrtalamadan sıcak: 3 gün",
      },
      {
        ad: "Hep eksi",
        giris: "3\n-5 -1 -9",
        cikis:
          "En düşük: -9\nEn yüksek: -1\nOrtalama: -5.0\nOrtalamadan sıcak: 1 gün",
      },
    ],
    uclar: [
      [
        "1\n0",
        "En düşük: 0\nEn yüksek: 0\nOrtalama: 0.0\nOrtalamadan sıcak: 0 gün",
      ],
      ["0", "Geçersiz sayı"],
      ["32", "Geçersiz sayı"],
      [
        "4\n10 10 10 10",
        "En düşük: 10\nEn yüksek: 10\nOrtalama: 10.0\nOrtalamadan sıcak: 0 gün",
      ],
    ],
    adimlar: [
      {
        ad: "Sayıyı denetle ve oku",
        gorev:
          'Ölçüm sayısı 1 ile 31 arasında değilse "Geçersiz sayı" yaz ve bitir. Değilse değerleri diziye oku.',
        ipuclari: [
          "Dizinin boyutunu aşan döngü başka belleğe yazar; sınırı okumadan önce denetle.",
        ],
      },
      {
        ad: "En düşük ve en yüksek",
        gorev: "İkisini de ilk ölçümle başlat.",
        ipuclari: [
          "En yükseği 0 ile başlatırsan bütün değerler eksiyken sonuç yanlış çıkar.",
        ],
      },
      {
        ad: "Ortalama ve sayım",
        gorev:
          "Ortalamayı bir ondalıkla yaz, sonra ortalamadan sıcak günleri say.",
        ipuclari: [
          "Bölmeden önce toplamı double yap.",
          "Ortalama ancak ilk döngü bitince bellidir; sayım ikinci döngüdedir.",
        ],
      },
    ],
    baslangic: kod(`
#include <stdio.h>

int main(void) {
    int olcum[31];
    int n;
    scanf("%d", &n);

    int toplam = 0;
    int en_yuksek = 0;
    for (int i = 0; i < n; i++) {
        scanf("%d", &olcum[i]);
        toplam += olcum[i];
        if (olcum[i] > en_yuksek) {
            en_yuksek = olcum[i];
        }
    }
    printf("En yüksek: %d\\n", en_yuksek);
    printf("Ortalama: %.1f\\n", (double)(toplam / n));
    return 0;
}`),
    hatalar: [
      {
        hata: "Ortalamanın hep .0 ile bitmesi",
        neden:
          "İki int bölünmüş, sonuç sonra double yapılmış. Dönüşüm bölmeden önce olmalı.",
      },
      {
        hata: "Eksi günlerde en yükseğin 0 çıkması",
        neden: "Başlangıç değeri ölçümlerden biri değil.",
      },
      {
        hata: "i <= n yazmak",
        neden: "Son turda dizinin dolu olmayan bir gözü okunur.",
      },
    ],
    sinirlar: [
      "Tek ölçüm",
      "0 ve 32 ölçüm sayısı",
      "Bütün değerlerin eşit olması",
    ],
    cozum: kod(`
#include <stdio.h>

#define EN_COK 31

int main(void) {
    int olcum[EN_COK];
    int n;
    if (scanf("%d", &n) != 1 || n < 1 || n > EN_COK) {
        printf("Geçersiz sayı\\n");
        return 0;
    }

    int toplam = 0;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &olcum[i]) != 1) {
            printf("Geçersiz ölçüm\\n");
            return 0;
        }
        toplam += olcum[i];
    }

    int en_dusuk = olcum[0];
    int en_yuksek = olcum[0];
    for (int i = 1; i < n; i++) {
        if (olcum[i] < en_dusuk) {
            en_dusuk = olcum[i];
        }
        if (olcum[i] > en_yuksek) {
            en_yuksek = olcum[i];
        }
    }

    double ortalama = (double)toplam / n;
    int sicak = 0;
    for (int i = 0; i < n; i++) {
        if (olcum[i] > ortalama) {
            sicak++;
        }
    }
    printf("En düşük: %d\\n", en_dusuk);
    printf("En yüksek: %d\\n", en_yuksek);
    printf("Ortalama: %.1f\\n", ortalama);
    printf("Ortalamadan sıcak: %d gün\\n", sicak);
    return 0;
}`),
    alternatif: {
      ad: "Ondalık karşılaştırma yapmadan saymak",
      kod: kod(`
#include <stdio.h>

int main(void) {
    int olcum[31];
    int n = 0;
    if (scanf("%d", &n) != 1 || n < 1 || n > 31) {
        printf("Geçersiz sayı\\n");
        return 0;
    }

    int toplam = 0;
    int en_dusuk = 0;
    int en_yuksek = 0;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &olcum[i]) != 1) {
            printf("Geçersiz ölçüm\\n");
            return 0;
        }
        if (i == 0 || olcum[i] < en_dusuk) {
            en_dusuk = olcum[i];
        }
        if (i == 0 || olcum[i] > en_yuksek) {
            en_yuksek = olcum[i];
        }
        toplam += olcum[i];
    }

    int sicak = 0;
    for (int i = 0; i < n; i++) {
        sicak += olcum[i] * n > toplam;
    }
    printf("En düşük: %d\\n", en_dusuk);
    printf("En yüksek: %d\\n", en_yuksek);
    printf("Ortalama: %.1f\\n", toplam / (double)n);
    printf("Ortalamadan sıcak: %d gün\\n", sicak);
    return 0;
}`),
      fark: "Okurken en küçüğü ve en büyüğü de bulur, bir döngü eksilir. olcum * n > toplam, bölme yapmadan aynı soruyu sorar; yuvarlama hatası olmaz.",
    },
    oz: [
      "Dizinin boyutunu aşan sayıyı reddediyorum.",
      "Ortalamayı tam sayı bölmesiyle almıyorum.",
      "En küçük ve en büyük değeri ilk ölçümle başlatıyorum.",
    ],
    yanlis: ["(double)toplam / n", "toplam / n"],
  },
  {
    id: "c.uygulama.kelime-sayaci",
    ad: "Mesajdaki sözcükleri saymak",
    sure: "25–35 dakika",
    senaryo:
      "Kursun duyuru sistemi uzun mesajları kesiyor. Göndermeden önce mesajın kaç sözcük ve kaç bayt olduğunu, en uzun sözcüğün de hangisi olduğunu görmek istiyorsun.",
    hedefler: [
      "Boşluklu satırı taşma olmadan okumak",
      "Sözcüğün başladığı ve bittiği yeri izlemek",
      "Metnin sonundaki '\\0' karakterini doğru yere koymak",
    ],
    dersler: [
      ["c.k03-while", "while ve do while"],
      ["c.k05-metinler", "Metin bir dizidir"],
      ["c.k05-string-h", "Metin fonksiyonları"],
      ["c.k05-satir-okuma", "Satır okuma"],
    ],
    ornekler: [
      {
        ad: "Kısa duyuru",
        giris: "Yarin sinav saat onda basliyor",
        cikis: "Bayt: 30\nSözcük: 5\nEn uzun: basliyor",
      },
      {
        ad: "Fazla boşluklu",
        giris: "  ders   iptal  ",
        cikis: "Bayt: 16\nSözcük: 2\nEn uzun: iptal",
      },
    ],
    uclar: [
      ["", "Bayt: 0\nSözcük: 0"],
      [" ", "Bayt: 1\nSözcük: 0"],
      ["a", "Bayt: 1\nSözcük: 1\nEn uzun: a"],
      ["bir iki uc", "Bayt: 10\nSözcük: 3\nEn uzun: bir"],
    ],
    adimlar: [
      {
        ad: "Satırı oku",
        gorev:
          "fgets ile oku, varsa sondaki satır sonunu at. Hiç satır yoksa boş metin say.",
        ipuclari: [
          'strcspn(s, "\\n") satır sonunun yerini, yoksa metnin uzunluğunu verir.',
        ],
      },
      {
        ad: "Sözcükleri gez",
        gorev:
          "Boşlukları atla, sonra boşluğa kadar ilerle. Her ilerleme bir sözcüktür.",
        ipuclari: ["İç içe iki while: biri boşluğu, öteki sözcüğü geçer."],
      },
      {
        ad: "En uzunu sakla",
        gorev:
          "Yeni sözcük daha uzunsa başlangıcını ve uzunluğunu sakla; eşitlikte ilk sözcük kalsın.",
        ipuclari: ["%.*s belirteci verilen uzunluk kadar karakter yazar."],
      },
    ],
    baslangic: kod(`
#include <stdio.h>
#include <string.h>

int main(void) {
    char satir[201];
    fgets(satir, sizeof satir, stdin);

    int sozcuk = 0;
    for (int i = 0; satir[i] != '\\0'; i++) {
        if (satir[i] == ' ') {
            sozcuk++;
        }
    }
    printf("Sözcük: %d\\n", sozcuk);
    return 0;
}`),
    hatalar: [
      {
        hata: "Boşlukları saymak",
        neden:
          "Art arda iki boşluk fazladan bir sözcük, sondaki boşluk da olmayan bir sözcük üretir.",
      },
      {
        hata: 'scanf("%s") kullanmak',
        neden: "Okuma ilk boşlukta durur ve uzunluk sınırı verilmezse taşar.",
      },
      {
        hata: "Bayt sayısının bir fazla çıkması",
        neden: "fgets satır sonunu da dizide bırakır.",
      },
    ],
    sinirlar: [
      "Boş satır",
      "Yalnız boşluk",
      "Tek harf",
      "Türkçe harfler birden çok bayt tutar; bu yüzden harf değil bayt sayılır.",
    ],
    cozum: kod(`
#include <stdio.h>
#include <string.h>

int main(void) {
    char satir[201];
    if (fgets(satir, sizeof satir, stdin) == NULL) {
        satir[0] = '\\0';
    }
    satir[strcspn(satir, "\\n")] = '\\0';

    int sozcuk = 0;
    int en_uzun = 0;
    int en_uzun_bas = 0;
    int i = 0;
    while (satir[i] != '\\0') {
        while (satir[i] == ' ') {
            i++;
        }
        int bas = i;
        while (satir[i] != ' ' && satir[i] != '\\0') {
            i++;
        }
        if (i > bas) {
            sozcuk++;
        }
        if (i - bas > en_uzun) {
            en_uzun = i - bas;
            en_uzun_bas = bas;
        }
    }

    printf("Bayt: %zu\\n", strlen(satir));
    printf("Sözcük: %d\\n", sozcuk);
    if (sozcuk > 0) {
        printf("En uzun: %.*s\\n", en_uzun, &satir[en_uzun_bas]);
    }
    return 0;
}`),
    alternatif: {
      ad: "strspn ve strcspn ile atlamak",
      kod: kod(`
#include <stdio.h>
#include <string.h>

int main(void) {
    char satir[201] = "";
    char en_uzun[201] = "";
    int sozcuk = 0;

    if (fgets(satir, sizeof satir, stdin) != NULL) {
        satir[strcspn(satir, "\\n")] = '\\0';
    }

    size_t i = strspn(satir, " ");
    while (satir[i] != '\\0') {
        size_t boy = strcspn(&satir[i], " ");
        if (boy > strlen(en_uzun)) {
            memcpy(en_uzun, &satir[i], boy);
            en_uzun[boy] = '\\0';
        }
        sozcuk++;
        i += boy;
        i += strspn(&satir[i], " ");
    }

    printf("Bayt: %zu\\n", strlen(satir));
    printf("Sözcük: %d\\n", sozcuk);
    if (sozcuk > 0) {
        printf("En uzun: %s\\n", en_uzun);
    }
    return 0;
}`),
      fark: "strspn verilen karakterleri, strcspn ise onların dışındakileri sayar; iç döngüler kalkar. En uzun sözcük kopyalandığı için sonuna '\\0' konur.",
    },
    oz: [
      "Boşluğu değil sözcüğün kendisini sayıyorum.",
      "fgets'e dizinin gerçek boyutunu veriyorum.",
      "Kopyaladığım metnin sonuna '\\0' koyuyorum.",
    ],
    yanlis: ["if (i > bas) {\n            sozcuk++;\n        }", "sozcuk++;"],
  },
  {
    id: "c.uygulama.puan-tablosu",
    ad: "Turnuva puan tablosu",
    sure: "30–40 dakika",
    senaryo:
      "Okuldaki satranç turnuvasında her oyuncunun galibiyet ve beraberlik sayısı var. Galibiyet 2, beraberlik 1 puan. Puan tablosunu sıralayıp duvara asacaksın.",
    hedefler: [
      "Bir oyuncunun bilgilerini tek yapıda tutmak",
      "Yapı dizisini iki ölçüte göre sıralamak",
      "Yapıyı fonksiyona işaretçiyle vermek",
    ],
    dersler: [
      ["c.k05-string-h", "Metin fonksiyonları"],
      ["c.k06-isaretci-parametre", "Fonksiyona adres vermek"],
      ["c.k06-const-isaretci", "const ile söz vermek"],
      ["c.k07-struct", "struct"],
    ],
    ornekler: [
      {
        ad: "Üç oyuncu",
        giris: "3\nmert 2 1\nada 3 0\ncan 1 4",
        cikis: "1. ada 6\n2. can 6\n3. mert 5",
      },
      {
        ad: "Eşit puan",
        giris: "3\nzeynep 1 0\nbora 0 2\nali 1 0",
        cikis: "1. ali 2\n2. bora 2\n3. zeynep 2",
      },
    ],
    uclar: [
      ["0", "Oyuncu yok"],
      ["1\nece 0 0", "1. ece 0"],
      ["4\nd 0 1\nc 0 2\nb 0 3\na 0 4", "1. a 4\n2. b 3\n3. c 2\n4. d 1"],
    ],
    adimlar: [
      {
        ad: "Yapıyı tanımla",
        gorev:
          "Ad, galibiyet ve beraberlik alanlarını yaz. Ad en çok 19 karakterdir.",
        ipuclari: [
          "20 karakterlik dizinin son gözü '\\0' içindir; okurken %19s yaz.",
        ],
      },
      {
        ad: "Karşılaştır",
        gorev: "Puanı yüksek olan önce gelir; eşitlikte ad sırasına bakılır.",
        ipuclari: [
          "strcmp soldaki metin önce geliyorsa eksi değer döndürür.",
          "Yapıyı değiştirmeyen fonksiyon const Oyuncu * alabilir.",
        ],
      },
      {
        ad: "Sırala ve yaz",
        gorev:
          'Diziyi sırala, her oyuncuyu sıra numarasıyla yaz. Oyuncu yoksa "Oyuncu yok" yaz.',
        ipuclari: [
          "İki yapı, geçici bir değişkenle bütün olarak yer değiştirir.",
        ],
      },
    ],
    baslangic: kod(`
#include <stdio.h>

typedef struct {
    char ad[20];
    int galibiyet;
    int beraberlik;
} Oyuncu;

int main(void) {
    Oyuncu oyuncular[50];
    int n = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        Oyuncu *o = &oyuncular[i];
        scanf("%19s %d %d", o->ad, &o->galibiyet, &o->beraberlik);
    }
    for (int i = 0; i < n; i++) {
        printf("%d. %s\\n", i + 1, oyuncular[i].ad);
    }
    return 0;
}`),
    hatalar: [
      {
        hata: "Adları a > b ile karşılaştırmak",
        neden:
          "Bu, metinleri değil adreslerini karşılaştırır. strcmp kullanılır.",
      },
      {
        hata: "Yalnız puanları yer değiştirmek",
        neden:
          "Puan bir oyuncudan ötekine geçer. Yapının tamamı yer değiştirmelidir.",
      },
      {
        hata: "%s ile sınırsız okumak",
        neden: "Uzun ad, dizinin sonrasındaki alanların üzerine yazar.",
      },
    ],
    sinirlar: ["Hiç oyuncu olmaması", "Sıfır puan", "Ters sırada gelen liste"],
    cozum: kod(`
#include <stdio.h>
#include <string.h>

#define EN_COK 50

typedef struct {
    char ad[20];
    int galibiyet;
    int beraberlik;
} Oyuncu;

int puan(const Oyuncu *o) {
    return o->galibiyet * 2 + o->beraberlik;
}

int once_mi(const Oyuncu *a, const Oyuncu *b) {
    if (puan(a) != puan(b)) {
        return puan(a) > puan(b);
    }
    return strcmp(a->ad, b->ad) < 0;
}

int main(void) {
    Oyuncu oyuncular[EN_COK];
    int n = 0;
    if (scanf("%d", &n) != 1 || n < 1 || n > EN_COK) {
        printf("Oyuncu yok\\n");
        return 0;
    }
    for (int i = 0; i < n; i++) {
        Oyuncu *o = &oyuncular[i];
        if (scanf("%19s %d %d", o->ad, &o->galibiyet, &o->beraberlik) != 3) {
            printf("Eksik bilgi\\n");
            return 0;
        }
    }

    for (int i = 0; i < n - 1; i++) {
        int ilk = i;
        for (int j = i + 1; j < n; j++) {
            if (once_mi(&oyuncular[j], &oyuncular[ilk])) {
                ilk = j;
            }
        }
        Oyuncu gecici = oyuncular[i];
        oyuncular[i] = oyuncular[ilk];
        oyuncular[ilk] = gecici;
    }

    for (int i = 0; i < n; i++) {
        printf("%d. %s %d\\n", i + 1, oyuncular[i].ad, puan(&oyuncular[i]));
    }
    return 0;
}`),
    alternatif: {
      ad: "Okurken yerine yerleştirmek",
      kod: kod(`
#include <stdio.h>
#include <string.h>

typedef struct {
    char ad[20];
    int puan;
} Satir;

int main(void) {
    Satir tablo[50];
    int n = 0;
    if (scanf("%d", &n) != 1 || n < 1 || n > 50) {
        printf("Oyuncu yok\\n");
        return 0;
    }
    for (int i = 0; i < n; i++) {
        Satir yeni;
        int g;
        int b;
        if (scanf("%19s %d %d", yeni.ad, &g, &b) != 3) {
            printf("Eksik bilgi\\n");
            return 0;
        }
        yeni.puan = 2 * g + b;
        int j = i;
        while (j > 0 && (tablo[j - 1].puan < yeni.puan ||
                         (tablo[j - 1].puan == yeni.puan &&
                          strcmp(tablo[j - 1].ad, yeni.ad) > 0))) {
            tablo[j] = tablo[j - 1];
            j--;
        }
        tablo[j] = yeni;
    }
    for (int i = 0; i < n; i++) {
        printf("%d. %s %d\\n", i + 1, tablo[i].ad, tablo[i].puan);
    }
    return 0;
}`),
      fark: "Tablo her an sıralıdır, sonradan sıralama gerekmez. Yalnız puanı sakladığı için galibiyet sayısını sonradan gösteremez.",
    },
    oz: [
      "Metinleri strcmp ile karşılaştırıyorum.",
      "Eşit puanda sıranın neye göre belirlendiği belli.",
      "Okunan adın uzunluğunu sınırlıyorum.",
    ],
    yanlis: ["< 0;", "> 0;"],
  },
  {
    id: "c.uygulama.olcum-kaydi",
    ad: "Kaç tane geleceği bilinmeyen ölçümler",
    sure: "35–45 dakika",
    senaryo:
      "Bir algılayıcı, sen durdurana kadar ölçüm gönderiyor. Kaç ölçüm geleceği belli değil. Program hepsini saklayıp ortanca değeri bulmalı, bitince aldığı belleği geri vermeli.",
    hedefler: [
      "Diziyi gerektikçe büyütmek",
      "realloc başarısız olunca eski belleği kaybetmemek",
      "Aldığı her belleği bir kez geri vermek",
    ],
    dersler: [
      ["c.k03-while", "while ve do while"],
      ["c.k06-isaretci-ve-dizi", "İşaretçi ve dizi"],
      ["c.k08-malloc-ve-free", "malloc ve free"],
      ["c.k08-buyuyen-dizi", "Büyüyen dizi"],
    ],
    ornekler: [
      { ad: "Beş ölçüm", giris: "7 3 9 1 5", cikis: "Ölçüm: 5\nOrtanca: 5.0" },
      {
        ad: "Çift sayıda ölçüm",
        giris: "4 10 6 8",
        cikis: "Ölçüm: 4\nOrtanca: 7.0",
      },
    ],
    uclar: [
      ["", "Ölçüm yok"],
      ["42", "Ölçüm: 1\nOrtanca: 42.0"],
      ["5 5 5 1 9 9 9 9 2 2 2", "Ölçüm: 11\nOrtanca: 5.0"],
      ["-3 -2", "Ölçüm: 2\nOrtanca: -2.5"],
    ],
    adimlar: [
      {
        ad: "Girdi bitene kadar oku",
        gorev: "scanf 1 döndürdüğü sürece oku.",
        ipuclari: ['while (scanf("%d", &x) == 1) sayı kalmayınca durur.'],
      },
      {
        ad: "Yer kalmadıysa büyüt",
        gorev: "Dizi dolunca sığayı iki katına çıkar.",
        ipuclari: [
          "realloc'un sonucunu önce ayrı bir işaretçiye al; NULL gelirse eski dizi hâlâ geçerlidir.",
          "Boyutu bayt olarak ver: sayı * sizeof *dizi.",
        ],
      },
      {
        ad: "Ortancayı bul",
        gorev:
          "Diziyi sırala. Tek sayıda ölçümde ortadakini, çiftte ortadaki ikisinin ortalamasını bir ondalıkla yaz.",
        ipuclari: ["Ortalama ondalık çıkabilir: 2.0 ile böl."],
      },
      {
        ad: "Belleği geri ver",
        gorev: 'Hiç ölçüm yoksa "Ölçüm yok" yaz. Her durumda free çağır.',
        ipuclari: ["free(NULL) zararsızdır."],
      },
    ],
    baslangic: kod(`
#include <stdio.h>

int main(void) {
    int olcum[4];
    int n = 0;
    int x;
    while (scanf("%d", &x) == 1) {
        olcum[n] = x;  // beşinci ölçüm dizinin dışına yazılır
        n++;
    }
    printf("Ölçüm: %d\\n", n);
    return 0;
}`),
    hatalar: [
      {
        hata: "dizi = realloc(dizi, …) yazmak",
        neden:
          "Yer bulunamazsa sonuç NULL olur ve eski dizinin adresi kaybolur.",
      },
      {
        hata: "Boyutu n yazmak",
        neden: "malloc bayt ister; n tane int için n * sizeof(int) gerekir.",
      },
      {
        hata: "Çift sayıda ölçümde .5 kaybolması",
        neden: "İki int 2'ye bölünmüş; tam sayı bölmesi kalanı atar.",
      },
    ],
    sinirlar: [
      "Hiç ölçüm gelmemesi",
      "Tek ölçüm",
      "Sığanın birkaç kez büyümesi",
      "Eksi değerler",
    ],
    cozum: kod(`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *olcum = NULL;
    size_t n = 0;
    size_t siga = 0;
    int x;

    while (scanf("%d", &x) == 1) {
        if (n == siga) {
            size_t yeni_siga = siga == 0 ? 4 : siga * 2;
            int *yeni = realloc(olcum, yeni_siga * sizeof *yeni);
            if (yeni == NULL) {
                printf("Bellek yetmedi\\n");
                free(olcum);
                return 1;
            }
            olcum = yeni;
            siga = yeni_siga;
        }
        olcum[n] = x;
        n++;
    }

    if (n == 0) {
        printf("Ölçüm yok\\n");
        free(olcum);
        return 0;
    }

    for (size_t i = 1; i < n; i++) {
        int deger = olcum[i];
        size_t j = i;
        while (j > 0 && olcum[j - 1] > deger) {
            olcum[j] = olcum[j - 1];
            j--;
        }
        olcum[j] = deger;
    }

    double ortanca = olcum[n / 2];
    if (n % 2 == 0) {
        ortanca = (olcum[n / 2 - 1] + olcum[n / 2]) / 2.0;
    }
    printf("Ölçüm: %zu\\n", n);
    printf("Ortanca: %.1f\\n", ortanca);
    free(olcum);
    return 0;
}`),
    alternatif: {
      ad: "Hazır sıralama ile",
      kod: kod(`
#include <stdio.h>
#include <stdlib.h>

int karsilastir(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    size_t siga = 8;
    size_t n = 0;
    int *olcum = malloc(siga * sizeof *olcum);
    if (olcum == NULL) {
        printf("Bellek yetmedi\\n");
        return 1;
    }

    int x;
    while (scanf("%d", &x) == 1) {
        if (n == siga) {
            int *yeni = realloc(olcum, 2 * siga * sizeof *olcum);
            if (yeni == NULL) {
                printf("Bellek yetmedi\\n");
                free(olcum);
                return 1;
            }
            olcum = yeni;
            siga *= 2;
        }
        olcum[n++] = x;
    }

    if (n > 0) {
        qsort(olcum, n, sizeof *olcum, karsilastir);
        double ortanca = (olcum[(n - 1) / 2] + olcum[n / 2]) / 2.0;
        printf("Ölçüm: %zu\\n", n);
        printf("Ortanca: %.1f\\n", ortanca);
    } else {
        printf("Ölçüm yok\\n");
    }
    free(olcum);
    return 0;
}`),
      fark: "qsort uzun dizide çok daha hızlıdır. Karşılaştırmada x - y yazılmaz; çok büyük sayılarda çıkarma taşabilir. (n - 1) / 2 ile n / 2, tek sayıda ölçümde aynı gözü gösterir.",
    },
    oz: [
      "realloc sonucunu ayrı bir işaretçiye alıyorum.",
      "Boyutu bayt olarak hesaplıyorum.",
      "Programın her çıkışında bellek geri veriliyor.",
    ],
    yanlis: ["/ 2.0;", "/ 2;"],
  },
  {
    id: "c.uygulama.geri-al",
    ad: "Metin düzenleyicide geri al",
    sure: "35–50 dakika",
    senaryo:
      'Küçük bir metin düzenleyici yazıyorsun. Kullanıcı sözcük ekliyor, vazgeçince "geri" diyor. En son eklenen sözcük önce kalkmalı. Sözcük sayısı önceden bilinmediği için bağlı liste kullanacaksın.',
    hedefler: [
      "Son girenin ilk çıktığı yapıyı kurmak",
      "Düğümü silmeden önce sonrakini saklamak",
      "Bütün düğümleri geri vermek",
    ],
    dersler: [
      ["c.k05-string-h", "Metin fonksiyonları"],
      ["c.k07-struct", "struct"],
      ["c.k08-malloc-ve-free", "malloc ve free"],
      ["c.k08-bagli-liste", "Bağlı liste"],
    ],
    ornekler: [
      {
        ad: "Ekle ve geri al",
        giris: "5\nekle merhaba\nekle dunya\ngeri\nekle ada\nyaz",
        cikis: "Geri alındı: dunya\nada\nmerhaba",
      },
      {
        ad: "Fazladan geri",
        giris: "3\ngeri\nekle a\nyaz",
        cikis: "Geri alınacak bir şey yok\na",
      },
    ],
    uclar: [
      ["1\nyaz", "Boş"],
      [
        "4\nekle x\ngeri\ngeri\nyaz",
        "Geri alındı: x\nGeri alınacak bir şey yok\nBoş",
      ],
      ["4\nekle bir\nekle iki\nekle uc\nyaz", "uc\niki\nbir"],
    ],
    adimlar: [
      {
        ad: "Düğümü tanımla",
        gorev: "Her düğüm bir sözcük ve bir önceki eklenenin adresini taşısın.",
        ipuclari: [
          "struct içinde kendi türüne işaretçi tutulabilir: struct Dugum *alt;",
        ],
      },
      {
        ad: "Ekle",
        gorev: "Yeni düğüm eskisini göstersin, tepe yeni düğüm olsun.",
        ipuclari: [
          "Önce yeni->alt = tepe, sonra tepe = yeni. Ters sırada liste kaybolur.",
        ],
      },
      {
        ad: "Geri al",
        gorev:
          'Kalkan sözcüğü "Geri alındı: sözcük" diye yaz. Liste boşsa "Geri alınacak bir şey yok" yaz.',
        ipuclari: [
          "free edilen düğümün alanı okunamaz; altındakini önce bir değişkene al.",
        ],
      },
      {
        ad: "Yaz ve temizle",
        gorev:
          '"yaz" komutu sözcükleri son eklenenden başlayarak yazar; liste boşsa "Boş" yazar. Program biterken bütün düğümleri geri ver.',
        ipuclari: ["Temizlik, tepe NULL olana kadar geri almaktır."],
      },
    ],
    baslangic: kod(`
#include <stdio.h>
#include <string.h>

typedef struct Dugum {
    char sozcuk[32];
    struct Dugum *alt;
} Dugum;

int main(void) {
    Dugum *tepe = NULL;
    int n = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        char komut[8];
        scanf("%7s", komut);
        if (strcmp(komut, "geri") == 0 && tepe == NULL) {
            printf("Geri alınacak bir şey yok\\n");
        }
    }
    return 0;
}`),
    hatalar: [
      {
        hata: "free(tepe); tepe = tepe->alt; yazmak",
        neden:
          "Geri verilen belleğin alanı okunuyor. Adres free'den önce saklanır.",
      },
      {
        hata: "Sözcüğü yapıya = ile atamaya çalışmak",
        neden: "Dizi atanmaz; sınırı bilinen bir kopyalama gerekir.",
      },
      {
        hata: "Listenin yalnız son sözcüğü göstermesi",
        neden: "Yeni düğümün alt alanına eski tepe yazılmamış.",
      },
    ],
    sinirlar: [
      "Boş listeyi yazdırmak",
      "Boş listede geri almak",
      "Boşaldıktan sonra yeniden kullanmak",
    ],
    cozum: kod(`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct Dugum {
    char sozcuk[32];
    struct Dugum *alt;
} Dugum;

Dugum *ekle(Dugum *tepe, const char *sozcuk) {
    Dugum *yeni = malloc(sizeof *yeni);
    if (yeni == NULL) {
        return tepe;
    }
    snprintf(yeni->sozcuk, sizeof yeni->sozcuk, "%s", sozcuk);
    yeni->alt = tepe;
    return yeni;
}

Dugum *cikar(Dugum *tepe) {
    Dugum *alt = tepe->alt;
    free(tepe);
    return alt;
}

int main(void) {
    Dugum *tepe = NULL;
    int n = 0;
    if (scanf("%d", &n) != 1) {
        return 0;
    }
    for (int i = 0; i < n; i++) {
        char komut[8];
        char sozcuk[32];
        if (scanf("%7s", komut) != 1) {
            break;
        }
        if (strcmp(komut, "ekle") == 0) {
            if (scanf("%31s", sozcuk) == 1) {
                tepe = ekle(tepe, sozcuk);
            }
        } else if (strcmp(komut, "geri") == 0) {
            if (tepe == NULL) {
                printf("Geri alınacak bir şey yok\\n");
            } else {
                printf("Geri alındı: %s\\n", tepe->sozcuk);
                tepe = cikar(tepe);
            }
        } else {
            if (tepe == NULL) {
                printf("Boş\\n");
            }
            for (Dugum *d = tepe; d != NULL; d = d->alt) {
                printf("%s\\n", d->sozcuk);
            }
        }
    }
    while (tepe != NULL) {
        tepe = cikar(tepe);
    }
    return 0;
}`),
    alternatif: {
      ad: "Büyüyen dizi ile yığın",
      kod: kod(`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    char sozcuk[32];
} Kayit;

int main(void) {
    Kayit *yigin = NULL;
    size_t adet = 0;
    size_t siga = 0;
    int n = 0;
    if (scanf("%d", &n) != 1) {
        return 0;
    }
    for (int i = 0; i < n; i++) {
        char komut[8];
        if (scanf("%7s", komut) != 1) {
            break;
        }
        if (strcmp(komut, "ekle") == 0) {
            if (adet == siga) {
                size_t yeni_siga = siga * 2 + 4;
                Kayit *yeni = realloc(yigin, yeni_siga * sizeof *yeni);
                if (yeni == NULL) {
                    break;
                }
                yigin = yeni;
                siga = yeni_siga;
            }
            if (scanf("%31s", yigin[adet].sozcuk) == 1) {
                adet++;
            }
        } else if (strcmp(komut, "geri") == 0) {
            if (adet == 0) {
                printf("Geri alınacak bir şey yok\\n");
            } else {
                adet--;
                printf("Geri alındı: %s\\n", yigin[adet].sozcuk);
            }
        } else if (adet == 0) {
            printf("Boş\\n");
        } else {
            for (size_t j = adet; j > 0; j--) {
                printf("%s\\n", yigin[j - 1].sozcuk);
            }
        }
    }
    free(yigin);
    return 0;
}`),
      fark: "Kayıtlar bellekte yan yanadır ve tek free yeter. Büyürken bütün kayıtlar taşınabilir; bağlı listede yalnız yeni düğüm için yer alınır.",
    },
    oz: [
      "Geri verdiğim düğümün alanını okumuyorum.",
      "Boş listede geri alma programı bozmuyor.",
      "Program biterken hiçbir düğüm bellekte kalmıyor.",
    ],
    yanlis: ["yeni->alt = tepe;", "yeni->alt = NULL;"],
  },
  ...IS_C,
];
