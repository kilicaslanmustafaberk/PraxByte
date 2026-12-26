/** Hata bulma sorusu olmayan derslere ek sorular (0.9.4). */
import { type HataSorusu, hataKur } from "./tip.ts";

const c = hataKur("cpp");
export const CPP_DERIN_HATA: HataSorusu[] = [
  c(
    "eksik-son-tur",
    "c05-while-dowhile",
    "Kolay",
    "mantik",
    "3’ten 1’e geri say: 321",
    `
int n = 3;
while (n > 1) {
    std::cout << n;
    --n;
}`,
    2,
    "321",
    ["while (n > 0) {", "while (n > 2) {", "while (n < 1) {"],
    [
      "Koşul n = 1 iken yanlış olur; 1 yazılmaz.",
      "--n döngünün başında olmalıdır.",
      "while yalnız artan sayılarla çalışır.",
    ],
    "Son yazılacak değer koşulu geçmelidir. n > 0, 1’i de kapsar.",
  ),
  c(
    "ters-kosul",
    "c04-kosul-ifadesi",
    "Kolay",
    "mantik",
    "Sıcaklık eksideyse buz, değilse su yaz.",
    `
int derece = -4;
std::cout << (derece < 0 ? "su" : "buz");`,
    2,
    "buz",
    [
      'std::cout << (derece < 0 ? "buz" : "su");',
      'std::cout << (derece < -4 ? "buz" : "su");',
      'std::cout << (derece > 0 ? "buz" : "su");',
    ],
    [
      "İki değerin yeri ters: koşul doğruyken ilk değer seçilir.",
      "Koşul ifadesi metin döndüremez.",
      "Eksi sayılar < ile karşılaştırılamaz.",
    ],
    "Soru işaretinden sonraki değer koşul doğruysa, iki noktadan sonraki yanlışsa seçilir.",
  ),
  c(
    "erken-break",
    "c05-break-continue",
    "Orta",
    "mantik",
    "1’den 4’e kadar sayıları topla, yalnız 2’yi atla.",
    `
int toplam = 0;
for (int i = 1; i <= 4; ++i) {
    if (i == 2) break;
    toplam += i;
}
std::cout << toplam;`,
    3,
    "8",
    ["if (i == 2) continue;", "if (i != 2) continue;", "if (i == 2) i = 4;"],
    [
      "break döngüyü bitirir; yalnız o turu atlamak gerekir.",
      "toplam döngünün içinde tanımlanmalıdır.",
      "Döngü 0’dan başlamalıdır.",
    ],
    "continue yalnız o turun kalanını atlar: 1 + 3 + 4 = 8. break ile 3 ve 4 de dışarıda kalır.",
  ),
  c(
    "satir-sutun",
    "c06-cok-boyutlu-diziler",
    "Orta",
    "mantik",
    "İkinci satırın toplamını yaz.",
    `
int m[2][2] = {{1, 2}, {3, 4}};
int toplam = 0;
for (int i = 0; i < 2; ++i)
    toplam += m[i][1];
std::cout << toplam;`,
    4,
    "7",
    ["toplam += m[1][i];", "toplam += m[0][i];", "toplam += m[i][i];"],
    [
      "Satır sabit kalmalı; burada sütun sabit tutulmuş.",
      "İki boyutlu dizide tek döngü kullanılamaz.",
      "toplam 1 ile başlamalıdır.",
    ],
    "İlk indis satırdır. İkinci satır için m[1][i] yazılır; m[i][1] ikinci sütunu toplar.",
  ),
  c(
    "kayip-return",
    "c07-parametre-donus",
    "Kolay",
    "derleme",
    "Üçün karesini yaz.",
    `
#include <iostream>

void kare(int x) {
    return x * x;
}

int main() {
    std::cout << kare(3);
}`,
    3,
    "9",
    ["int kare(int x) {", "int kare() {", "void kare(int& x) {"],
    [
      "void fonksiyon değer döndüremez.",
      "x * x ayrı bir değişkene yazılmalıdır.",
      "kare, main’den sonra tanımlanmalıdır.",
    ],
    "Dönüş türü, return ile gönderilen değerin türünü söyler. void “değer dönmez” demektir.",
  ),
  c(
    "adres-topla",
    "c09-pointer-dizi",
    "Orta",
    "mantik",
    "Dizinin ikinci elemanını yaz.",
    `
int d[] = {5, 20, 9};
int* p = d;
std::cout << *p + 1;`,
    3,
    "20",
    [
      "std::cout << *(p + 1);",
      "std::cout << *p + 2;",
      "std::cout << *(p + 2);",
    ],
    [
      "Yıldız toplamadan önce uygulanır; önce pointer ilerlemelidir.",
      "p dizinin sonunu gösterir.",
      "Pointer’a sayı eklenemez.",
    ],
    "*p + 1, ilk elemanın değerine 1 ekler: 6. *(p + 1) bir eleman ilerleyip oradaki değeri okur.",
  ),
  c(
    "enum-ad",
    "c11-enum",
    "Orta",
    "derleme",
    "Işık yeşilse gec yaz.",
    `
enum class Isik { Kirmizi, Yesil };

int main() {
    Isik i = Yesil;
    if (i == Isik::Yesil) std::cout << "gec";
}`,
    4,
    "gec",
    ["Isik i = Isik::Yesil;", 'Isik i = "Yesil";', "Isik i = 1;"],
    [
      "enum class değeri türün adıyla birlikte yazılır.",
      "enum class yalnız sayı tutar; ad kullanılamaz.",
      "Isik main içinde tanımlanmalıdır.",
    ],
    "enum class adları dışarı sızdırmaz: Isik::Yesil yazılır. Sayıdan da kendiliğinden dönüşüm yoktur.",
  ),
  c(
    "set-indis",
    "c16-set",
    "Orta",
    "derleme",
    "Kümenin en küçük değerini yaz.",
    `
std::set<int> s{8, 4, 5};
std::cout << s[0];`,
    2,
    "4",
    [
      "std::cout << *s.begin();",
      "std::cout << s.begin();",
      "std::cout << s.size();",
    ],
    [
      "set sıra numarasıyla okunamaz.",
      "set boş oluşturulmuştur.",
      "set yalnız metin saklar.",
    ],
    "set sıralı durur ama [ ] sunmaz. En küçük değeri begin() gösterir; değeri almak için başına * konur.",
  ),
  c(
    "degerle-yakala",
    "c17-lambda",
    "Orta",
    "derleme",
    "Lambda dıştaki sayacı iki kez artırsın.",
    `
int sayac = 0;
auto artir = [sayac] { ++sayac; };
artir();
artir();
std::cout << sayac;`,
    2,
    "2",
    [
      "auto artir = [&sayac] { ++sayac; };",
      "auto artir = [] { ++sayac; };",
      "auto artir = [sayac]() mutable { ++sayac; };",
    ],
    [
      "Değerle yakalanan kopya değiştirilemez; dıştaki değişkene referans gerekir.",
      "Lambda yalnız bir kez çağrılabilir.",
      "sayac static olmalıdır.",
    ],
    "[&sayac] dıştaki değişkenin kendisine bağlanır. mutable yazmak derlemeyi düzeltir ama yalnız kopyayı artırır; dıştaki 0 kalır.",
  ),
  c(
    "bos-yigin",
    "c21-yigin-kuyruk",
    "Orta",
    "mantik",
    "Yığındaki bütün sayıları üstten başlayarak yaz.",
    `
std::stack<int> y;
y.push(1);
y.push(2);
y.push(3);
while (y.size() > 1) {
    std::cout << y.top();
    y.pop();
}`,
    5,
    "321",
    ["while (!y.empty()) {", "while (y.size() > 2) {", "while (y.empty()) {"],
    [
      "Son eleman kalınca döngü biter ve o yazılmaz.",
      "pop, top’tan önce çağrılmalıdır.",
      "stack ilk giren elemanı önce verir.",
    ],
    "Koşul “birden çok eleman varken” olursa son eleman yığında kalır. “Boş değilken” koşulu onu da kapsar; boş yığında top() çağrısını da önler.",
  ),
  c(
    "kopya-ile-dongu",
    "c20-auto",
    "Orta",
    "mantik",
    "Bütün sayıları iki katına çıkar ve yaz.",
    `
std::vector<int> v{1, 2, 3};
for (auto x : v) x *= 2;
for (int x : v) std::cout << x;`,
    2,
    "246",
    [
      "for (auto& x : v) x *= 2;",
      "for (int x : v) x *= 2;",
      "for (auto& x : v) x * 2;",
    ],
    [
      "auto x her elemanın kopyasıdır; asıl eleman değişmez.",
      "auto, vector ile kullanılamaz.",
      "Çarpma için ayrı bir vector gerekir.",
    ],
    "auto& elemanın kendisine bağlanır. Son seçenek çarpar ama sonucu hiçbir yere yazmaz.",
  ),
  c(
    "sayac-paylasilmaz",
    "c12-statik-uyeler",
    "Orta",
    "mantik",
    "Kaç nesne oluşturulduğunu yaz.",
    `
struct Bilet {
    inline static int toplam = 0;
    Bilet() { toplam = 1; }
};

int main() {
    Bilet a, b, c;
    std::cout << Bilet::toplam;
}`,
    3,
    "3",
    [
      "Bilet() { ++toplam; }",
      "Bilet() { toplam = 0; }",
      "Bilet() { int toplam = 3; }",
    ],
    [
      "Kurucu sayacı artırmak yerine her seferinde 1 yapıyor.",
      "static üye kurucuda kullanılamaz.",
      "Her nesnenin kendi toplam değeri vardır.",
    ],
    "static üye bütün nesnelerde ortaktır; her kurucu onu bir artırmalıdır. Son seçenek yeni bir yerel değişken oluşturur ve ortak sayaca dokunmaz.",
  ),
];

