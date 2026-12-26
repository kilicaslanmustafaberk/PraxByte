/** C soru bankası (0.9.7). Kodlar tools/egitim/c-dogrula.mjs ile gerçek C derleyicisinde sınanır. */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("c");
const t = tahminKur("c", "Program ekrana ne yazar?");
const r = String.raw;

export const HATALAR: HataSorusu[] = [
  h(
    "noktali-virgul",
    "k01-hata-okuma",
    "Kolay",
    "derleme",
    "Ekrana 5 yazılsın.",
    r`
#include <stdio.h>

int main(void) {
    int n = 5
    printf("%d\n", n);
    return 0;
}`,
    4,
    "5",
    ["    int n = 5;", "    int n = 5,", "    n = 5"],
    [
      "Bildirimin sonunda noktalı virgül yok.",
      "n değişkeni double olmalı.",
      "printf iki kez yazılmalı.",
    ],
    "C’de her bildirim ve komut noktalı virgülle biter; derleyici eksikliği çoğu kez bir sonraki sözcükte fark eder.",
  ),
  h(
    "tur-belirteci",
    "k01-bicim-belirtecleri",
    "Kolay",
    "mantik",
    "Fiyat 12.50 olarak yazılsın.",
    r`
double fiyat = 12.5;
printf("%d\n", fiyat);`,
    2,
    "12.50",
    [
      r`printf("%.2f\n", fiyat);`,
      r`printf("%s\n", "fiyat");`,
      r`printf("%.0f\n", fiyat);`,
    ],
    [
      "%d tam sayı bekler; değer double türünde.",
      "fiyat noktalı yazılamaz.",
      "printf yalnız metin yazar.",
    ],
    "Belirteç, değerin türüne uymalıdır. double için %f, iki basamak için %.2f yazılır.",
  ),
  h(
    "tam-bolme",
    "k02-aritmetik",
    "Kolay",
    "mantik",
    "Ortalama 3.5 çıksın.",
    r`
int a = 3, b = 4;
double ort = (a + b) / 2;
printf("%.1f\n", ort);`,
    2,
    "3.5",
    [
      "double ort = (a + b) / 2.0;",
      "double ort = a + b / 2;",
      "int ort = (a + b) / 2;",
    ],
    [
      "İki tam sayının bölümünde kesir atılır.",
      "Toplama bölmeden sonra yapılır.",
      "%.1f kesri göstermez.",
    ],
    "Sonucun double değişkende durması yetmez; bölünenlerden biri double olmalıdır.",
  ),
  h(
    "tasma",
    "k02-tamsayi-turleri",
    "Zor",
    "calisma",
    "Çarpım 5000000000 yazılsın.",
    r`
int adet = 100000;
long long toplam = adet * 50000;
printf("%lld\n", toplam);`,
    2,
    "5000000000",
    [
      "long long toplam = (long long)adet * 50000;",
      "long long toplam = (long long)(adet * 50000 / 2);",
      "long long toplam = adet + 50000;",
    ],
    [
      "Çarpma int’te yapılıp taşıyor; sonuç sonradan genişliyor.",
      "long long bu kadar büyük sayıyı tutamaz.",
      "%lld yanlış belirteç.",
    ],
    "İşlemin türünü çarpanlar belirler. Birini long long yapınca çarpma 64 bitte yapılır.",
  ),
  h(
    "atama-kosul",
    "k03-if",
    "Kolay",
    "mantik",
    "Kod 7 olmadığı için “farklı” yazılsın.",
    r`
int kod = 3;
if (kod = 7) {
    printf("aynı\n");
} else {
    printf("farklı\n");
}`,
    2,
    "farklı",
    ["if (kod == 7) {", "if (kod != 7) {", "if (7) {"],
    [
      "= atama yapar ve koşul 7, yani doğru olur.",
      "else yazılmamalı.",
      "kod metin olmalı.",
    ],
    "Eşitlik == ile sorulur. Tek = değişkeni değiştirir ve atanan değer koşul olarak kullanılır.",
  ),
  h(
    "break-yok",
    "k03-switch",
    "Kolay",
    "mantik",
    "Yalnız “bir” yazılsın.",
    r`
switch (1) {
case 1:
    printf("bir\n");
case 2:
    printf("iki\n");
}`,
    3,
    "bir",
    [
      r`printf("bir\n"); break;`,
      r`printf("bir\n"); continue;`,
      r`printf("bir"); printf("\n");`,
    ],
    [
      "break olmadığı için sonraki bölüme düşülüyor.",
      "case değerleri 0’dan başlamalı.",
      "default eksik.",
    ],
    "case bölümü break ile bitirilmezse çalışma alttaki bölümle sürer.",
  ),
  h(
    "bos-govde",
    "k03-for",
    "Orta",
    "mantik",
    "Üç satır yazılsın.",
    r`
for (int i = 0; i < 3; i++);
    printf("satır\n");`,
    1,
    "satır\nsatır\nsatır",
    [
      "for (int i = 0; i < 3; i++)",
      "for (int i = 0; i <= 3; i++);",
      "for (int i = 1; i <= 3; i++);",
    ],
    [
      "Satır sonundaki ; döngünün gövdesini boş bırakıyor.",
      "i 1’den başlamalı.",
      "printf döngüde kullanılamaz.",
    ],
    "Döngü başlığından sonraki noktalı virgül boş gövdedir; printf döngünün dışında kalır.",
  ),
  h(
    "sinir-disi",
    "k05-diziler",
    "Kolay",
    "calisma",
    "Üç eleman toplanıp 60 yazılsın.",
    r`
int d[3] = {10, 20, 30};
int t = 0;
for (int i = 0; i <= 3; i++)
    t += d[i];
printf("%d\n", t);`,
    3,
    "60",
    [
      "for (int i = 0; i < 3; i++)",
      "for (int i = 1; i < 3; i++)",
      "for (int i = 1; i <= 3; i++)",
    ],
    [
      "i 3 olunca dizinin dışına çıkılıyor.",
      "t 1 ile başlamalı.",
      "Dizi dört elemanlı olmalı.",
    ],
    "Üç elemanlı dizinin indisleri 0, 1 ve 2’dir. Koşul i < 3 olmalıdır.",
  ),
  h(
    "strcmp-kosul",
    "k05-string-h",
    "Orta",
    "mantik",
    "Metinler eşitse “giriş” yazılsın.",
    r`
#include <string.h>
#include <stdio.h>

int main(void) {
    if (strcmp("ada", "ada"))
        printf("giriş\n");
    else
        printf("red\n");
    return 0;
}`,
    5,
    "giriş",
    [
      `    if (strcmp("ada", "ada") == 0)`,
      `    if (strcmp("ada", "ada") == 1)`,
      `    if (strcmp("ada", "ada") < 0)`,
    ],
    [
      "strcmp eşitlikte 0 döndürür; 0 yanlış sayılır.",
      "Metinler tek tırnakla yazılmalı.",
      "else ile if yer değiştirmeli değil, silinmeli.",
    ],
    "strcmp farkı bildirir. Fark yoksa 0 döner; eşitlik == 0 ile sorulur.",
  ),
  h(
    "sonlandirici",
    "k05-metinler",
    "Orta",
    "mantik",
    "Üç harf için gerekli bayt sayısı 4 yazılsın.",
    r`
#include <string.h>
#include <stdio.h>

int main(void) {
    const char *s = "abc";
    printf("%zu\n", strlen(s));
    return 0;
}`,
    6,
    "4",
    [
      r`    printf("%zu\n", strlen(s) + 1);`,
      r`    printf("%zu\n", strlen(s) * 2);`,
      r`    printf("%zu\n", strlen(s) - 1);`,
    ],
    [
      "strlen sondaki sıfırı saymaz.",
      "strlen harfleri iki kez sayar.",
      "const metnin uzunluğu bulunamaz.",
    ],
    "Metni saklamak için uzunluğa bir bayt eklenir; sonlandırıcı sıfır oraya yazılır.",
  ),
  h(
    "kopya-parametre",
    "k06-isaretci-parametre",
    "Zor",
    "mantik",
    "Puan 11 yazılsın.",
    r`
#include <stdio.h>

void artir(int *p) {
    p++;
}

int main(void) {
    int puan = 10;
    artir(&puan);
    printf("%d\n", puan);
    return 0;
}`,
    4,
    "11",
    ["    (*p)++;", "    *p++;", "    p = p + 1;"],
    [
      "p++ adresi ilerletiyor, değeri değiştirmiyor.",
      "puan const olduğu için değişmiyor.",
      "Fonksiyon int döndürmeli.",
    ],
    "Adresteki değeri artırmak için önce * ile değere ulaşılır. *p++ de adresi artırır; ayraç gerekir.",
  ),
  h(
    "bos-isaretci",
    "k06-adres-ve-isaretci",
    "Orta",
    "calisma",
    "Ekrana 4 yazılsın.",
    r`
int n = 4;
int *p = NULL;
printf("%d\n", *p);`,
    2,
    "4",
    ["int *p = &n;", "int *p = 0;", "int p = 4;"],
    [
      "p hiçbir yeri göstermiyor.",
      "n’nin değeri okunamaz.",
      "* yalnız dizilerde kullanılır.",
    ],
    "İşaretçi, * ile kullanılmadan önce &n gibi geçerli bir adres göstermelidir; NULL hiçbir yeri göstermez.",
  ),
  h(
    "ok-nokta",
    "k07-struct",
    "Kolay",
    "derleme",
    "Yaş 21 yazılsın.",
    r`
#include <stdio.h>

struct Kisi {
    int yas;
};

int main(void) {
    struct Kisi k = {21};
    struct Kisi *p = &k;
    printf("%d\n", p.yas);
    return 0;
}`,
    10,
    "21",
    [
      r`    printf("%d\n", p->yas);`,
      r`    printf("%d\n", *p.yas);`,
      r`    printf("%d\n", &p.yas);`,
    ],
    [
      "p bir adres; üyeye -> ile ulaşılır.",
      "struct tanımı main içinde olmalı.",
      "yas metin türünde olmalı.",
    ],
    "Nokta struct’ın kendisinde, -> ise adresinde kullanılır; p bir adres tutuyor.",
  ),
  h(
    "bit-mantik",
    "k07-bitler",
    "Orta",
    "mantik",
    "6’nın son iki biti 2 olarak yazılsın.",
    r`
int n = 6;
printf("%d\n", n && 3);`,
    2,
    "2",
    [
      r`printf("%d\n", n & 3);`,
      r`printf("%d\n", n | 3);`,
      r`printf("%d\n", n ^ 3);`,
    ],
    [
      "&& bütün sayıya bakar ve 0 ya da 1 verir.",
      "3 yerine 2 yazılmalı.",
      "6 tek bite sığmaz.",
    ],
    "Bitleri seçmek için tek & kullanılır: 110 & 011 = 010.",
  ),
  h(
    "malloc-bayt",
    "k08-malloc-ve-free",
    "Orta",
    "mantik",
    "Dört int’lik yerin bayt sayısı 16 yazılsın.",
    r`
size_t bayt = 4;
printf("%zu\n", bayt);`,
    1,
    "16",
    [
      "size_t bayt = 4 * sizeof(int);",
      "size_t bayt = sizeof(int);",
      "size_t bayt = 4 * sizeof(char);",
    ],
    [
      "Bellek bayt olarak istenir; adet, eleman boyutuyla çarpılmalı.",
      "size_t sayı tutamaz.",
      "%zu yerine %s yazılmalı.",
    ],
    "malloc’a eleman sayısı değil bayt sayısı verilir; bu da adet * sizeof(tür) ile bulunur.",
  ),
  h(
    "ekleme-kipi",
    "k09-dosya",
    "Orta",
    "mantik",
    "Dosyada iki satır kalsın: 2 yazılsın.",
    r`
#include <stdio.h>

int main(void) {
    for (int i = 0; i < 2; i++) {
        FILE *f = fopen("g.txt", "w");
        if (!f) return 1;
        fputs("kayıt\n", f);
        fclose(f);
    }
    FILE *f = fopen("g.txt", "r");
    if (!f) return 1;
    int n = 0, c;
    while ((c = fgetc(f)) != EOF)
        if (c == '\n') n++;
    fclose(f);
    printf("%d\n", n);
    return 0;
}`,
    5,
    "2",
    [
      `        FILE *f = fopen("g.txt", "a");`,
      `        FILE *f = fopen("g.txt", "r");`,
      `        FILE *f = fopen("g.txt", "wb");`,
    ],
    [
      "w kipi her açılışta eski içeriği siler.",
      "fputs yalnız bir kez çağrılabilir.",
      "Dosya iki kez kapatılmalı.",
    ],
    "w kipi dosyayı her açılışta boşaltır. Var olan içeriğe eklemek için a kipi kullanılır.",
  ),
  h(
    "makro-ayrac",
    "k09-onislemci",
    "Orta",
    "mantik",
    "Karesi 25 yazılsın.",
    r`
#include <stdio.h>
#define KARE(x) x * x

int main(void) {
    printf("%d\n", KARE(2 + 3));
    return 0;
}`,
    2,
    "25",
    [
      "#define KARE(x) ((x) * (x))",
      "#define KARE(x) (x * x)",
      "#define KARE(x) x * x * 1",
    ],
    [
      "Parametre ayraçsız; metin 2 + 3 * 2 + 3 olur.",
      "Makro sayı döndüremez.",
      "KARE küçük harfle yazılmalı.",
    ],
    "Makro metni olduğu gibi yerleştirir. Parametre ve sonuç ayraca alınır.",
  ),
  h(
    "static-unutuldu",
    "k04-kapsam-ve-static",
    "Orta",
    "mantik",
    "Üç çağrıdan sonra 3 yazılsın.",
    r`
#include <stdio.h>

int say(void) {
    int n = 0;
    return ++n;
}

int main(void) {
    say();
    say();
    printf("%d\n", say());
    return 0;
}`,
    4,
    "3",
    ["    static int n = 0;", "    const int *n = 0;", "    int n = 1;"],
    [
      "n her çağrıda yeniden 0 ile oluşuyor.",
      "++n yerine n++ gerekir.",
      "say main’den sonra yazılmalı.",
    ],
    "static yerel değişken yalnız bir kez oluşur ve değerini çağrılar arasında korur.",
  ),
  h(
    "return-eksik",
    "k04-fonksiyonlar",
    "Zor",
    "calisma",
    "Büyük olan 9 yazılsın.",
    r`
#include <stdio.h>

int buyuk(int a, int b) {
    if (a > b) return a;
    if (a > b) return b;
}

int main(void) {
    printf("%d\n", buyuk(4, 9));
    return 0;
}`,
    5,
    "9",
    ["    return b;", "    if (b > a) return a;", "    return a;"],
    [
      "b büyük olduğunda hiçbir return çalışmıyor.",
      "Fonksiyon void olmalı.",
      "Parametreler ters sırada.",
    ],
    "Değer döndüren fonksiyonun her yolu return ile bitmelidir; burada b büyükken hiçbiri çalışmıyor.",
  ),
  h(
    "isaretsiz-geri",
    "k10-tanimsiz-davranis",
    "Zor",
    "mantik",
    "Farkın 0’dan küçük olduğu (1) yazılsın.",
    r`
unsigned a = 2, b = 5;
printf("%d\n", (a - b) < 0);`,
    1,
    "1",
    [
      "int a = 2, b = 5;",
      "unsigned a = 5, b = 2;",
      "unsigned long a = 2, b = 5;",
    ],
    [
      "unsigned eksi olamaz; çıkarma başa sarar.",
      "printf mantıksal sonucu yazamaz.",
      "2 ile 5 karşılaştırılamaz.",
    ],
    "İşaretsiz çıkarma çok büyük bir sayıya döner. Eksi çıkabilecek farkta int kullan.",
  ),
];

