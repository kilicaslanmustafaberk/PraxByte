/** C++ soru bankası, üçüncü bölüm (0.9.5): az sorusu olan dersler. Yanıtlar gerçek derleyicide denetlenir. */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const t = tahminKur("cpp", "Ekrana ne yazılır?");
export const TAHMINLER_3: TahminSorusu[] = [
  t(
    "yan-yana-yazi",
    "c01-cout",
    "Kolay",
    `
std::cout << "A";
std::cout << "B\\n" << "C";`,
    ["AB\nC", "A\nB\nC", "ABC", "A\nBC"],
    "Yeni bir cout satırı yeni satır açmaz. Alt satıra yalnız \\n yazılan yerde geçilir.",
  ),
  t(
    "kopya-deger",
    "c02-degiskenler",
    "Kolay",
    `
int a = 3;
int b = a;
a = 10;
std::cout << b;`,
    ["3", "10", "0", "13"],
    "b, atama anında a'nın değerini kopyalar. Aralarında bağ kalmaz; a sonradan değişse de b aynı kalır.",
  ),
  t(
    "atilan-kesir",
    "c03-tur-donusumleri",
    "Orta",
    `
int x = static_cast<int>(7.9);
double y = x;
std::cout << x + y;`,
    ["14", "15.8", "16", "14.9"],
    "int'e çevirme yuvarlamaz, kesri atar: 7. Sonradan double'a çevrilmesi atılan kesri geri getirmez.",
  ),
  t(
    "kalan-once",
    "c03-oncelik",
    "Orta",
    `
std::cout << 10 - 7 % 4 * 2;`,
    ["4", "6", "8", "14"],
    "% ile * aynı önceliktedir ve soldan sağa yapılır: 7 % 4 = 3, 3 * 2 = 6. Çıkarma en son gelir.",
  ),
  t(
    "ilk-dogru-kosul",
    "c04-if-else",
    "Kolay",
    `
int puan = 95;
if (puan > 50) std::cout << "geçti";
else if (puan > 90) std::cout << "üstün";
else std::cout << "kaldı";`,
    ["geçti", "üstün", "geçtiüstün", "kaldı"],
    "Zincirde yalnız ilk doğru koşulun dalı çalışır. Dar koşul (> 90) önce yazılmalıydı.",
  ),
  t(
    "ortadaki-default",
    "c04-switch-case",
    "Zor",
    `
int x = 5;
switch (x) {
    case 1: std::cout << 1; break;
    default: std::cout << 0;
    case 2: std::cout << 2;
}`,
    ["02", "0", "2", "12"],
    "Eşleşen case yoktur; default'a gidilir. Orada break olmadığı için yürütme alttaki case 2'ye de geçer.",
  ),
  t(
    "degil-dagitma",
    "c04-karsilastirma-mantiksal",
    "Orta",
    `
bool a = true;
bool b = false;
std::cout << (!a || !b) << !(a || b);`,
    ["10", "11", "00", "01"],
    "İlki “en az biri yanlış” demektir ve doğrudur. İkincisi “ikisi de yanlış” demektir; a doğru olduğu için 0 olur.",
  ),
  t(
    "ucer-ucer",
    "c05-for-dongusu",
    "Kolay",
    `
for (int i = 1; i < 10; i += 3) std::cout << i;`,
    ["147", "14710", "123", "369"],
    "i her turda 3 artar: 1, 4, 7. 10 olunca i < 10 koşulu yanlıştır ve döngü biter.",
  ),
  t(
    "ic-dongu-baslangici",
    "c05-ic-ice-donguler",
    "Orta",
    `
for (int i = 1; i <= 3; ++i)
    for (int j = i; j <= 3; ++j)
        std::cout << j;`,
    ["123233", "123123123", "112123", "123321"],
    "İç döngü her seferinde i'den başlar: önce 1 2 3, sonra 2 3, en son yalnız 3.",
  ),
  t(
    "basamak-toplami",
    "c05-dongu-kaliplari",
    "Orta",
    `
int n = 472;
int toplam = 0;
while (n > 0) {
    toplam += n % 10;
    n /= 10;
}
std::cout << toplam;`,
    ["13", "472", "3", "11"],
    "% 10 son basamağı verir, / 10 onu atar. 2 + 7 + 4 = 13 olunca n sıfıra iner ve döngü biter.",
  ),
  t(
    "sirali-atama",
    "c06-diziler",
    "Orta",
    `
int d[]{1, 2, 3};
d[0] = d[2];
d[2] = d[0] + d[1];
std::cout << d[0] << d[1] << d[2];`,
    ["325", "323", "125", "324"],
    "Atamalar sırayla yapılır. d[0] önce 3 olur; ikinci satır eski 1'i değil bu yeni değeri toplar: 3 + 2 = 5.",
  ),
  t(
    "harfin-sirasi",
    "c06-karakterler",
    "Orta",
    `
char c = 'C';
std::cout << c - 'A' << static_cast<char>(c + 1);`,
    ["2D", "2C", "C1", "267"],
    "Harfler sayı olarak saklanır; aralarındaki fark int'tir: 2. char'a geri çevrilen toplam yine harf olarak yazılır.",
  ),
  t(
    "cagridan-sonra-yaz",
    "c07-ozyineleme",
    "Orta",
    `
#include <iostream>
void yaz(int n) {
    if (n == 0) return;
    yaz(n - 1);
    std::cout << n;
}
int main() { yaz(3); }`,
    ["123", "321", "3210", "0123"],
    "Yazma işi iç çağrıdan sonra yapılır. En içteki çağrı önce biter; bu yüzden önce 1, en son 3 yazılır.",
  ),
  t(
    "ayni-yeri-gosteren",
    "c09-pointer-mantigi",
    "Orta",
    `
int a = 1;
int b = 2;
int* p = &a;
int* q = &b;
p = q;
*p = 9;
std::cout << a << b;`,
    ["19", "92", "99", "12"],
    "p = q değeri değil adresi kopyalar. Artık iki pointer da b'yi gösterir; 9, b'ye yazılır.",
  ),
  t(
    "ortadan-baslayan",
    "c09-pointer-dizi",
    "Zor",
    `
int d[]{10, 20, 30, 40};
int* p = d + 1;
std::cout << p[1] << ' ' << *(p - 1);`,
    ["30 10", "20 10", "20 0", "30 20"],
    "p, 20'yi gösterir. p[1] ondan bir sonraki öğe, *(p - 1) bir önceki öğedir.",
  ),
  t(
    "yapi-kopyasi",
    "c11-struct",
    "Kolay",
    `
struct Nokta { int x; int y; };
Nokta a{1, 2};
Nokta b = a;
b.x = 9;
std::cout << a.x << b.x << b.y;`,
    ["192", "992", "191", "102"],
    "Atama bütün alanları kopyalar ve iki ayrı nesne oluşur. b.x değişince a.x aynı kalır.",
  ),
  t(
    "blok-sonunda-yikilis",
    "c12-constructor-destructor",
    "Zor",
    `
#include <iostream>
struct Kapi {
    Kapi() { std::cout << '+'; }
    ~Kapi() { std::cout << '-'; }
};
int main() {
    { Kapi a; }
    Kapi b;
    std::cout << '|';
}`,
    ["+-+|-", "++|--", "+-+-|", "++-|-"],
    "a, iç blok kapanınca yıkılır. b ise main bitene kadar yaşar; onun yıkıcısı | işaretinden sonra çalışır.",
  ),
  t(
    "dilimlenen-nesne",
    "c13-cok-bicimlilik",
    "Zor",
    `
#include <iostream>
struct Arac {
    virtual ~Arac() = default;
    virtual char ad() const { return 'A'; }
};
struct Bisiklet : Arac {
    char ad() const override { return 'B'; }
};
void kopyayla(Arac a) { std::cout << a.ad(); }
void referansla(const Arac& a) { std::cout << a.ad(); }
int main() {
    Bisiklet b;
    kopyayla(b);
    referansla(b);
}`,
    ["AB", "BB", "AA", "BA"],
    "Değerle alınınca yalnız Arac bölümü kopyalanır (dilimlenme). Çok biçimlilik için referans ya da pointer gerekir.",
  ),
  t(
    "ortadan-silme",
    "c16-vector",
    "Orta",
    `
std::vector<int> v{1, 2, 3, 4};
v.erase(v.begin() + 1);
std::cout << v[1] << v.size();`,
    ["33", "24", "34", "23"],
    "erase ikinci öğeyi siler ve arkadakiler bir öne kayar. Artık v[1] 3'tür, boyut da 3'e iner.",
  ),
  t(
    "insert-ezmez",
    "c16-map",
    "Zor",
    `
std::map<std::string, int> m{{"a", 1}};
m.insert({"a", 5});
m["b"] = 2;
std::cout << m["a"] << m.size();`,
    ["12", "52", "13", "53"],
    'insert, anahtar varsa hiçbir şey yapmaz; değer 1 kalır. Değiştirmek için m["a"] = 5 yazılır.',
  ),
  t(
    "kumenin-basi",
    "c16-set",
    "Orta",
    `
std::set<int> s{5, 1, 5, 3};
std::cout << *s.begin() << s.count(5) << s.size();`,
    ["113", "524", "124", "513"],
    "set öğeleri sıralı ve tek tutar: 1, 3, 5. Başta 1 vardır; count en çok 1 olabilir.",
  ),
  t(
    "referansla-yakala",
    "c17-lambda",
    "Orta",
    `
int toplam = 0;
auto ekle = [&toplam](int x) { toplam += x; };
ekle(2);
ekle(5);
std::cout << toplam;`,
    ["7", "0", "5", "2"],
    "& ile yakalanan değişkenin kendisi kullanılır. İki çağrı da dışarıdaki toplam üzerinde birikir.",
  ),
  t(
    "sirala-ve-bul",
    "c17-algoritmalar",
    "Orta",
    `
std::vector<int> v{4, 1, 3};
std::sort(v.begin(), v.end());
auto yer = std::find(v.begin(), v.end(), 4);
std::cout << v.front() << yer - v.begin();`,
    ["12", "40", "10", "13"],
    "Sıralanınca 1, 3, 4 olur. find yerin kendisini verir; baştan farkı alınca sıra numarası 2 bulunur.",
  ),
  t(
    "kuyrugun-iki-ucu",
    "c21-yigin-kuyruk",
    "Kolay",
    `
#include <iostream>
#include <queue>
int main() {
    std::queue<int> q;
    q.push(1);
    q.push(2);
    q.push(3);
    q.pop();
    std::cout << q.front() << q.back();
}`,
    ["23", "12", "13", "32"],
    "Kuyrukta ilk giren ilk çıkar; pop 1'i atar. Önde 2, arkada son giren 3 kalır.",
  ),
  t(
    "yariya-bolme-adimi",
    "c22-arama",
    "Zor",
    `
int sol = 0;
int sag = 100;
int adim = 0;
while (sol < sag) {
    int orta = (sol + sag) / 2;
    if (orta < 60) sol = orta + 1;
    else sag = orta;
    ++adim;
}
std::cout << sol << ' ' << adim;`,
    ["60 6", "60 60", "59 6", "61 7"],
    "Her adımda aralık yarıya iner: 50, 75, 63, 57, 60 ve 59 denenir. 100 değer için 6 ya da 7 adım yeter.",
  ),
  t(
    "isaretsiz-sarma",
    "c23-tanimsiz-davranis",
    "Zor",
    `
unsigned a = 2;
unsigned b = 3;
std::cout << (a - b > 0) << (a > b);`,
    ["10", "00", "11", "01"],
    "unsigned eksi olamaz; 2 - 3 çok büyük bir sayıya sarar ve 0'dan büyük çıkar. Doğrudan karşılaştırma güvenlidir.",
  ),
];