const a = hataKur("asm8086");
export const ASM_DERIN_HATA: HataSorusu[] = [
  a(
    "kalan-ah",
    "a13-bolme",
    "Orta",
    "mantik",
    "1000’in 300’e bölümünden kalan BX’te olsun.",
    `
        mov ax, 1000
        mov dx, 0
        mov cx, 300
        div cx
        mov bx, ax
        hlt`,
    5,
    "BX = 100",
    ["mov bx, dx", "mov bl, ah", "mov bx, cx"],
    [
      "16 bitlik bölmede bölüm AX’te, kalan DX’tedir.",
      "Kalan her bölmede AH’dedir.",
      "DIV sonucu CX’e yazar.",
    ],
    "Bölen 16 bitlik olduğu için bölünen DX:AX’tir. Bölüm AX = 3, kalan DX = 100 olur. AH’deki kalan yalnız 8 bitlik bölende geçerlidir.",
  ),
  a(
    "bayt-bayt-dizi",
    "a11-dizi-erisimi",
    "Orta",
    "mantik",
    "Üç baytın toplamı AL’de olsun: 60",
    `
        mov si, dizi
        mov cx, 3
        mov al, 0
tekrar: add al, [si]
        add si, 2
        loop tekrar
        hlt
dizi:   db 10, 20, 30, 5, 5`,
    5,
    "AL = 60",
    ["inc si", "add si, 3", "dec si"],
    [
      "Elemanlar bir bayttır; SI birer artmalıdır.",
      "CX, dizinin adresini tutmalıdır.",
      "ADD bellekten okuyamaz.",
    ],
    "SI ikişer artınca 10, 30 ve 5 toplanır. DB elemanları yan yana birer bayttır.",
  ),
  a(
    "isaret-yayilmali",
    "a01-isaretli-isaretsiz",
    "Zor",
    "mantik",
    "AL = −1 işaretli olarak AX’e genişlesin.",
    `
        mov al, 0FFh
        mov ah, 0
        hlt`,
    2,
    "AX = 0FFFFh",
    ["cbw", "mov ah, 1", "neg al"],
    [
      "Üst baytı 0 yapmak sayıyı 255 yapar; işaret biti yayılmalıdır.",
      "AL’ye 0FFh yazılamaz.",
      "AX eksi sayı tutamaz.",
    ],
    "CBW, AL’nin işaret bitini AH’nin bütün bitlerine yayar: FFh, FFFFh olur ve değer −1 kalır.",
  ),
  a(
    "dizi-yonu",
    "a15-movs-lods-stos",
    "Orta",
    "mantik",
    "İkinci bayt (8) AL’de olsun.",
    `
        mov si, dizi
        std
        lodsb
        lodsb
        hlt
        db 1
dizi:   db 7, 8, 9`,
    2,
    "AL = 8",
    ["cld", "inc si", "dec si"],
    [
      "Yön bayrağı 1 olunca LODSB geriye gider.",
      "LODSB yalnız bir kez kullanılabilir.",
      "SI yerine DI yüklenmelidir.",
    ],
    "CLD yönü ileri yapar: önce 7, sonra 8 okunur. SI’yi elle kaydırmak yönü düzeltmez; okuma yanlış bayttan başlar.",
  ),
  a(
    "ust-yari-kalir",
    "a02-genel-yazmaclar",
    "Kolay",
    "mantik",
    "AX tam olarak 5 olsun.",
    `
        mov ax, 1234h
        mov al, 5
        hlt`,
    2,
    "AX = 5",
    ["mov ax, 5", "mov ah, 5", "add ax, 5"],
    [
      "Yalnız alt yarı değişir; AH’de 12h kalır.",
      "AL’ye 5 yazılamaz.",
      "MOV, eski değere ekler.",
    ],
    "MOV AL, 5’ten sonra AX = 1205h olur. Bütün yazmacı yenilemek için AX’e yaz.",
  ),
  a(
    "uzerine-yazma",
    "birlesik-aktarim-aritmetik",
    "Orta",
    "mantik",
    "(6 + 4) − 3 işleminin sonucu AX’te olsun.",
    `
        mov ax, 6
        add ax, 4
        mov ax, 3
        hlt`,
    3,
    "AX = 7",
    ["sub ax, 3", "add ax, 3", "neg ax"],
    [
      "MOV önceki toplamı siler; çıkarma gerekir.",
      "ADD sonucu BX’e yazar.",
      "AX yalnız bir kez değişebilir.",
    ],
    "MOV üzerine yazar. Ara sonuçla işlem sürdürmek için SUB AX, 3 kullanılır.",
  ),
];

