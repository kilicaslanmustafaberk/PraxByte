/** C terimlerinin sözlük ekleri (0.9.7): örnek, neden, sık hata ve karıştırılan kavram. Örnekler c-dogrula.mjs ile derlenip çalıştırılır. */
import { terimEki } from "./terimEkleri.ts";
import type { TerimEki } from "./terimler.ts";

const t = terimEki;

export const C_TERIMLERI: Record<string, TerimEki> = {
  "c|standard library": t(
    `#include <string.h>\nprintf("%zu\\n", strlen("kod"));`,
    "Sık işleri yeniden yazmadan, her derleyicide aynı biçimde yaparsın.",
    "Fonksiyonu kullanıp başlığını eklememek. Derleyici adı tanımaz.",
  ),
  "c|main function": t(
    `#include <stdio.h>\n\nint main(void) {\n    printf("başladı\\n");\n    return 0;\n}`,
    "İşletim sistemi programı buradan başlatır.",
    "Main diye büyük harfle yazmak. Bağlayıcı main adını arar.",
  ),
  "c|linker": t(
    `#include <stdio.h>\n\nint iki(void);\n\nint main(void) {\n    printf("%d\\n", iki());\n    return 0;\n}\n\nint iki(void) {\n    return 2;\n}`,
    "Ayrı derlenen parçaları tek programda birleştirir.",
    "undefined symbol iletisinde yazım hatası aramak. Eksik olan fonksiyonun gövdesidir.",
    [
      "c|source file",
      "Derleyici kaynağı çevirir; bağlayıcı çevrilmiş parçaları birleştirir.",
    ],
  ),
  "c|warning": t(
    `int n = 5;\nif (n == 5) { // tek = yazılsaydı uyarı gelirdi\n    printf("beş\\n");\n}`,
    "Derlenen ama büyük olasılıkla yanlış olan yeri gösterir.",
    "Program çalıştığı için uyarıyı okumamak.",
    [
      "c|compile error",
      "Hata programın oluşmasını engeller; uyarı engellemez.",
    ],
  ),
  "c|format specifier": t(
    `printf("%s %d %.2f\\n", "kalem", 3, 7.5);`,
    "printf’e değerin türünü ve yazılış biçimini söyler.",
    "double değeri %d ile yazmak. Sonuç anlamsız bir sayı olur.",
  ),
  "c|field width": t(
    `printf("[%5d][%-5d]\\n", 42, 42);`,
    "Tablolardaki sütunları hizalar.",
    "%.2f ile %2f’yi karıştırmak. Noktadan sonrası basamak, öncesi genişliktir.",
  ),
  "c|overflow": t(
    `#include <limits.h>\nint a = INT_MAX, b = 1;\nif (a > INT_MAX - b) printf("taşardı\\n");`,
    "Sınırı aşan işaretli toplama tanımsızdır; önceden denetlenir.",
    "Toplamı long long değişkene koymanın yeteceğini sanmak. Çarpanlar da geniş olmalıdır.",
  ),
  "c|unsigned type": t(
    `unsigned n = 0;\nn = n - 1;\nprintf("%d\\n", n > 1000);`,
    "Bit işlemleri ve hep artı olan sayılar için kullanılır.",
    "Geriye sayan döngüde i >= 0 yazmak. Koşul hep doğru kalır.",
  ),
  "c|fixed-width type": t(
    `#include <stdint.h>\nuint8_t k = 255;\nprintf("%zu %d\\n", sizeof k, k);`,
    "Dosya biçimi ve donanım kaydı gibi yerlerde boyutun kesin olması gerekir.",
    "int’in her bilgisayarda 4 bayt olduğunu varsaymak.",
  ),
  "c|cast": t(
    `int a = 7, b = 2;\nprintf("%.1f\\n", (double)a / b);`,
    "Hesabın hangi türde yapılacağını açıkça seçersin.",
    "(double)(a / b) yazmak. Bölme tamsayıda yapılıp kesir çoktan kaybolmuştur.",
  ),
  "c|remainder": t(
    `int dk = 135;\nprintf("%d sa %d dk\\n", dk / 60, dk % 60);`,
    "Tek-çift, son basamak ve döngüsel sıra onunla bulunur.",
    "% işlecini double ile kullanmak. Bunun için fmod vardır.",
  ),
  "c|address-of operator": t(
    `int n = 3;\nint *p = &n;\nprintf("%d\\n", *p);`,
    "Fonksiyonun senin değişkenine yazabilmesi için yerini verir.",
    "scanf’te & yazmamak.",
    ["c|dereference", "& adresi alır; * adresteki değere gider."],
  ),
  "c|short-circuit evaluation": t(
    `int n = 0;\nif (n != 0 && 10 / n > 1) printf("A\\n");\nelse printf("B\\n");`,
    "Soldaki denetim sağdaki tehlikeli işlemi önler.",
    "Koşulların sırasını ters yazmak. Bölme denetimden önce yapılır.",
  ),
  "c|fall-through": t(
    `switch (1) {\ncase 1:\ncase 2:\n    printf("1 ya da 2\\n");\n    break;\n}`,
    "Birden çok değer aynı işi yapacaksa bilerek kullanılır.",
    "break’i unutmak. Sonraki bölümün satırları da çalışır.",
  ),
  "c|state machine": t(
    `enum { KAPALI, ACIK } d = KAPALI;\nfor (int i = 0; i < 3; i++) {\n    d = d == KAPALI ? ACIK : KAPALI;\n    printf("%d ", d);\n}`,
    "Cihazın ne yapacağı, bulunduğu duruma bağlıysa kodu düzenli tutar.",
    "Durumu anlamı yazılmamış sayılarla tutmak. enum kullan.",
  ),
  "c|off-by-one error": t(
    `int d[3] = {1, 2, 3};\nint t = 0;\nfor (int i = 0; i < 3; i++) t += d[i];\nprintf("%d\\n", t);`,
    "Adı bilinirse döngü sınırı ilk bakılacak yer olur.",
    "i <= 3 yazmak. Son turda dizinin dışına çıkılır.",
  ),
  "c|function prototype": t(
    `#include <stdio.h>\n\nint kare(int n);\n\nint main(void) {\n    printf("%d\\n", kare(4));\n    return 0;\n}\n\nint kare(int n) {\n    return n * n;\n}`,
    "Derleyici, gövdeyi görmeden çağrıyı denetleyebilir.",
    "Sondaki noktalı virgülü unutmak.",
  ),
  "c|scope": t(
    `int n = 1;\n{\n    int m = 2;\n    n += m;\n}\nprintf("%d\\n", n);`,
    "Aynı adın farklı yerlerde çakışmadan kullanılmasını sağlar.",
    "Döngüde bildirilen değişkeni döngüden sonra kullanmak.",
    [
      "c|lifetime",
      "Kapsam adın nerede görüldüğü, yaşam süresi değerin ne kadar durduğudur.",
    ],
  ),
  "c|lifetime": t(
    `#include <stdio.h>\n\nint say(void) {\n    static int n = 0;\n    return ++n;\n}\n\nint main(void) {\n    say();\n    printf("%d\\n", say());\n    return 0;\n}`,
    "static değişken çağrılar arasında yaşar, yerel değişken yaşamaz.",
    "Yerel değişkenin adresini fonksiyondan döndürmek.",
  ),
  "c|recursion": t(
    `#include <stdio.h>\n\nint t(int n) {\n    return n == 0 ? 0 : n + t(n - 1);\n}\n\nint main(void) {\n    printf("%d\\n", t(4));\n    return 0;\n}`,
    "Kendine benzeyen küçük parçalara ayrılan problemleri kısa yazar.",
    "Durma koşulunu unutmak. Yığın dolar.",
  ),
  "c|out-of-bounds access": t(
    `int d[3] = {5, 6, 7};\nint i = 3;\nif (i >= 0 && i < 3) printf("%d\\n", d[i]);\nelse printf("geçersiz indis\\n");`,
    "C sınırı denetlemez; hatayı önlemek programı yazanın işidir.",
    "Programın çökmemesini doğru çalıştığına yormak.",
  ),
  "c|null terminator": t(
    `char s[] = {'e', 'v', '\\0'};\nprintf("%s\\n", s);`,
    "Metin fonksiyonları nerede duracağını ondan anlar.",
    "Diziyi metnin harf sayısı kadar açmak. Sıfıra yer kalmaz.",
  ),
  "c|string literal": t(
    `const char *s = "sabit";\nprintf("%c\\n", s[0]);`,
    "Kodun içine doğrudan yazılan metindir ve salt okunurdur.",
    "char * ile gösterip değiştirmeye çalışmak. const char * yaz.",
    [
      "c|character array",
      'char s[] = "..." değiştirilebilir bir kopya oluşturur.',
    ],
  ),
  "c|buffer overflow": t(
    `char s[6];\nint n = snprintf(s, sizeof s, "%s", "uzun metin");\nprintf("%s %d\\n", s, n >= (int)sizeof s);`,
    "Saldırıların büyük bölümü bu hatadan yararlanır.",
    "strcpy ile dışarıdan gelen metni kopyalamak.",
  ),
  "c|pointer": t(
    `int x = 1;\nint *p = &x;\n*p = 9;\nprintf("%d\\n", x);`,
    "Büyük veriyi kopyalamadan paylaşır, çağıranın değişkenini değiştirir.",
    "İlk değer vermeden kullanmak. Rastgele bir yere yazılır.",
    ["c|array", "Dizi değerlerin kendisidir; işaretçi yalnız bir adres tutar."],
  ),
  "c|null pointer": t(
    `int *p = NULL;\nprintf("%s\\n", p ? "dolu" : "boş");`,
    "“Bulunamadı” ve “henüz yok” durumlarını bildirir.",
    "Denetlemeden *p yazmak.",
    [
      "c|dangling pointer",
      "NULL denetlenebilir; sarkan işaretçi dolu görünür ama geçersizdir.",
    ],
  ),
  "c|dangling pointer": t(
    `#include <stdlib.h>\nint *p = malloc(sizeof *p);\nif (p == NULL) return 1;\n*p = 2;\nprintf("%d\\n", *p);\nfree(p);\np = NULL; // artık yanlışlıkla kullanılamaz`,
    "En zor bulunan bellek hatalarının kaynağıdır.",
    "free’den sonra aynı işaretçiyi okumak.",
  ),
  "c|pointer arithmetic": t(
    `int d[] = {3, 6, 9};\nint *p = d;\nprintf("%d %d\\n", *(p + 2), *p + 2);`,
    "Diziyi sayaç kullanmadan gezdirir.",
    "p + 1’in bir bayt ilerlettiğini sanmak. Bir eleman ilerletir.",
  ),
  "c|struct": t(
    `struct Nokta {\n    int x, y;\n} p = {3, 4};\nprintf("%d\\n", p.x + p.y);`,
    "Birlikte anlamlı değerleri tek adla taşır.",
    "Tanımın sonundaki noktalı virgülü unutmak.",
  ),
  "c|arrow operator": t(
    `struct N {\n    int x;\n} n = {7};\nstruct N *p = &n;\nprintf("%d %d\\n", n.x, p->x);`,
    "Adres üzerinden üyeye kısa yoldan ulaşır: (*p).x ile aynıdır.",
    "struct’ın kendisinde -> yazmak. Orada nokta kullanılır.",
  ),
  "c|padding": t(
    `struct K {\n    char h;\n    int n;\n};\nprintf("%zu\\n", sizeof(struct K));`,
    "İşlemci değerleri düzenli adreslerde daha hızlı okur.",
    "Üyelerin boyutunu elle toplayıp dosyaya yazmak. sizeof kullan.",
  ),
  "c|enumeration": t(
    `enum Renk { KIRMIZI, YESIL, MAVI };\nenum Renk r = MAVI;\nprintf("%d\\n", r);`,
    "Koddaki sayıların anlamını okunur yapar.",
    "Dışarıdan gelen sayıyı denetlemeden enum’a çevirmek.",
  ),
  "c|type alias": t(
    `typedef unsigned char Bayt;\nBayt b = 200;\nprintf("%d\\n", b);`,
    "Uzun tür adını kısaltır, amacı adla anlatır.",
    "Yeni bir tür oluştuğunu sanmak. Yalnız ikinci addır.",
  ),
  "c|mask": t(
    `unsigned renk = 0x3366CC;\nprintf("%u\\n", (renk >> 8) & 0xFF);`,
    "Sayının yalnız ilgilenilen bitlerini ayırır.",
    "& yerine && yazmak. Sonuç 0 ya da 1 olur.",
  ),
  "c|flag": t(
    `enum { OKU = 4, YAZ = 2 };\nunsigned izin = OKU | YAZ;\nprintf("%d\\n", (izin & YAZ) != 0);`,
    "Birçok açık-kapalı bilgi tek sayıya sığar.",
    "izin & YAZ == 0 yazmak. Karşılaştırma önce yapılır; ayraç koy.",
  ),
  "c|dynamic memory": t(
    `#include <stdlib.h>\nint n = 3;\nint *d = calloc(n, sizeof *d);\nif (d == NULL) return 1;\nd[2] = 5;\nprintf("%d %d\\n", d[0], d[2]);\nfree(d);`,
    "Boyut ancak program çalışırken belli olduğunda gerekir.",
    "Bayt yerine eleman sayısı istemek.",
  ),
  "c|heap": t(
    `#include <stdlib.h>\nchar *s = malloc(4);\nif (s == NULL) return 1;\ns[0] = 'a';\ns[1] = '\\0';\nprintf("%s\\n", s);\nfree(s);`,
    "Fonksiyon bittikten sonra da yaşaması gereken veri burada durur.",
    "Adresi kaybetmek. Yer bir daha geri verilemez.",
    [
      "c|call stack",
      "Yığın çağrı bitince kendiliğinden boşalır; öbeği sen boşaltırsın.",
    ],
  ),
  "c|memory leak": t(
    `#include <stdlib.h>\nfor (int i = 0; i < 3; i++) {\n    int *p = malloc(100);\n    if (p == NULL) return 1;\n    free(p); // bu satır olmazsa her turda 100 bayt kaybolur\n}\nprintf("temiz\\n");`,
    "Uzun çalışan program zamanla bütün belleği tüketir.",
    "Hata yolunda free’yi atlamak.",
  ),
  "c|reallocation": t(
    `#include <stdlib.h>\nint *d = malloc(sizeof *d);\nif (d == NULL) return 1;\nd[0] = 8;\nint *y = realloc(d, 2 * sizeof *y);\nif (y == NULL) {\n    free(d);\n    return 1;\n}\nprintf("%d\\n", y[0]);\nfree(y);`,
    "Dolan dizi büyütülürken eski değerler korunur.",
    "d = realloc(d, …) yazmak. Başarısızlıkta eski adres kaybolur.",
  ),
  "c|linked list": t(
    `struct D {\n    int n;\n    struct D *s;\n};\nstruct D b = {2, NULL}, a = {1, &b};\nfor (struct D *p = &a; p; p = p->s) printf("%d ", p->n);`,
    "Araya ekleme ve çıkarma, öteki elemanları kaydırmadan yapılır.",
    "Gezerken baş işaretçiyi ilerletip listeyi kaybetmek.",
  ),
  "c|file mode": t(
    `FILE *f = fopen("a.txt", "a");\nif (f == NULL) return 1;\nfputs("kayıt\\n", f);\nprintf("%d\\n", fclose(f));`,
    "Okuma, sıfırdan yazma ve ekleme davranışını seçer.",
    "Ekleme yapmak isterken w kullanmak. Eski içerik silinir.",
  ),
  "c|macro": t(
    `#include <stdio.h>\n#define KARE(x) ((x) * (x))\n\nint main(void) {\n    printf("%d\\n", KARE(2 + 1));\n    return 0;\n}`,
    "Derlemeden önce metin yerine konur; koşullu derlemede vazgeçilmezdir.",
    "Parametreyi ayraçsız kullanmak.",
    ["c|function", "Fonksiyon tür denetler ve parametreyi bir kez hesaplar."],
  ),
  "c|include guard": t(
    `#ifndef A_H\n#define A_H\nenum { N = 3 };\n#endif\n#include <stdio.h>\n\nint main(void) {\n    printf("%d\\n", N);\n    return 0;\n}`,
    "Aynı başlık iki yoldan eklenince çift tanım oluşmaz.",
    "İki farklı başlıkta aynı koruma adını kullanmak.",
  ),
  "c|undefined behavior": t(
    `#include <limits.h>\nint a = INT_MAX;\nif (a == INT_MAX) printf("artırma\\n");`,
    "Programın bir bilgisayarda çalışıp ötekinde bozulmasının nedenidir.",
    "Bir kez doğru sonuç almayı kanıt saymak.",
    [
      "c|implementation-defined behavior",
      "Bunda derleyici davranışı seçer ve belgesinde yazar.",
    ],
  ),
  "c|sanitizer": t(
    `// clang -fsanitize=address,undefined program.c\nint d[2] = {1, 2};\nprintf("%d\\n", d[1]);`,
    "Sessiz kalan bellek hatasını satırıyla gösterir.",
    "Yalnız hata çıkınca açmak. Geliştirirken hep açık dursun.",
  ),
  "c|standard error": t(
    `fprintf(stderr, "uyarı\\n");\nprintf("çıktı\\n");`,
    "Hata iletisi asıl çıktıya karışmaz, dosyaya yönlendirmede de görünür.",
    "Hataları printf ile yazmak.",
  ),
  "c|standard": t(
    '// -std=c17 seçeneği C17 kurallarını seçer\nprintf("%ld\\n", __STDC_VERSION__);',
    "Aynı kodun farklı derleyicilerde aynı anlama gelmesini sağlar.",
    "Derleyiciye özgü bir özelliği standart sanmak.",
  ),
  "c|source file": t(
    '// program.c\nprintf("kaynak\\n");',
    "Yazdığın ve değiştirdiğin tek dosya budur; ötekiler ondan üretilir.",
    "Uzantıyı .cpp yazmak. Derleyici kodu C++ olarak derler.",
  ),
  "c|object file": t(
    '// gcc -c program.c  →  program.o\nprintf("derlendi\\n");',
    "Yalnız değişen dosya yeniden derlenir, ötekilerin nesne dosyası kullanılır.",
    "Nesne dosyasını çalıştırmaya çalışmak. Önce bağlanması gerekir.",
  ),
  "c|header file": t(
    '#include <math.h>\nprintf("%.0f\\n", sqrt(81));',
    "Başka dosyadaki fonksiyonların nasıl çağrılacağını bildirir.",
    "Başlığa fonksiyon gövdesi yazmak.",
  ),
  "c|escape sequence": t(
    'printf("a\\tb\\n\\"c\\"\\n");',
    "Klavyeden doğrudan yazılamayan ya da özel anlamı olan karakterleri metne koyar.",
    "/n yazmak. Ters bölü gerekir: \\n.",
  ),
  "c|exit code": t(
    'printf("bitti\\n");\nreturn 0;',
    "Programı başlatan betik, işin başarılı olup olmadığını buradan anlar.",
    "Hatada da 0 döndürmek.",
  ),
  "c|comment": t(
    '// oran yasadan geliyor\nprintf("%d\\n", 20);',
    "Kodun neden öyle yazıldığını sonraki okuyana anlatır.",
    "Kodun ne yaptığını sözcük sözcük tekrar etmek.",
  ),
  "c|format string": t(
    'printf("Ad: %s, puan: %d\\n", "Ada", 90);',
    "Sabit metinle değişen değerleri tek satırda birleştirir.",
    "Kullanıcıdan gelen metni biçim metni olarak vermek.",
  ),
  "c|compile error": t(
    'int n = 5; // noktalı virgül silinirse derlenmez\nprintf("%d\\n", n);',
    "Kurala uymayan kod çalışmadan önce yakalanır.",
    "Birden çok hatada sondakinden başlamak.",
  ),
  "c|run-time error": t(
    'int b = 0;\nif (b != 0) printf("%d\\n", 10 / b);\nelse printf("bölünemez\\n");',
    "Yalnız belli girdilerde ortaya çıkar; bu yüzden denetim yazılır.",
    "Program derlendiği için doğru olduğunu düşünmek.",
  ),
  "c|logic error": t(
    'int a = 3, b = 4;\nprintf("%.1f\\n", (a + b) / 2.0);',
    "Derleyici söylemez; ancak sonucu bilinen girdilerle denenerek bulunur.",
    "Yalnız bir girdiyle denemek.",
  ),
  "c|variable": t(
    'int puan = 10;\npuan = puan + 5;\nprintf("%d\\n", puan);',
    "Değeri adıyla saklar ve sonradan değiştirmeni sağlar.",
    "İlk değer vermeden okumak.",
  ),
  "c|declaration": t(
    'double oran;\noran = 0.2;\nprintf("%.1f\\n", oran);',
    "Derleyici adı ve türü bilmeden değişkeni kullanamaz.",
    "Kullandıktan sonra bildirmek.",
  ),
  "c|initialization": t(
    'int toplam = 0;\ntoplam += 4;\nprintf("%d\\n", toplam);',
    "Yerel değişken kendiliğinden sıfırlanmaz.",
    "Toplam ve sayaçlara 0 vermeyi unutmak.",
  ),
  "c|constant": t(
    'const int GUN = 7;\nprintf("%d\\n", GUN * 2);',
    "Değişmemesi gereken değeri derleyici korur.",
    "Aynı sayıyı kodun birçok yerine elle yazmak.",
  ),
  "c|byte": t(
    'printf("%zu\\n", sizeof(char));',
    "Bellek ve dosya boyutu bayt ile ölçülür.",
    "Bayt ile biti karıştırmak. Bir bayt 8 bittir.",
  ),
  "c|floating-point number": t(
    'double x = 0.1 + 0.2;\nprintf("%d\\n", x == 0.3);',
    "Kesirli ve çok büyük değerleri tutar.",
    "== ile karşılaştırmak. Farkın küçüklüğüne bakılır.",
  ),
  "c|type conversion": t(
    'int n = 7;\ndouble y = n / 2.0;\nprintf("%.1f\\n", y);',
    "Farklı türler aynı hesapta kullanılabilir.",
    "double’ı int’e koyunca yuvarlanacağını sanmak. Kesir atılır.",
  ),
  "c|ascii": t(
    "printf(\"%d %c\\n\", 'A', 66);",
    "Harflerin sırayla numaralanması, harf hesabını kolaylaştırır.",
    "'5' ile 5’i aynı saymak. '5' karakterinin kodu 53’tür.",
  ),
  "c|operator precedence": t(
    'printf("%d %d\\n", 2 + 3 * 4, (2 + 3) * 4);',
    "Ayraçsız ifadenin nasıl hesaplanacağını belirler.",
    "Sırayı ezberden tahmin etmek. Ayraç koymak daha güvenlidir.",
  ),
  "c|increment operator": t(
    'int n = 5;\nint a = n++;\nprintf("%d %d\\n", a, n);',
    "Sayaçları kısa yazar.",
    "Aynı ifadede bir değişkeni iki kez artırmak.",
  ),
  "c|standard input": t(
    'int n = 0;\nif (scanf("%d", &n) != 1) printf("girdi yok\\n");',
    "Program klavyeden de dosyadan da aynı kodla okuyabilir.",
    "Girdi geldiğini varsaymak. Dönüş değeri denetlenir.",
  ),
  "c|return value": t(
    '#include <string.h>\nprintf("%zu\\n", strlen("elma"));',
    "Fonksiyonun hesabını çağıran yere taşır.",
    "Dönen hata bilgisini yok saymak.",
  ),
  "c|condition": t(
    'int yas = 20;\nif (yas >= 18) printf("yetişkin\\n");',
    "Programın hangi yoldan gideceğini belirler.",
    "= yazmak. Karşılaştırma == iledir.",
  ),
  "c|logical operator": t(
    'int y = 20, e = 1;\nprintf("%d\\n", y >= 18 && e);',
    "Birden çok koşulu tek soruda birleştirir.",
    "0 < n < 10 yazmak. İki karşılaştırma && ile bağlanır.",
  ),
  "c|conditional operator": t(
    'int a = 4, b = 9;\nprintf("%d\\n", a > b ? a : b);',
    "İki değerden birini tek satırda seçer.",
    "İç içe kullanıp okunmaz yapmak.",
  ),
  "c|switch statement": t(
    'switch (2) {\ncase 2:\n    printf("iki\\n");\n    break;\ndefault:\n    printf("başka\\n");\n}',
    "Tek değerin birçok sabitle karşılaştırılmasını düzenli yazar.",
    "Metinle kullanmaya çalışmak. Yalnız tam sayı olur.",
  ),
  "c|loop": t(
    'int n = 3;\nwhile (n > 0) printf("%d ", n--);',
    "Aynı işi yeniden yazmadan tekrarlar.",
    "Koşulu değiştiren satırı unutmak.",
  ),
  "c|iteration": t(
    'for (int i = 1; i <= 3; i++) printf("tur %d\\n", i);',
    "Döngüyü adım adım izlerken her turun değerleri yazılır.",
    "Tur sayısını sınırla aynı sanmak. i <= 3 ve i < 3 farklıdır.",
  ),
  "c|infinite loop": t(
    'int n = 0;\nwhile (1) {\n    if (++n == 3) break;\n}\nprintf("%d\\n", n);',
    "Sunucu ve oyun döngüleri bilerek böyle yazılır; çıkış break ile yapılır.",
    "İstemeden oluşturmak: sayacı artırmamak.",
  ),
  "c|for loop": t(
    'for (int i = 0; i < 3; i++) printf("%d ", i);',
    "Başlangıç, sınır ve adım tek satırda görünür.",
    "Bölümleri virgülle ayırmak. Noktalı virgül gerekir.",
  ),
  "c|accumulator": t(
    'int t = 0;\nfor (int i = 1; i <= 4; i++) t += i;\nprintf("%d\\n", t);',
    "Toplam, çarpım ve sayım böyle hesaplanır.",
    "Döngünün içinde sıfırlamak.",
  ),
  "c|function": t(
    '#include <stdio.h>\n\nstatic int iki_kati(int n) {\n    return 2 * n;\n}\n\nint main(void) {\n    printf("%d\\n", iki_kati(6));\n    return 0;\n}',
    "Bir işi bir kez yazar, istediğin yerde kullanırsın.",
    "Hem hesaplayıp hem ekrana yazdırmak. Hesap başka yerde kullanılamaz.",
  ),
  "c|parameter": t(
    '#include <stdio.h>\n\nstatic void yaz(int adet) {\n    printf("%d adet\\n", adet);\n}\n\nint main(void) {\n    yaz(3);\n    return 0;\n}',
    "Aynı fonksiyonu farklı değerlerle çalıştırır.",
    "İçeride değiştirince çağıranın değişkeninin değişeceğini sanmak.",
  ),
  "c|argument": t(
    'printf("%d\\n", 5 + 2); // 5 + 2 argümandır',
    "Fonksiyona o çağrıda verilecek değeri belirler.",
    "Sırasını karıştırmak. Değerler parametrelere sırayla gider.",
  ),
  "c|shadowing": t(
    'int n = 1;\n{\n    int n = 2;\n    printf("%d ", n);\n}\nprintf("%d\\n", n);',
    "Bilinmezse yanlış değişkenin değiştiği sanılır.",
    "İç blokta türü yeniden yazıp yeni değişken açmak.",
  ),
  "c|global variable": t(
    '#include <stdio.h>\n\nstatic int sayac;\n\nint main(void) {\n    sayac++;\n    printf("%d\\n", sayac);\n    return 0;\n}',
    "Bütün fonksiyonların ortak kullandığı az sayıdaki durum için gerekir.",
    "Her şeyi genel yapmak. Değeri kimin değiştirdiği izlenemez.",
  ),
  "c|base case": t(
    '#include <stdio.h>\n\nstatic int us(int n) {\n    return n == 0 ? 1 : 2 * us(n - 1);\n}\n\nint main(void) {\n    printf("%d\\n", us(5));\n    return 0;\n}',
    "Özyinelemenin bitmesini sağlar.",
    "Eksi girdide hiç ulaşılamayan bir koşul yazmak.",
  ),
  "c|call stack": t(
    '#include <stdio.h>\n\nstatic void in(int n) {\n    if (n == 0) return;\n    in(n - 1);\n    printf("%d ", n);\n}\n\nint main(void) {\n    in(3);\n    return 0;\n}',
    "Her çağrının yerel değişkenlerini ayrı tutar.",
    "Çok büyük yerel dizi açmak. Yığın küçüktür.",
  ),
  "c|stack overflow": t(
    '#include <stdio.h>\n\nstatic int in(int n) {\n    return n <= 0 ? 0 : 1 + in(n - 1);\n}\n\nint main(void) {\n    printf("%d\\n", in(100));\n    return 0;\n}',
    "Bitmeyen özyinelemenin en belirgin sonucudur.",
    "Belleğin tamamının bittiğini sanmak. Dolan yalnız yığındır.",
  ),
  "c|array": t(
    'int d[3] = {4, 5, 6};\nprintf("%d\\n", d[0] + d[2]);',
    "Aynı türden çok değeri numarayla yönetir.",
    "Boyut kadar numaranın geçerli olduğunu sanmak. Son indis boyut eksi birdir.",
  ),
  "c|index": t(
    'int d[4] = {1, 2, 3, 4};\nprintf("%d\\n", d[3]);',
    "Elemana doğrudan ulaşır.",
    "İlk elemanı d[1] sanmak.",
  ),
  "c|two-dimensional array": t(
    'int t[2][2] = {{1, 2}, {3, 4}};\nprintf("%d\\n", t[1][0]);',
    "Tablo, tahta ve görüntü gibi satırlı veriyi tutar.",
    "t[1, 0] yazmak. Her boyut ayrı ayraç ister.",
  ),
  "c|character array": t(
    'char s[] = "kedi";\ns[0] = \'y\';\nprintf("%s\\n", s);',
    "Değiştirilebilir metin tutar.",
    "İki diziyi = ile kopyalamaya çalışmak.",
  ),
  "c|lexicographic order": t(
    '#include <string.h>\nprintf("%d\\n", strcmp("ali", "veli") < 0);',
    "Adları sıralamak için kullanılır.",
    "Türkçe harflerin doğru sıralanacağını beklemek. Karşılaştırma bayt değerine göredir.",
  ),
  "c|prefix": t(
    '#include <string.h>\nprintf("%d\\n", strncmp("rapor.txt", "rap", 3) == 0);',
    "Komut ve dosya adı süzmede işe yarar.",
    "strncmp sonucunu == 0 ile karşılaştırmamak.",
  ),
  "c|buffer": t(
    'char b[16];\nsnprintf(b, sizeof b, "%d-%d", 3, 4);\nprintf("%s\\n", b);',
    "Veri işlenene kadar bir yerde toplanır.",
    "Boyutunu denetlemeden doldurmak.",
  ),
  "c|stream": t(
    'fputs("akış\\n", stdout);',
    "Ekran, klavye ve dosya aynı fonksiyonlarla kullanılır.",
    "Yazma akışını okumaya çalışmak.",
  ),
  "c|input validation": t(
    '#include <stdlib.h>\nchar *son;\nlong n = strtol("12x", &son, 10);\nprintf("%s\\n", *son ? "geçersiz" : "geçerli");\n(void)n;',
    "Yanlış girdinin hesaba karışmasını önler.",
    "Yalnız doğru girdiyle denemek.",
  ),
  "c|address": t(
    'int n = 1;\nprintf("%d\\n", &n != NULL);',
    "Büyük veriyi kopyalamadan göstermeye yarar.",
    "Adresin her çalıştırmada aynı olacağını varsaymak.",
  ),
  "c|dereference": t(
    'int n = 4;\nint *p = &n;\n*p += 1;\nprintf("%d\\n", n);',
    "Adresten değere geçirir.",
    "NULL ya da ilk değersiz işaretçide kullanmak.",
  ),
  "c|pass by address": t(
    '#include <stdio.h>\n\nstatic void sifirla(int *n) {\n    *n = 0;\n}\n\nint main(void) {\n    int x = 8;\n    sifirla(&x);\n    printf("%d\\n", x);\n    return 0;\n}',
    "Fonksiyon çağıranın değişkenini değiştirebilir.",
    "Çağrıda & yazmamak.",
  ),
  "c|output parameter": t(
    '#include <stdio.h>\n\nstatic void bol(int a, int b, int *s, int *k) {\n    *s = a / b;\n    *k = a % b;\n}\n\nint main(void) {\n    int s, k;\n    bol(17, 5, &s, &k);\n    printf("%d %d\\n", s, k);\n    return 0;\n}',
    "Bir çağrıdan birden çok sonuç alınır.",
    "Başarısız çağrıdan sonra içindeki değere güvenmek.",
  ),
  "c|status code": t(
    'FILE *f = fopen("yok", "r");\nprintf("%s\\n", f ? "açıldı" : "açılamadı");',
    "İşlemin başarısı sonuçtan ayrı bildirilir.",
    "Denetlemeden devam etmek.",
  ),
  "c|array decay": t(
    'int d[3] = {7, 8, 9};\nint *p = d;\nprintf("%d\\n", *p);',
    "Dizinin fonksiyona kopyalanmadan gitmesinin nedenidir.",
    "Fonksiyon içinde sizeof ile adet bulmaya çalışmak.",
  ),
  "c|one past the end": t(
    'int d[] = {1, 2, 3}, t = 0;\nfor (int *p = d; p != d + 3; p++) t += *p;\nprintf("%d\\n", t);',
    "Döngünün nerede biteceğini gösterir.",
    "O adresin içeriğini okumak.",
  ),
  "c|const correctness": t(
    '#include <stdio.h>\n\nstatic int ilk(const int *d) {\n    return d[0];\n}\n\nint main(void) {\n    int d[] = {6};\n    printf("%d\\n", ilk(d));\n    return 0;\n}',
    "Neyin değişmeyeceği başlıktan okunur.",
    "const’u dönüştürmeyle kaldırmak.",
  ),
  "c|read-only": t(
    'const char *s = "sabit";\nprintf("%s\\n", s);',
    "Yanlışlıkla değiştirilmesi derlemede yakalanır.",
    "Metin sabitini char * ile göstermek.",
  ),
  "c|member": t(
    'struct {\n    int saat, dk;\n} z = {9, 30};\nprintf("%d\\n", z.dk);',
    "Kaydın tek parçasına adıyla ulaşılır.",
    "Adres üzerinden nokta kullanmak.",
  ),
  "c|magic number": t(
    'enum { GUN_SAYISI = 7 };\nprintf("%d\\n", 3 * GUN_SAYISI);',
    "Adlandırılan sayı tek yerden değiştirilir.",
    "Kodda anlamı yazılmamış sayılar bırakmak.",
  ),
  "c|bitwise operation": t(
    'printf("%d %d\\n", 6 & 3, 6 | 1);',
    "Donanım, izin ve renk değerleri bitlerle taşınır.",
    "&& ile & işlecini karıştırmak.",
  ),
  "c|shift": t(
    'printf("%d %d\\n", 1 << 4, 40 >> 3);',
    "Belli bir bite ulaşmanın yoludur.",
    "Türün bit sayısı kadar kaydırmak. Sonuç tanımsızdır.",
  ),
  "c|use after free": t(
    '#include <stdlib.h>\nint *p = malloc(sizeof *p);\nif (p == NULL) return 1;\n*p = 3;\nint kopya = *p; // önce değeri al\nfree(p);\nprintf("%d\\n", kopya);',
    "Saldırganların en çok yararlandığı bellek hatalarındandır.",
    "free’den sonra düğümün sonraki adresini okumak.",
  ),
  "c|capacity": t(
    'int adet = 3, kapasite = 4;\nprintf("%d\\n", kapasite - adet);',
    "Her eklemede yeniden yer istemeyi önler.",
    "Adet ile aynı sanmak.",
  ),
  "c|growth factor": t(
    'int k = 1, n = 0;\nwhile (k < 100) {\n    k *= 2;\n    n++;\n}\nprintf("%d\\n", n);',
    "Katlayarak büyütmek toplam kopyalamayı az tutar.",
    "Her seferinde bir büyütmek.",
  ),
  "c|node": t(
    'struct D {\n    int deger;\n    struct D *sonraki;\n} a = {5, NULL};\nprintf("%d %d\\n", a.deger, a.sonraki == NULL);',
    "Liste ve ağaçların yapı taşıdır.",
    "Bağ alanına ilk değer vermemek.",
  ),
  "c|head": t(
    'struct D {\n    int n;\n    struct D *s;\n} son = {2, NULL}, bas = {1, &son};\nstruct D *l = &bas;\nprintf("%d\\n", l->n);',
    "Bütün listeye bu tek adresten ulaşılır.",
    "Gezerken onu ilerletip listeyi kaybetmek.",
  ),
  "c|end of file": t(
    'FILE *f = fopen("b", "w");\nif (!f) return 1;\nfclose(f);\nf = fopen("b", "r");\nif (!f) return 1;\nprintf("%d\\n", fgetc(f) == EOF);\nfclose(f);',
    "Okumanın ne zaman biteceğini bildirir.",
    "fgetc sonucunu char değişkene koymak.",
  ),
  "c|buffering": t(
    'printf("önce ");\nfflush(stdout);\nprintf("sonra\\n");',
    "Her baytı ayrı yazmaktan çok daha hızlıdır.",
    "Dosyayı kapatmadan bitirmek. Bekleyen veri yazılmayabilir.",
  ),
  "c|preprocessor": t(
    '#define N 3\nprintf("%d\\n", N);',
    "Başlık ekleme ve koşullu derleme onun işidir.",
    "# satırının sonuna noktalı virgül koymak.",
  ),
  "c|conditional compilation": t(
    '#if 0\nprintf("kapalı\\n");\n#endif\nprintf("açık\\n");',
    "Aynı kaynak farklı sistemlere uyarlanır.",
    "#endif yazmayı unutmak.",
  ),
  "c|assertion": t(
    '#include <assert.h>\nint n = 4;\nassert(n > 0);\nprintf("%d\\n", n);',
    "Programın varsayımını yazılı ve denetlenir yapar.",
    "Kullanıcı hatasını assert ile karşılamak. O, programcı hataları içindir.",
  ),
  "c|translation unit": t(
    '// stok.c ve eklediği başlıklar tek birimdir\nprintf("birim\\n");',
    "Derleyici her birimi ötekilerden habersiz derler.",
    "Bir dosyadaki static adı başka dosyadan kullanmaya çalışmak.",
  ),
  "c|interface": t(
    '#include <stdio.h>\n\nint topla(int a, int b); // stok.h içinde dururdu\n\nint main(void) {\n    printf("%d\\n", topla(2, 3));\n    return 0;\n}\n\nint topla(int a, int b) {\n    return a + b;\n}',
    "Kullanan kişi gövdeyi bilmeden çalışır.",
    "İç yardımcıları da başlığa koymak.",
  ),
  "c|implementation-defined behavior": t(
    'printf("%d\\n", sizeof(long) >= 4);',
    "Hangi değerlerin sistemden sisteme değiştiğini gösterir.",
    "long’un her yerde 8 bayt olduğunu varsaymak.",
  ),
  "c|untrusted input": t(
    '#include <string.h>\nconst char *g = "çok uzun bir metin";\nprintf("%s\\n", strlen(g) < 8 ? g : "reddedildi");',
    "Uzunluğu ve biçimi denetlenmeden kullanılmaz.",
    "Karşı tarafın bildirdiği uzunluğa güvenmek.",
  ),
  "c|truncation": t(
    'char s[4];\nint n = snprintf(s, sizeof s, "%s", "uzun");\nprintf("%s %d\\n", s, n);',
    "Yarım metin yanlış dosyayı ya da kişiyi gösterebilir.",
    "Dönüş değerine bakmamak.",
  ),
  "c|format string vulnerability": t(
    'const char *g = "%x%x";\nprintf("%s\\n", g); // printf(g) yazılmaz',
    "Bellekteki verinin sızmasına yol açabilir.",
    "printf(girdi) yazmak.",
  ),
  "c|error code": t(
    'enum { TAMAM, BOS } s = BOS;\nprintf("%s\\n", s == TAMAM ? "tamam" : "boş");',
    "Her başarısızlık nedeni ayrı ele alınabilir.",
    "Kullanıcıya yalnız kodu göstermek.",
  ),
  "c|resource cleanup": t(
    '#include <stdlib.h>\nint *p = malloc(4);\nif (p) p[0] = 1;\nprintf("%d\\n", p != NULL);\nfree(p);',
    "Uzun çalışan programın şişmesini önler.",
    "Hata yolunda temizliği atlamak.",
  ),
};
