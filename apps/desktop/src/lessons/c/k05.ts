/** K05 Diziler ve metinler: dizi, karakter dizisi, string.h, satır okuma. */
import {
  basvuru,
  bolum,
  cert,
  ders,
  dersler,
  int,
  pick,
  r,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("k05-diziler", {
    neden:
      "Otuz öğrencinin notu için otuz ayrı değişken yazılmaz. Dizi, aynı türden değerleri art arda tutar ve numarayla ulaştırır.",
    nerede: "Not listesi, ölçüm kayıtları, oyun tahtası, piksel satırı.",
    hedefler: [
      "Dizi bildirir ve ilk değer verir.",
      "Geçerli indisleri bilir.",
      "Diziyi adetiyle birlikte fonksiyona verir.",
    ],
    on: ["k04-ozyineleme"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Art arda duran değerler",
        "int notlar[4] dört tam sayılık yer ayırır. İndisler 0’dan başlar: ilk eleman notlar[0], sonuncusu notlar[3]. Boyut sonradan değişmez.",
        r`
        int notlar[4] = {70, 85, 90, 65};
        notlar[1] = 88;
        printf("%d %d\n", notlar[0], notlar[1]);
        int toplam = 0;
        for (int i = 0; i < 4; i++) {
            toplam += notlar[i];
        }
        printf("%.2f\n", toplam / 4.0);
        `,
        "70 88\n78.25",
      ),
      bolum(
        "Sınırın dışı",
        "Üç elemanlı dizide geçerli indisler 0, 1 ve 2’dir. C sınırı denetlemez; dışarı çıkan kod başka bir değişkenin yerini okur ya da bozar. Bu laboratuvar programı durdurup satırı gösterir. Kendi bilgisayarında çoğu kez hiçbir uyarı görmezsin.",
        r`
        #include <stdio.h>

        int main(void) {
            int v[3] = {1, 2, 3};
            for (int i = 0; i <= 3; i++) {
                printf("%d\n", v[i]);
            }
            return 0;
        }
        `,
        "1\n2\n3",
        { tuzak: ["diziSiniri", 6] },
      ),
    ],
    ayrinti: [
      bolum(
        "Eksik ilk değerler sıfırdır",
        "Listede verilmeyen elemanlar 0 olur. {0} bütün diziyi sıfırlamanın kısa yoludur. Hiç liste yazmazsan yerel dizinin içeriği belirsizdir.",
        r`
        int a[5] = {3, 4};
        int b[] = {10, 20, 30};   // boyut listeden bulunur
        printf("%d %d\n", a[1], a[4]);
        printf("%zu\n", sizeof b / sizeof b[0]);
        `,
        "4 0\n3",
      ),
      bolum(
        "Fonksiyona verince boyut kaybolur",
        "Fonksiyona dizinin kendisi değil, ilk elemanın adresi gider. İçeride sizeof kullanılamaz; adet ayrı parametreyle verilir. Adres gittiği için fonksiyon asıl diziyi değiştirebilir.",
        r`
        #include <stdio.h>

        int en_buyuk(const int d[], int adet) {
            int en = d[0];
            for (int i = 1; i < adet; i++) {
                if (d[i] > en) en = d[i];
            }
            return en;
        }

        int main(void) {
            int sicaklik[] = {21, 27, 19, 25};
            printf("%d\n", en_buyuk(sicaklik, 4));
            return 0;
        }
        `,
        "27",
      ),
      bolum(
        "İki boyutlu dizi",
        "int tahta[2][3] iki satır, üç sütundur. Bellekte satırlar art arda durur. Dış döngü satırı, iç döngü sütunu gezer.",
        r`
        int tahta[2][3] = {{1, 2, 3}, {4, 5, 6}};
        for (int s = 0; s < 2; s++) {
            for (int k = 0; k < 3; k++) {
                printf("%d ", tahta[s][k]);
            }
            printf("\n");
        }
        `,
        "1 2 3\n4 5 6",
      ),
    ],
    terimler: [
      ["dizi", "array", "Aynı türden, art arda duran değerler."],
      ["indis", "index", "Elemanın sıra numarası; 0’dan başlar."],
      [
        "sınır dışı erişim",
        "out-of-bounds access",
        "Dizinin yeri dışındaki belleğe ulaşma.",
      ],
      [
        "iki boyutlu dizi",
        "two-dimensional array",
        "Satır ve sütunla ulaşılan dizi.",
      ],
    ],
    hatalar: [
      [
        "i <= adet yazmak",
        "Son geçerli indis adet - 1’dir.",
        "i < adet kullan.",
      ],
      [
        "Diziyi = ile kopyalamak",
        "Dizi adı atamanın solunda olamaz.",
        "Elemanları döngüyle ya da memcpy ile kopyala.",
      ],
      [
        "İki diziyi == ile karşılaştırmak",
        "Adresler karşılaştırılır, içerik değil.",
        "Elemanları tek tek karşılaştır.",
      ],
    ],
    gercek: [
      "Bir haftanın sıcaklık ölçümleri yedi elemanlı double dizide tutulur.",
      "Gri tonlu görüntü, piksel parlaklıklarından oluşan iki boyutlu dizidir.",
    ],
    kavram: [
      {
        s: "int d[8]; dizisinin son elemanı hangisidir?",
        d: "d[7]",
        y: {
          "d[8]": "Bu, dizinin dışıdır.",
          "d[-1]": "C’de eksi indis sondan saymaz; dizinin önünü gösterir.",
        },
        n: "İndis 0’dan başlar, 7’de biter.",
        i: "Sekiz tane numara say.",
      },
      {
        s: "Sınır dışı okuma C’de neye yol açar?",
        d: "Sonucu tanımsızdır",
        y: {
          "Her zaman 0 verir": "Orada başka bir değer olabilir.",
          "Derleyici her zaman engeller":
            "İndis çoğu kez çalışırken belli olur.",
        },
        n: "Program çökebilir, yanlış sayı verebilir ya da çalışıyor görünebilir.",
        i: "C sınırı denetler mi?",
      },
      {
        s: "Fonksiyona dizi verirken neden adet de verilir?",
        d: "Fonksiyon yalnız ilk elemanın adresini alır",
        y: {
          "Dizi kopyalandığı için": "Dizi kopyalanmaz.",
          "printf istediği için": "printf ile ilgisi yok.",
        },
        n: "Adresten kaç eleman olduğu anlaşılmaz.",
        i: "sizeof içeride neyi verir?",
      },
    ],
    cikti: [
      (z) => {
        const l = [int(z, 1, 9), int(z, 1, 9), int(z, 1, 9), int(z, 1, 9)];
        return {
          k: r`
          int d[] = {${l.join(", ")}};
          for (int i = 3; i >= 0; i--) {
              printf("%d ", d[i]);
          }
          printf("\n");
          `,
          c: [...l].reverse().join(" "),
          n: "Son indisten başa doğru gezilir.",
          i: "i 3’ten 0’a iner.",
        };
      },
      {
        k: r`
        int d[4] = {5};
        printf("%d %d\n", d[0], d[3]);
        `,
        c: "5 0",
        n: "Verilmeyen elemanlar 0’dır.",
        i: "Listede tek değer var.",
        t: [["5 5", "5 yalnız ilk elemana yazılır."]],
      },
      (z) => {
        const a = int(z, 2, 9);
        return {
          k: r`
          #include <stdio.h>

          void katla(int d[], int n) {
              for (int i = 0; i < n; i++) d[i] *= 2;
          }

          int main(void) {
              int d[] = {${a}, ${a + 1}};
              katla(d, 2);
              printf("%d %d\n", d[0], d[1]);
              return 0;
          }
          `,
          c: `${a * 2} ${a * 2 + 2}`,
          n: "Dizinin adresi gittiği için asıl dizi değişir.",
          i: "Dizi kopyalanır mı?",
          t: [
            [
              `${a} ${a + 1}`,
              "Sayı değil dizi verildi; fonksiyon asıl elemanları değiştirir.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Döngü sınırını doğru yaz.",
        k: r`
        int d[3] = {4, 5, 6};
        for (int i = 0; i ___ 3; i++) {
            printf("%d\n", d[i]);
        }
        `,
        a: [["<", "!="]],
        c: "4\n5\n6",
        n: "3 numaralı eleman yoktur.",
        i: "Son indis 2.",
        t: [[0, ["<="], "d[3] dizinin dışıdır; program durur."]],
      },
      {
        s: "Eleman sayısını hesapla.",
        k: r`
        int d[] = {7, 7, 7, 7, 7};
        printf("%zu\n", sizeof d / sizeof ___);
        `,
        a: [["d[0]", "*d", "(int)"]],
        c: "5",
        n: "Bütün boyut, bir elemanın boyutuna bölünür.",
        i: "Tek bir elemanın boyutu gerekir.",
        t: [[0, ["d"], "Boyut kendisine bölünürse 1 çıkar."]],
      },
      {
        s: "Son elemana ulaş.",
        k: r`
        int d[6] = {1, 2, 3, 4, 5, 60};
        printf("%d\n", d[___]);
        `,
        a: [["5", "6 - 1"]],
        c: "60",
        n: "Altı elemanın sonuncusu 5 numaradır.",
        i: "Adet eksi bir.",
        t: [[0, ["6"], "Bu indis dizinin dışında."]],
      },
    ],
    kaynaklar: [
      basvuru("language/array", "Diziler"),
      cert("ARR30-C", "Dizi sınırı"),
    ],
  }),

  ders("k05-metinler", {
    neden:
      "C’de ayrı bir metin türü yoktur. Metin, sonunda sıfır karakteri duran bir karakter dizisidir; bu sıfırı unutmak en ünlü C hatasıdır.",
    nerede: "Ad, dosya yolu, komut, ağdan gelen satır.",
    hedefler: [
      "Sonlandırıcı sıfırın yerini gösterir.",
      "Dizinin boyunu metnin boyundan ayırır.",
      "Metni karakter karakter gezer.",
    ],
    on: ["k05-diziler"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "Sondaki gizli sıfır",
        "\"Ada\" üç harftir ama bellekte dört bayt tutar: 'A', 'd', 'a' ve '\\0'. printf ve strlen metnin bittiğini bu sıfırdan anlar.",
        r`
        #include <string.h>
        char ad[] = "Ada";
        printf("%s\n", ad);
        printf("dizi %zu, metin %zu\n", sizeof ad, strlen(ad));
        printf("%d\n", ad[3]);
        `,
        "Ada\ndizi 4, metin 3\n0",
      ),
      bolum(
        "Gezmek ve değiştirmek",
        "Döngü sıfıra gelince durur; boyu bilmen gerekmez. Dizideki harfler değiştirilebilir.",
        r`
        #include <ctype.h>
        char s[] = "istanbul 34";
        for (int i = 0; s[i] != '\0'; i++) {
            s[i] = (char)toupper((unsigned char)s[i]);
        }
        printf("%s\n", s);
        `,
        "ISTANBUL 34",
        {
          not: "toupper yalnız İngiliz alfabesini çevirir; Türkçe i harfi İ olmaz.",
        },
      ),
    ],
    ayrinti: [
      bolum(
        "Dizi mi, işaretçi mi?",
        'char a[] = "ev"; değiştirilebilir bir kopya oluşturur. const char *p = "ev"; programın salt okunur bölümündeki metni gösterir; onu değiştirmeye çalışmak tanımsızdır. Bu yüzden const yaz.',
        r`
        char a[] = "ev";
        const char *p = "ev";
        a[0] = 'E';
        printf("%s %s\n", a, p);
        p = "okul";              // başka bir metni gösterebilir
        printf("%s\n", p);
        `,
        "Ev ev\nokul",
      ),
      bolum(
        "Türkçe harfler birden çok bayttır",
        "UTF-8’de ş, ğ, İ gibi harfler iki bayt tutar. strlen harf değil bayt sayar. toupper da yalnız tek baytlık harfleri çevirir: i harfini İ değil I yapar, ş harfine dokunmaz.",
        r`
        #include <string.h>
        printf("%zu %zu\n", strlen("kus"), strlen("kuş"));
        `,
        "3 4",
      ),
      bolum(
        "Yer hesabı",
        "En çok 20 baytlık bir ad için 21 yer gerekir: biri sonlandırıcıya. Diziyi bu hesapla aç.",
        r`
        char kod[4] = "TR1";     // 3 harf + 1 sıfır
        kod[2] = '9';
        printf("%s %zu\n", kod, sizeof kod);
        `,
        "TR9 4",
      ),
    ],
    terimler: [
      ["karakter dizisi", "character array", "Metni tutan char dizisi."],
      [
        "sonlandırıcı sıfır",
        "null terminator",
        "Metnin bittiğini gösteren '\\0' karakteri.",
      ],
      [
        "metin sabiti",
        "string literal",
        "Çift tırnak içinde yazılan, değiştirilmeyen metin.",
      ],
    ],
    hatalar: [
      [
        "Sonlandırıcıya yer bırakmamak",
        "strlen ve printf dizinin dışına okur.",
        "Boyutu metin uzunluğundan bir fazla seç.",
      ],
      [
        "Metinleri == ile karşılaştırmak",
        "Adresler karşılaştırılır.",
        "strcmp kullan.",
      ],
      [
        "Çift ve tek tırnağı karıştırmak",
        "\"A\" iki baytlık metin, 'A' tek karakterdir.",
        "Tek karakterde tek tırnak yaz.",
      ],
    ],
    gercek: [
      "Kargo takip numarası sabit uzunluklu bir char dizisinde tutulur.",
      "HTTP istemcisi gelen başlığı satır satır karakter dizisine alır.",
    ],
    kavram: [
      {
        s: '"kalem" metni bellekte kaç bayt tutar?',
        d: "6",
        y: { "5": "Sondaki sıfırı da say.", "10": "Her harf bir bayttır." },
        n: "Beş harf ve bir sonlandırıcı.",
        i: "Gizli karakter.",
      },
      {
        s: "strlen neyi sayar?",
        d: "Sıfıra kadar olan baytları",
        y: {
          "Dizinin tamamını": "Onu sizeof verir.",
          "Sıfır dahil baytları": "Sonlandırıcı sayılmaz.",
        },
        n: "'\\0' görünce durur.",
        i: "Ada için 3 vermişti.",
      },
      {
        s: "const char *p = \"ev\"; p[0] = 'E'; ne olur?",
        d: "Derleme hatası",
        y: {
          "p Ev olur": "Metin sabiti değiştirilemez.",
          "Hiçbir şey olmaz": "Derleyici const’u denetler.",
        },
        n: "const, yanlış atamayı derleme anında yakalar.",
        i: "const ne demekti?",
      },
    ],
    cikti: [
      (z) => {
        const s = pick(z, ["kalem", "defter", "masa", "okul"]);
        const n = int(z, 1, 3);
        return {
          k: r`
          char s[] = "${s}";
          s[${n}] = '\0';
          printf("%s\n", s);
          `,
          c: s.slice(0, n),
          n: "printf ilk sıfırda durur.",
          i: `Metin ${n}. indiste bitiyor.`,
          t: [[s, "Araya konan sıfır metni kısaltır."]],
        };
      },
      {
        k: r`
        #include <string.h>
        char s[20] = "abc";
        printf("%zu %zu\n", strlen(s), sizeof s);
        `,
        c: "3 20",
        n: "strlen metni, sizeof ayrılan yeri ölçer.",
        i: "Dizi 20 bayt.",
        t: [["3 4", "sizeof dizinin bildirilen boyutunu verir."]],
      },
      {
        k: r`
        char s[] = "a1b22";
        int n = 0;
        for (int i = 0; s[i]; i++) {
            if (s[i] >= '0' && s[i] <= '9') n++;
        }
        printf("%d\n", n);
        `,
        c: "3",
        n: "Koşul s[i], sıfırda yanlış olur. Üç rakam vardır.",
        i: "Rakamları say.",
      },
    ],
    bosluk: [
      {
        s: "Metnin sonuna gelince dur.",
        k: r`
        char s[] = "ev";
        int n = 0;
        while (s[n] != ___) {
            n++;
        }
        printf("%d\n", n);
        `,
        a: [["'\\0'", "0"]],
        c: "2",
        n: "Metin '\\0' ile biter.",
        i: "Sonlandırıcı karakter.",
        t: [[0, ["'0'"], "'0' rakam karakteridir, kodu 48’dir."]],
      },
      {
        s: "“kod” metnine tam yetecek yeri ayır.",
        k: r`
        char s[___] = "kod";
        printf("%s %zu\n", s, sizeof s);
        `,
        a: [["4"]],
        c: "kod 4",
        n: "Üç harf ve sıfır için dört bayt gerekir.",
        i: "Harf sayısı artı bir.",
        t: [[0, ["3"], "Sonlandırıcıya yer kalmaz."]],
      },
      {
        s: "Metnin ilk harfini değiştir.",
        k: r`
        char s[] = "kedi";
        s[___] = 'y';
        printf("%s\n", s);
        `,
        a: [["0"]],
        c: "yedi",
        n: "İlk harfin indisi 0’dır.",
        i: "İndisler nereden başlar?",
        t: [[0, ["1"], "İkinci harf değişir: kydi."]],
      },
    ],
    kaynaklar: [
      basvuru("string/byte", "Karakter dizileri"),
      cert("STR31-C", "Yeterli yer ayırma"),
    ],
  }),

  ders("k05-string-h", {
    neden:
      "Metin kopyalama, birleştirme ve karşılaştırma için hazır fonksiyonlar vardır. Hangisinin sınır denetlediğini bilmek taşmayı önler.",
    nerede: "Ad birleştirme, komut çözme, arama, dosya yolu kurma.",
    hedefler: [
      "strcmp sonucunu doğru yorumlar.",
      "snprintf ile güvenli birleştirir.",
      "strstr ve strchr ile arar.",
    ],
    on: ["k05-metinler"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "Karşılaştırma: strcmp",
        "strcmp eşitlikte 0 döndürür. İlk metin sözlük sırasında önceyse eksi, sonraysa artı sayı gelir. Eşitlik sorusu == 0 ile yazılır.",
        r`
        #include <string.h>
        const char *komut = "kaydet";
        if (strcmp(komut, "kaydet") == 0) {
            printf("kaydediliyor\n");
        }
        printf("%d %d\n", strcmp("ali", "veli") < 0, strcmp("b", "a") > 0);
        `,
        "kaydediliyor\n1 1",
      ),
      bolum(
        "Birleştirme: snprintf",
        "snprintf printf gibi çalışır ama sonucu diziye yazar ve verdiğin sınırı aşmaz. Dönüş değeri, sınır olmasa yazılacak uzunluktur; büyükse metin kesilmiştir.",
        r`
        char yol[32];
        int n = snprintf(yol, sizeof yol, "%s/%s.txt", "belgeler", "rapor");
        printf("%s (%d)\n", yol, n);
        `,
        "belgeler/rapor.txt (18)",
      ),
    ],
    ayrinti: [
      bolum(
        "Kesildi mi?",
        "Dönüş değeri dizinin boyutuna eşit ya da büyükse sığmamıştır. Sessizce devam etmek yerine bunu ele al.",
        r`
        char kisa[6];
        int n = snprintf(kisa, sizeof kisa, "%s", "Karabük");
        if (n >= (int)sizeof kisa) {
            printf("sığmadı: %s\n", kisa);
        }
        `,
        "sığmadı: Karab",
      ),
      bolum(
        "Arama",
        "strchr bir karakteri, strstr bir metni arar. Bulduğu yerin adresini, bulamazsa NULL döndürür. Adresten metnin başını çıkarmak sıra numarasını verir.",
        r`
        #include <string.h>
        const char *posta = "ada@ornek.com";
        const char *et = strchr(posta, '@');
        if (et != NULL) {
            printf("%d: %s\n", (int)(et - posta), et + 1);
        }
        printf("%d\n", strstr(posta, "deneme") == NULL);
        `,
        "3: ornek.com\n1",
      ),
      bolum(
        "Sık kullanılanlar",
        "strcpy ve strcat hedefin boyunu bilmez; taşma kaynağıdır. Aynı işi snprintf ile yap.",
        undefined,
        undefined,
        tablo(
          ["Fonksiyon", "Görevi", "Not"],
          ["strlen(s)", "Uzunluk", "Sıfırı saymaz"],
          ["strcmp(a, b)", "Karşılaştırma", "Eşitse 0"],
          ["strncmp(a, b, n)", "İlk n baytı karşılaştırma", "Önek denetimi"],
          ["strchr(s, c)", "Karakter arama", "Yoksa NULL"],
          ["strstr(s, p)", "Metin arama", "Yoksa NULL"],
          ["memcpy(h, k, n)", "n bayt kopyalama", "Alanlar çakışmamalı"],
          ["strcpy, strcat", "Kopyalama, ekleme", "Sınır denetlemez"],
        ),
      ),
    ],
    terimler: [
      [
        "sözlük sırası",
        "lexicographic order",
        "Karakter kodlarına göre sıralama.",
      ],
      ["önek", "prefix", "Metnin başındaki parça."],
      ["arabellek", "buffer", "Verinin geçici tutulduğu bellek alanı."],
    ],
    hatalar: [
      [
        "if (strcmp(a, b)) ile eşitlik sormak",
        "Eşitlikte 0, yani yanlış döner.",
        "strcmp(a, b) == 0 yaz.",
      ],
      [
        "strcat ile yer hesabı yapmadan eklemek",
        "Dizinin sonrası bozulur.",
        "snprintf kullan ve dönüşünü denetle.",
      ],
      [
        "strstr sonucunu denetlemeden kullanmak",
        "Bulamazsa NULL gelir.",
        "Önce != NULL sor.",
      ],
    ],
    gercek: [
      "Komut satırı aracı ilk sözcüğü strcmp ile bilinen komutlarla karşılaştırır.",
      "Günlük çözümleyici her satırda strstr ile “ERROR” arar.",
    ],
    kavram: [
      {
        s: 'strcmp("a", "a") ne döndürür?',
        d: "0",
        y: {
          "1": "1 eşit anlamına gelmez; pozitif sayı sıralama bildirir.",
          true: "C’de sonuç sayıdır ve eşitlik 0’dır.",
        },
        n: "0 “fark yok” demektir.",
        i: "Farkı düşün.",
      },
      {
        s: "Hangisi hedef dizinin sınırını bilir?",
        d: "snprintf",
        y: {
          strcpy: "Yalnız iki adres alır, boyut almaz.",
          strcat: "Boyut bilgisi yoktur.",
        },
        n: "İkinci parametresi boyuttur.",
        i: "Hangisine sizeof veriliyor?",
      },
      {
        s: "strchr aradığını bulamazsa ne döner?",
        d: "NULL",
        y: {
          "-1": "Sıra değil adres döndürür.",
          "Boş metin": "Adres yoktur; NULL gelir.",
        },
        n: "Sonuç kullanılmadan önce denetlenir.",
        i: "Hiçbir yeri göstermeyen adres.",
      },
    ],
    cikti: [
      (z) => {
        const [a, b] = [pick(z, ["elma", "armut"]), pick(z, ["elma", "muz"])];
        return {
          k: r`
          #include <string.h>
          printf("%d\n", strcmp("${a}", "${b}") == 0);
          `,
          c: a === b ? "1" : "0",
          n: "Eşitlik sonucu 1, farklılık 0 yazar.",
          i: "İki metin aynı mı?",
        };
      },
      {
        k: r`
        char s[5];
        snprintf(s, sizeof s, "%s", "merhaba");
        printf("%s\n", s);
        `,
        c: "merh",
        n: "Beş baytın biri sonlandırıcıya ayrılır.",
        i: "Kaç harf sığar?",
        t: [
          ["merha", "Sıfıra yer kalmalı; dört harf yazılır."],
          ["merhaba", "snprintf sınırda keser."],
        ],
      },
      {
        k: r`
        #include <string.h>
        const char *s = "2026-12-26";
        const char *p = strchr(s, '-');
        printf("%s\n", p + 1);
        `,
        c: "12-26",
        n: "strchr ilk tireyi bulur; +1 onu atlar.",
        i: "İlk tire nerede?",
        t: [
          [
            "26",
            "strchr soldan ilk eşleşmeyi verir; sonuncusunu strrchr bulur.",
          ],
        ],
      },
    ],
    bosluk: [
      {
        s: "İki metnin eşit olduğunu denetle.",
        k: r`
        #include <string.h>
        if (strcmp("evet", "evet") == ___) {
            printf("aynı\n");
        }
        `,
        a: [["0"]],
        c: "aynı",
        n: "Eşitlikte 0 döner.",
        i: "Fark yoksa…",
        t: [[0, ["1"], "1 eşitlik değil, sıralama farkı olabilir."]],
      },
      {
        s: "Sınırı bilen fonksiyonla ad ve soyadı birleştir.",
        k: r`
        char tam[20];
        ___(tam, sizeof tam, "%s %s", "Ada", "Kaya");
        printf("%s\n", tam);
        `,
        a: [["snprintf"]],
        c: "Ada Kaya",
        n: "snprintf en çok 20 bayt yazar.",
        i: "“n” harfi sınırı anlatır.",
        t: [[0, ["sprintf"], "sprintf boyut almaz; yazım da uymaz."]],
      },
      {
        s: "Metin bulunduysa bildir.",
        k: r`
        #include <string.h>
        if (strstr("disk hatası", "hata") != ___) {
            printf("bulundu\n");
        }
        `,
        a: [["NULL", "0"]],
        c: "bulundu",
        n: "Bulamazsa NULL döner.",
        i: "Boş adres.",
      },
    ],
    kaynaklar: [
      basvuru("string/byte/strcmp", "strcmp"),
      basvuru("io/fprintf", "snprintf"),
      cert("STR31-C", "Yeterli yer ayırma"),
    ],
  }),

  ders("k05-satir-okuma", {
    neden:
      "scanf boşlukta durur ve yanlış girdiyi akışta bırakır. Satırı bütün okuyup sonra çözmek hem güvenli hem anlaşılırdır.",
    nerede: "Ad soyad sorma, menü, ayar dosyası okuma.",
    hedefler: [
      "fgets ile satır okur.",
      "Sondaki satır sonunu siler.",
      "strtol ile sayıyı denetleyerek çevirir.",
    ],
    on: ["k05-string-h"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "fgets: sınırı bilen okuma",
        "fgets(dizi, boyut, stdin) en çok boyut - 1 bayt okur ve sıfır ekler. Satır sığarsa sondaki \\n de diziye girer; strcspn ile yerini bulup sileriz. Girdi bitince NULL döner.",
        r`
        #include <string.h>
        char ad[40];
        printf("Adın soyadın: ");
        if (fgets(ad, sizeof ad, stdin) != NULL) {
            ad[strcspn(ad, "\n")] = '\0';
            printf("[%s]\n", ad);
        }
        `,
        "Adın soyadın: [Ada Kaya]",
        { input: ["Ada Kaya"] },
      ),
      bolum(
        "Metinden sayıya: strtol",
        "atoi yanlış girdide sessizce 0 verir. strtol ise çözmenin bittiği yeri de bildirir; oradan hiç ilerlenmediğini ya da arkada artık karakter kaldığını anlarsın.",
        r`
        #include <stdlib.h>
        const char *girdi = "42 adet";
        char *son;
        long n = strtol(girdi, &son, 10);
        printf("%ld, kalan: [%s]\n", n, son);
        `,
        "42, kalan: [ adet]",
      ),
    ],
    ayrinti: [
      bolum(
        "Doğru yazana kadar sor",
        "Satırı oku, çevir, denetle. Yanlışsa uyarıp yeniden sor. Her okuma yeni bir satır aldığı için döngü takılmaz. Diziye sığmayan uzun bir satırın kalanı ise sonraki okumada gelir.",
        r`
        #include <stdio.h>
        #include <stdlib.h>

        int main(void) {
            char satir[32];
            while (fgets(satir, sizeof satir, stdin) != NULL) {
                char *son;
                long n = strtol(satir, &son, 10);
                if (son != satir && *son == '\n' && n > 0) {
                    printf("Tamam: %ld\n", n);
                    return 0;
                }
                printf("Artı bir tam sayı yaz.\n");
            }
            return 0;
        }
        `,
        "Artı bir tam sayı yaz.\nArtı bir tam sayı yaz.\nTamam: 12",
        { input: ["on", "-4", "12"] },
      ),
      bolum(
        "gets neden yok?",
        "Eski gets fonksiyonu boyut almazdı ve taşmaya açıktı; C11 ile dilden çıkarıldı. Eski bir örnekte görürsen fgets’e çevir.",
      ),
    ],
    terimler: [
      [
        "akış",
        "stream",
        "Verinin sırayla okunup yazıldığı kanal: stdin, stdout.",
      ],
      [
        "girdi doğrulama",
        "input validation",
        "Gelen değerin beklenen biçimde olduğunu denetleme.",
      ],
      [
        "arabellek taşması",
        "buffer overflow",
        "Ayrılan yerden fazla veri yazılması.",
      ],
    ],
    hatalar: [
      [
        "Sondaki \\n’yi silmemek",
        'strcmp(ad, "Ada") eşit çıkmaz.',
        "strcspn ile yerini bul ve sıfır yaz.",
      ],
      [
        "scanf’ten hemen sonra fgets kullanmak",
        "scanf’in bıraktığı Enter okunur, satır boş gelir.",
        "Bütün girdiyi fgets ile al.",
      ],
      [
        "atoi’ye güvenmek",
        "“elma” ile “0” aynı sonucu verir.",
        "strtol ve bitiş işaretçisini kullan.",
      ],
    ],
    gercek: [
      "Ayar okuyucu dosyayı fgets ile satır satır alır, # ile başlayanı atlar.",
      "Bankamatik benzetimi tutarı strtol ile çevirir, artık karakter varsa reddeder.",
    ],
    kavram: [
      {
        s: "fgets(s, 10, stdin) en çok kaç karakter okur?",
        d: "9",
        y: {
          "10": "Bir yer sonlandırıcıya kalır.",
          Sınırsız: "Sınır ikinci parametredir.",
        },
        n: "Boyut eksi bir.",
        i: "Sıfıra yer gerekir.",
      },
      {
        s: "strtol’dan sonra son == satir ise ne anlaşılır?",
        d: "Hiç rakam okunamadı",
        y: {
          "Sayı 0’dı": "0 okunsaydı son ilerlerdi.",
          "Satır bitti": "Satırın başında kalındı.",
        },
        n: "Bitiş yeri başlangıçla aynıysa çözme ilerlememiştir.",
        i: "son nereyi gösteriyor?",
      },
      {
        s: "fgets girdi bitince ne döndürür?",
        d: "NULL",
        y: {
          "Boş metin": 'Boş satırda "\\n" gelir; bitişte NULL.',
          "-1": "Adres döndüren fonksiyondur.",
        },
        n: "Döngü koşulu bu yüzden != NULL’dır.",
        i: "Adres yok.",
      },
    ],
    cikti: [
      {
        k: r`
        #include <string.h>
        char s[20];
        if (fgets(s, sizeof s, stdin)) {
            printf("%zu\n", strlen(s));
        }
        `,
        g: ["Ada"],
        c: "4",
        n: "Üç harf ve satır sonu.",
        i: "Enter de okunur.",
        t: [["3", "Sondaki \\n de dizidedir."]],
      },
      (z) => {
        const n = int(z, 10, 99);
        return {
          k: r`
          #include <stdlib.h>
          char *son;
          long n = strtol("${n}kg", &son, 10);
          printf("%ld %s\n", n + 1, son);
          `,
          c: `${n + 1} kg`,
          n: "Rakamlar çevrilir, son ilk rakam olmayan yeri gösterir.",
          i: "Çözme nerede durur?",
        };
      },
      {
        k: r`
        #include <string.h>
        char s[] = "evet\n";
        s[strcspn(s, "\n")] = '\0';
        printf("[%s]\n", s);
        `,
        c: "[evet]",
        n: "strcspn satır sonunun yerini verir; oraya sıfır yazılır.",
        i: "\\n’nin yerine ne geldi?",
      },
    ],
    bosluk: [
      {
        s: "Satırı klavyeden oku.",
        k: r`
        char s[20] = "yok";
        if (fgets(s, sizeof s, ___) == NULL) {
            printf("%s\n", s);
        }
        `,
        a: [["stdin"]],
        c: "yok",
        n: "stdin standart girdidir; burada girdi boş olduğu için NULL döner.",
        i: "“standard input”.",
      },
      {
        s: "Satır sonunun yerine sonlandırıcı yaz.",
        k: r`
        #include <string.h>
        char s[] = "Can\n";
        s[___(s, "\n")] = '\0';
        printf("%s!\n", s);
        `,
        a: [["strcspn"]],
        c: "Can!",
        n: "strcspn, verilen karakterlerden ilkinin yerini bulur.",
        i: "“str” ile başlayan, “span” içeren ad.",
        t: [[0, ["strlen"], "strlen sonu verir; \\n silinmez."]],
      },
      {
        s: "Metni onluk tabanda sayıya çevir.",
        k: r`
        #include <stdlib.h>
        long n = strtol("250", NULL, ___);
        printf("%ld\n", n * 2);
        `,
        a: [["10"]],
        c: "500",
        n: "Üçüncü parametre sayı tabanıdır.",
        i: "Günlük hayatta kullandığımız taban.",
        t: [[0, ["16"], "Onaltılık çözülür: n 592 olur, ekrana 1184 yazılır."]],
      },
    ],
    kaynaklar: [
      basvuru("io/fgets", "fgets"),
      basvuru("string/byte/strtol", "strtol"),
      cert("ERR34-C", "Sayı çevirme hatalarını denetleme"),
    ],
  }),
);