const s = hataKur("tsql");
export const SQL_DERIN_HATA: HataSorusu[] = [
  s(
    "en-yeni-siparis",
    "t03-order-by",
    "Kolay",
    "mantik",
    "Siparişleri en yeniden eskiye sırala.",
    `
SELECT SiparisId
FROM Siparis
WHERE Tarih < '2026-11-30'
ORDER BY Tarih;`,
    4,
    "103 | 102 | 101",
    ["ORDER BY Tarih DESC;", "ORDER BY SiparisId;", "ORDER BY Durum;"],
    [
      "Yön yazılmazsa küçükten büyüğe sıralanır.",
      "Tarih sütunu sıralanamaz.",
      "WHERE sıralamayı bozar.",
    ],
    "Varsayılan yön ASC’dir. En yeni tarih en büyük değerdir; DESC onu başa alır.",
  ),
  s(
    "sol-tablo",
    "t06-diger-birlestirmeler",
    "Orta",
    "mantik",
    "Çalışanı olmasa da bütün departmanları say.",
    `
SELECT COUNT(DISTINCT d.DepartmanId)
FROM Departman AS d
JOIN Calisan AS c ON c.DepartmanId = d.DepartmanId AND c.Maas > 60000;`,
    3,
    "3",
    [
      "LEFT JOIN Calisan AS c ON c.DepartmanId = d.DepartmanId AND c.Maas > 60000;",
      "RIGHT JOIN Calisan AS c ON c.DepartmanId = d.DepartmanId AND c.Maas > 60000;",
      "JOIN Calisan AS c ON c.DepartmanId = d.DepartmanId AND c.Maas > 90000;",
    ],
    [
      "INNER JOIN, koşula uyan çalışanı olmayan departmanı düşürür.",
      "COUNT, DISTINCT ile kullanılamaz.",
      "ON içinde iki koşul yazılamaz.",
    ],
    "Korunacak tablo FROM’da, yani soldadır; LEFT JOIN onu eksiksiz tutar.",
  ),
  s(
    "sayfa-hesabi",
    "t08-sayfalama-offset-ve-fetch",
    "Orta",
    "mantik",
    "Sayfada iki müşteri var. İkinci sayfayı getir: 3 ve 4 numara.",
    `
SELECT MusteriId
FROM Musteri
ORDER BY MusteriId
OFFSET 1 ROWS FETCH NEXT 2 ROWS ONLY;`,
    4,
    "3 | 4",
    [
      "OFFSET 2 ROWS FETCH NEXT 2 ROWS ONLY;",
      "OFFSET 4 ROWS FETCH NEXT 2 ROWS ONLY;",
      "OFFSET 2 ROWS FETCH NEXT 1 ROWS ONLY;",
    ],
    [
      "OFFSET sayfa değil, atlanacak satır sayısıdır.",
      "FETCH, OFFSET’ten önce yazılmalıdır.",
      "ORDER BY sayfalamada kullanılamaz.",
    ],
    "Atlanacak satır = (sayfa − 1) × sayfadaki satır = (2 − 1) × 2 = 2.",
  ),
  s(
    "sinir-tarihi",
    "t05-count-sum-ve-avg",
    "Orta",
    "mantik",
    "Kasım 2026’daki siparişlerin sayısını yaz.",
    `
SELECT COUNT(*)
FROM Siparis
WHERE Tarih BETWEEN '2026-11-01' AND '2026-12-01';`,
    3,
    "3",
    [
      "WHERE Tarih >= '2026-11-01' AND Tarih < '2026-12-01';",
      "WHERE Tarih > '2026-11-02' AND Tarih < '2026-12-01';",
      "WHERE Tarih >= '2026-11-01' AND Tarih <= '2026-12-01';",
    ],
    [
      "BETWEEN bitiş gününü de alır; 1 Aralık siparişleri karışır.",
      "BETWEEN tarihlerle kullanılamaz.",
      "COUNT(*) NULL tarihleri sayar.",
    ],
    "BETWEEN iki ucu da kapsar. Ay sorgusunda başlangıç dahil, sonraki ayın ilk günü hariç yazmak güvenlidir.",
  ),
  s(
    "null-sayilmaz",
    "t00-null",
    "Orta",
    "mantik",
    "E-postası girilmemiş üyeyi bul.",
    `
SELECT AdSoyad
FROM Uye
WHERE Eposta = NULL;`,
    3,
    "Selma Ok",
    [
      "WHERE Eposta IS NULL;",
      "WHERE Eposta = '';",
      "WHERE Eposta IS NOT NULL;",
    ],
    [
      "NULL ile eşitlik bilinmiyor sonucunu verir; hiçbir satır gelmez.",
      "NULL tırnak içinde yazılmalıdır.",
      "Eposta sütunu sayı olmalıdır.",
    ],
    "NULL bir değer değildir, IS NULL ile aranır. Boş metin ('') de NULL ile aynı şey değildir.",
  ),
  s(
    "yanlis-hedef-satir",
    "t10-normallestirme",
    "Zor",
    "mantik",
    "Yalnız Ankara’daki Ayla Demir (1) Bursa’ya taşınsın; sonra Bursa’daki müşteri sayısı 2 olsun, Ankara’da 1 kişi kalsın.",
    `
UPDATE Musteri SET Sehir = N'Bursa'
WHERE AdSoyad = N'Onur Kılıç' OR AdSoyad = N'Ayla Demir';
SELECT Sehir, COUNT(*)
FROM Musteri
WHERE Sehir IN (N'Ankara', N'Bursa')
GROUP BY Sehir
ORDER BY Sehir;`,
    2,
    "Ankara, 1 | Bursa, 2",
    [
      "WHERE MusteriId = 1;",
      "WHERE MusteriId = 3;",
      "WHERE Sehir = N'Ankara';",
    ],
    [
      "Ad tek bir kişiyi göstermez; satır anahtarla seçilmelidir.",
      "UPDATE yalnız bir sütunda çalışır.",
      "GROUP BY, UPDATE’ten önce yazılmalıdır.",
    ],
    "Ad benzersiz değildir; aynı adı taşıyan başka satırlar da değişebilir. Birincil anahtarla yazılan koşul tam olarak bir satırı seçer.",
  ),
];