export const TAHMINLER: TahminSorusu[] = [
  t(
    "standart-surumu",
    "k00-c-nedir",
    "Kolay",
    r`
#include <stdio.h>

int main(void) {
    printf("C%d\n", 10 + 7);
    return 0;
}`,
    ["C17", "C10 + 7", "C%d", "17"],
    "Çalışma main ile başlar; %d yerine toplamın sonucu yazılır, başındaki C olduğu gibi kalır.",
  ),
  t(
    "printf-satir",
    "k01-ilk-program",
    "Kolay",
    r`
printf("A");
printf("B\n");
printf("C\n");`,
    ["AB\nC", "A\nB\nC", "ABC", "AB C"],
    "printf kendiliğinden satır değiştirmez; yalnız \\n yazılan yerde alt satıra geçilir.",
  ),
  t(
    "sifir-doldur",
    "k01-bicim-belirtecleri",
    "Kolay",
    r`printf("%03d|%-3d|\n", 7, 7);`,
    ["007|7  |", "7  |007|", "007|  7|", "7|7|"],
    "%03d üç haneye sıfırla tamamlar; %-3d ise sayıyı sola yaslayıp sağa boşluk koyar.",
  ),
  t(
    "char-topla",
    "k02-ondalik-ve-char",
    "Kolay",
    r`printf("%c%d\n", 'A' + 1, '3' - '0');`,
    ["B3", "A13", "663", "B51"],
    "Karakterler sayıdır. 'A' + 1 'B', '3' - '0' ise 3 eder.",
  ),
  t(
    "bolme-kalan",
    "k02-aritmetik",
    "Kolay",
    r`printf("%d %d\n", -7 / 2, 7 % 3);`,
    ["-3 1", "-4 1", "-3.5 1", "-3 2"],
    "C’de tam sayı bölmesi sıfıra doğru keser: -3,5 yerine -3 kalır. 7’nin 3’e bölümünden kalan 1’dir.",
  ),
  t(
    "son-ek",
    "k02-aritmetik",
    "Orta",
    r`
int a = 5;
int b = a++ + 2;
printf("%d %d\n", a, b);`,
    ["6 7", "6 8", "5 7", "5 8"],
    "a++ ifadeye eski değeri 5’i verir, a sonra artar; bu yüzden b 7 olur.",
  ),
  t(
    "else-bagi",
    "k03-if",
    "Zor",
    r`
int n = 7;
if (n > 5)
    if (n > 10)
        printf("A\n");
    else
        printf("B\n");`,
    ["B", "A", "Hiçbir şey yazmaz", "A\nB"],
    "else en yakın if’e bağlanır; derleyici girintiye bakmaz. 7 > 10 yanlış olduğu için B yazılır.",
  ),
  t(
    "continue",
    "k03-for",
    "Kolay",
    r`
for (int i = 0; i < 5; i++) {
    if (i == 2) continue;
    if (i == 4) break;
    printf("%d", i);
}
printf("\n");`,
    ["013", "01234", "0134", "01"],
    "continue 2’yi atlayıp sürdürür, break 4’te döngüyü bitirir; 0, 1 ve 3 yazılır.",
  ),
  t(
    "ic-ice",
    "k03-for",
    "Orta",
    r`
int n = 0;
for (int i = 0; i < 3; i++)
    for (int j = i; j < 3; j++)
        n++;
printf("%d\n", n);`,
    ["6", "9", "3", "5"],
    "j her seferinde i’den başladığı için iç döngü sırayla 3, 2 ve 1 kez döner.",
  ),
  t(
    "ozyineleme",
    "k04-ozyineleme",
    "Zor",
    r`
#include <stdio.h>

void f(int n) {
    if (n == 0) return;
    printf("%d", n);
    f(n - 1);
    printf("%d", n);
}

int main(void) {
    f(2);
    printf("\n");
    return 0;
}`,
    ["2112", "2121", "1221", "21"],
    "Çağrıdan önceki yazma gidişte (2, 1), sonraki yazma dönüşte (1, 2) yapılır.",
  ),
  t(
    "eksik-ilk-deger",
    "k05-diziler",
    "Kolay",
    r`
int d[4] = {1, 2};
printf("%d%d%d%d\n", d[0], d[1], d[2], d[3]);`,
    ["1200", "1212", "1222", "12"],
    "Listede iki değer var; ilk değer verilmeyen kalan elemanlar kendiliğinden 0 olur.",
  ),
  t(
    "sizeof-strlen",
    "k05-metinler",
    "Orta",
    r`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[10] = "kod";
    printf("%zu %zu\n", sizeof s, strlen(s));
    return 0;
}`,
    ["10 3", "4 3", "3 3", "10 10"],
    "sizeof diziye ayrılan 10 baytı, strlen ise sondaki sıfıra kadar olan 3 harfi ölçer.",
  ),
  t(
    "ortadaki-sifir",
    "k05-metinler",
    "Orta",
    r`
char s[] = "merhaba";
s[3] = '\0';
printf("%s\n", s);`,
    ["mer", "merh", "mer aba", "merhaba"],
    "%s ilk sonlandırıcı sıfırda durur; 3 numaralı yere sıfır konunca yalnız ilk üç harf görünür.",
  ),
  t(
    "isaretci-ilerle",
    "k06-isaretci-ve-dizi",
    "Orta",
    r`
int d[] = {4, 8, 15};
int *p = d;
p++;
printf("%d %d\n", *p, *p + 1);`,
    ["8 9", "8 15", "5 6", "4 8"],
    "p++ bir eleman ilerletir; *p + 1 ise değere ekler.",
  ),
  t(
    "iki-isaretci",
    "k06-adres-ve-isaretci",
    "Orta",
    r`
int a = 1, b = 2;
int *p = &a, *q = &b;
*p = *q;
b = 7;
printf("%d %d\n", a, *q);`,
    ["2 7", "7 7", "1 7", "2 2"],
    "*p = *q değeri kopyalar; sonra b değişince a değişmez.",
  ),
  t(
    "struct-kopya",
    "k07-struct",
    "Orta",
    r`
#include <stdio.h>

struct N {
    int x;
};

int main(void) {
    struct N a = {1};
    struct N b = a;
    struct N *p = &a;
    p->x = 5;
    printf("%d %d\n", a.x, b.x);
    return 0;
}`,
    ["5 1", "5 5", "1 1", "1 5"],
    "b, a’nın kopyasıdır ve eski değerde kalır; p ise a’nın kendisini gösterip onu değiştirir.",
  ),
  t(
    "enum-deger",
    "k07-enum-ve-typedef",
    "Kolay",
    r`
enum { A, B = 4, C };
printf("%d%d%d\n", A, B, C);`,
    ["045", "014", "145", "042"],
    "Sayım 0’dan başlar; B’ye 4 verildiği için C onun bir fazlası olan 5’i alır.",
  ),
  t(
    "bitler",
    "k07-bitler",
    "Orta",
    r`printf("%d %d %d\n", 5 & 6, 5 | 6, 5 ^ 6);`,
    ["4 7 3", "1 1 0", "4 11 3", "5 6 11"],
    "101 ve 110: ortak bit 100, birleşim 111, fark 011.",
  ),
  t(
    "kisa-devre",
    "k03-if",
    "Orta",
    r`
int n = 0;
if (n != 0 && 10 / n > 1) printf("A\n");
else printf("B\n");`,
    ["B", "A", "Program durur", "A\nB"],
    "Sol koşul yanlış olduğu için && sağdaki bölmeye hiç bakmaz ve else bölümü çalışır.",
  ),
  t(
    "snprintf-kes",
    "k10-guvenli-metin",
    "Zor",
    r`
char s[4];
int n = snprintf(s, sizeof s, "%s", "elma");
printf("%s %d\n", s, n);`,
    ["elm 4", "elma 4", "elm 3", "elma 3"],
    "Dört bayta üç harf ve sıfır sığar; dönüş değeri ise sınır olmasa gereken uzunluktur.",
  ),
  t(
    "fgets-satir",
    "k09-dosya",
    "Orta",
    r`
FILE *f = fopen("a.txt", "w");
if (!f) return 1;
fputs("x\ny\n", f);
fclose(f);
f = fopen("a.txt", "r");
if (!f) return 1;
char s[8];
int n = 0;
while (fgets(s, sizeof s, f)) n++;
fclose(f);
printf("%d %c\n", n, s[0]);`,
    ["2 y", "2 x", "1 x", "4 y"],
    "fgets her çağrıda bir satır okur; döngü iki kez döner ve dizide son okunan satır kalır.",
  ),
  t(
    "kosullu-derleme",
    "k09-onislemci",
    "Orta",
    r`
#include <stdio.h>
#define SEVIYE 2

int main(void) {
#if SEVIYE > 1
    printf("ayrıntı\n");
#endif
#ifndef SEVIYE
    printf("yok\n");
#else
    printf("%d\n", SEVIYE);
#endif
    return 0;
}`,
    ["ayrıntı\n2", "ayrıntı\nyok", "2", "yok\n2"],
    "Koşulu tutmayan satırlar derleyiciye hiç ulaşmaz. SEVIYE tanımlı ve 1’den büyük olduğu için ilk ve son printf kalır.",
  ),
];
