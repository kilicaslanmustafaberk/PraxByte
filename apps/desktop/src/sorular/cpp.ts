/** C++ soru bankası. `main` içermeyen kod main'in gövdesidir; #include satırları kısalık için yazılmamıştır. */

import { CPP_BASLANGIC } from "./baslangic.ts";
import { HATALAR_2, TAHMINLER_2 } from "./cpp-2.ts";
import { TAHMINLER_3 } from "./cpp-3.ts";
import { TAHMINLER_4 } from "./cpp-4.ts";
import { CPP_DERIN } from "./derinlik.ts";
import { CPP_DERIN_HATA } from "./derinlik-hata.ts";
import { CPP_DERS_HATA } from "./ders-hatalari.ts";
import { CPP_EK } from "./tamamlayici.ts";
import { CPP_TEKLI, CPP_TEKLI_HATA } from "./tekli.ts";
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("cpp");
export const HATALAR: HataSorusu[] = [
  h(
    "noktali-virgul",
    "c01-cout",
    "Kolay",
    "derleme",
    "Ekrana Merhaba! yaz.",
    `
std::cout << "Merhaba"
std::cout << "!";`,
    1,
    "Merhaba!",
    [`std::cout << "Merhaba";`, `std::cout >> "Merhaba";`, `cout << "Merhaba"`],
    [
      "Satırın sonunda noktalı virgül yok.",
      "Metin tek tırnakla yazılmalıydı.",
      "İki cout art arda kullanılamaz.",
    ],
    "Derleyici, noktalı virgül görmeyince ikinci satırı birincinin devamı sanır. Clang (PraxByte’taki derleyici) eksikliği ilk satırın sonunda gösterir; MSVC ikinci satırı gösterebilir.",
  ),
  h(
    "yanlis-ad",
    "c02-degiskenler",
    "Kolay",
    "derleme",
    "Yaşı bir artırıp yaz.",
    `
int yas = 20;
yaz = yas + 1;
std::cout << yas;`,
    2,
    "21",
    ["yas = yas + 1;", "int yas = yas + 1;", "yaz == yas + 1;"],
    [
      "yaz adında bir değişken tanımlanmadı.",
      "yas değiştirilemez.",
      "Toplama için parantez gerekir.",
    ],
    "Tek harflik yazım hatası bambaşka bir ad demektir. int yas = … yazmak da çözüm değildir: aynı ad ikinci kez tanımlanmış olur.",
  ),
  h(
    "bos-sabit",
    "c02-sabitler",
    "Kolay",
    "derleme",
    "Bir haftadaki saat sayısını yaz.",
    `
const int gun;
std::cout << gun * 24;`,
    1,
    "168",
    ["const int gun = 7;", "const gun = 7;", "int const gun;"],
    [
      "Sabite tanımlanırken değer verilmedi.",
      "Sabitin adı büyük harfle yazılmalıydı.",
      "Sabit çarpma işleminde kullanılamaz.",
    ],
    "const değişkene sonradan değer verilemez. Bu yüzden değeri tanımlandığı satırda yazılmalıdır.",
  ),
  h(
    "tam-bolme",
    "c03-tur-donusumleri",
    "Orta",
    "mantik",
    "7 puanın 2 sınava göre ortalamasını yaz.",
    `
int toplam = 7, adet = 2;
double ort = toplam / adet;
std::cout << ort;`,
    2,
    "3.5",
    [
      "double ort = static_cast<double>(toplam) / adet;",
      "double ort = static_cast<double>(toplam / adet);",
      "double ort = (toplam / adet) * 1.0;",
    ],
    [
      "İki tam sayının bölümü tam sayıdır; kesir atamadan önce kaybolur.",
      "double en çok bir basamak gösterir.",
      "Bölen, bölünenden büyük olmalıdır.",
    ],
    "Sağ taraf önce hesaplanır: 7 / 2 = 3. Dönüşüm bölmeden önce yapılmalıdır; sonuca uygulanırsa kesir geri gelmez.",
  ),
  h(
    "tek-esittir",
    "c04-if-else",
    "Kolay",
    "mantik",
    "x beş mi, değil mi yaz.",
    `
int x = 3;
if (x = 5)
    std::cout << "beş";
else
    std::cout << "değil";`,
    2,
    "değil",
    ["if (x == 5)", "if (x != 5)", "if (5 = x)"],
    [
      "Tek eşittir karşılaştırmaz; x’e 5 atar.",
      "else için ayrıca koşul yazılmalıydı.",
      "if içinde sayı kullanılamaz.",
    ],
    "Atamanın sonucu 5’tir ve sıfırdan farklı her değer doğru sayılır. Koşul hep doğru olur, üstelik x de değişir.",
  ),
  h(
    "zincir-kosul",
    "c04-karsilastirma-mantiksal",
    "Orta",
    "derleme",
    "x 0 ile 10 arasında mı yaz.",
    `
int x = 25;
if (0 < x < 10)
    std::cout << "içeride";
else
    std::cout << "dışarıda";`,
    2,
    "dışarıda",
    ["if (0 < x && x < 10)", "if (0 < x || x < 10)", "if ((0 < x) < 10)"],
    [
      "0 < x önce true, yani 1 olur; sonra 1 < 10 karşılaştırılır.",
      "25 sayısı int’e sığmaz.",
      "Küçüktür işareti ters yazılmıştır.",
    ],
    "C++ matematikteki aralık yazımını böyle okumaz. Soldan sağa ilerler ve true’yu 1 sayar; koşul her x için doğru olurdu. PraxByte’taki derleyici bu yazımı durdurur; başka derleyiciler yalnız uyarabilir.",
  ),
  h(
    "eksik-break",
    "c04-switch-case",
    "Kolay",
    "mantik",
    "1 için yalnız Pzt yaz.",
    `
int gun = 1;
switch (gun) {
    case 1: std::cout << "Pzt";
    case 2: std::cout << "Sal"; break;
}`,
    3,
    "Pzt",
    [
      `case 1: std::cout << "Pzt"; break;`,
      `case 1: std::cout << "Pzt"; continue;`,
      `case 1; std::cout << "Pzt"; break;`,
    ],
    [
      "break olmadığı için çalışma sonraki case’e geçer.",
      "case sayıları 0’dan başlamalıydı.",
      "default yazılmadığı için iki dal da çalışır.",
    ],
    "case yalnız başlangıç noktasıdır. break görülene kadar aşağıdaki satırlar da çalışır. continue yalnız döngülerde kullanılır.",
  ),
  h(
    "bir-eksik",
    "c05-for-dongusu",
    "Kolay",
    "mantik",
    "1’den 5’e kadar sayıları topla.",
    `
int t = 0;
for (int i = 1; i < 5; i++)
    t += i;
std::cout << t;`,
    2,
    "15",
    [
      "for (int i = 1; i <= 5; i++)",
      "for (int i = 0; i < 5; i++)",
      "for (int i = 1; i < 5; ++i)",
    ],
    [
      "i < 5 koşulu 5’i dışarıda bırakır.",
      "t sıfırdan başlamamalıydı.",
      "i++ yerine ++i yazılmalıydı.",
    ],
    "Döngü i = 5 olunca durur ve 5 toplanmaz; sonuç 10 çıkar. i++ ile ++i bu satırda aynı işi yapar.",
  ),
  h(
    "fazla-noktali-virgul",
    "c05-dongu-kaliplari",
    "Orta",
    "mantik",
    "Üç yıldız yaz.",
    `
for (int i = 0; i < 3; i++);
    std::cout << "*";`,
    1,
    "***",
    [
      "for (int i = 0; i < 3; i++)",
      "for (int i = 0; i <= 3; i++);",
      "for (int i = 0; i < 3; i++) break;",
    ],
    [
      "Satır sonundaki noktalı virgül döngünün gövdesini boş bırakır.",
      "Döngü 1’den başlamalıydı.",
      "Yıldız tek tırnakla yazılmalıydı.",
    ],
    "Döngü üç kez hiçbir şey yapmadan döner. Girintili yıldız satırı döngünün dışındadır ve bir kez çalışır.",
  ),
  h(
    "ucgen",
    "c05-ic-ice-donguler",
    "Orta",
    "mantik",
    "Üç satırda 1, 2 ve 3 yıldız yaz.",
    `
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < i; j++)
        std::cout << "*";
    std::cout << "\\n";
}`,
    2,
    "*\n**\n***",
    [
      "for (int j = 0; j <= i; j++)",
      "for (int j = 1; j < i; j++)",
      "for (int j = i; j < i; j++)",
    ],
    [
      "i = 0 iken iç döngü hiç dönmez; her satırda bir yıldız eksik kalır.",
      "İç döngü i’yi değiştirir.",
      "Satır sonu iç döngünün içinde olmalıydı.",
    ],
    "Yıldız sayısı i + 1 olmalıdır. j <= i yazınca iç döngü i + 1 kez döner.",
  ),
  h(
    "dizi-disi",
    "c06-diziler",
    "Orta",
    "calisma",
    "Üç sayının toplamını yaz.",
    `
int d[3] = {5, 6, 7};
int t = 0;
for (int i = 0; i <= 3; i++)
    t += d[i];
std::cout << t;`,
    3,
    "18",
    [
      "for (int i = 0; i < 3; i++)",
      "for (int i = 1; i <= 3; i++)",
      "for (int i = 0; i <= 4; i++)",
    ],
    [
      "Son turda d[3] okunur; dizinin son indisi 2’dir.",
      "Dizinin boyutu 4 olmalıydı.",
      "t ondalıklı tanımlanmalıydı.",
    ],
    "Dizinin dışını okumak tanımsız davranıştır. Bazen doğru sonuç bile görünebilir; bu, kodun doğru olduğunu göstermez.",
  ),
  h(
    "rakam-kodu",
    "c06-karakterler",
    "Orta",
    "mantik",
    "‘7’ karakterinin sayı değerinin iki katını yaz.",
    `
char c = '7';
int n = c;
std::cout << n * 2;`,
    2,
    "14",
    ["int n = c - '0';", "int n = (int)c;", "int n = c - 0;"],
    [
      "char, rakamın değerini değil karakter kodunu taşır.",
      "char yalnız harf tutabilir.",
      "Tek tırnak yerine çift tırnak gerekir.",
    ],
    "‘7’ karakterinin kodu 55’tir. Rakam kodları art arda geldiği için ‘0’ çıkarılınca sayı değeri kalır.",
  ),
  h(
    "tek-tirnak",
    "c06-string-temel",
    "Kolay",
    "derleme",
    "Adı ekrana yaz.",
    `
std::string ad = 'Ali';
std::cout << ad;`,
    1,
    "Ali",
    [`std::string ad = "Ali";`, "std::string ad = Ali;", `char ad = "Ali";`],
    [
      "Tek tırnak tek bir karakter içindir; metin çift tırnakla yazılır.",
      "ad sözcüğü C++’ta ayrılmıştır.",
      "std::string önce boş tanımlanmalıdır.",
    ],
    "‘A’ bir karakter, “Ali” bir metindir. Tırnaksız Ali ise bir değişken adı sanılır.",
  ),
  h(
    "kalan-satir",
    "c06-getline",
    "Zor",
    "mantik",
    "Sayıdan sonraki satırda yazan ad ve soyadı oku.",
    `
int no;
std::string ad;
std::cin >> no;
std::getline(std::cin, ad);
std::cout << ad;`,
    4,
    "Ada Kaya",
    [
      "std::getline(std::cin >> std::ws, ad);",
      "std::cin >> ad;",
      "std::getline(std::cin, ad, ' ');",
    ],
    [
      "cin >> no satır sonunu okumaz; getline o boş kalanı alır.",
      "getline yalnız tek sözcük okur.",
      "ad değişkeni önce temizlenmelidir.",
    ],
    "Sayıdan sonra girdide satır sonu kalır ve getline hemen boş bir satır okur. std::ws baştaki boşlukları ve satır sonlarını atlar.",
    { girdi: "5\nAda Kaya" },
  ),
  h(
    "kopya-parametre",
    "c07-parametre-donus",
    "Orta",
    "mantik",
    "a’yı fonksiyonla bir artır.",
    `
void artir(int x) { x++; }
int main() {
    int a = 5;
    artir(a);
    std::cout << a;
}`,
    1,
    "6",
    [
      "void artir(int& x) { x++; }",
      "int artir(int x) { return x + 1; }",
      "void artir(const int& x) { x++; }",
    ],
    [
      "Parametre a’nın kopyasıdır; artan kopyadır.",
      "void fonksiyon içinde artırma yapılamaz.",
      "a, main dışında tanımlanmalıydı.",
    ],
    "Referans (&) parametreyi asıl değişkene bağlar. Değer döndüren yazım da kullanılabilirdi, ama o zaman sonuç a’ya atanmalıydı.",
  ),
  h(
    "eksik-return",
    "c07-parametre-donus",
    "Kolay",
    "calisma",
    "4’ün karesini yaz.",
    `
int kare(int x) { x * x; }
int main() {
    std::cout << kare(4);
}`,
    1,
    "16",
    [
      "int kare(int x) { return x * x; }",
      "void kare(int x) { return x * x; }",
      "int kare(int x) { return x; }",
    ],
    [
      "Fonksiyon int döndüreceğini söyler ama return yok.",
      "Çarpma için cmath gerekir.",
      "kare, main’den sonra yazılmalıydı.",
    ],
    "Hesap yapılır ama sonuç geri verilmez. Değer beklenen yerde ne çıkacağı belirsizdir; derleyici çoğu zaman yalnız uyarır.",
  ),
  h(
    "duran-kosul",
    "c07-ozyineleme",
    "Orta",
    "calisma",
    "4 faktöriyeli yaz.",
    `
int f(int n) { return n * f(n - 1); }
int main() {
    std::cout << f(4);
}`,
    1,
    "24",
    [
      "int f(int n) { return n <= 1 ? 1 : n * f(n - 1); }",
      "int f(int n) { return n <= 1 ? 0 : n * f(n - 1); }",
      "int f(int n) { return n <= 1 ? 1 : n + f(n - 1); }",
    ],
    [
      "Kendini çağırmayı durduran koşul yok.",
      "Fonksiyon kendini çağıramaz.",
      "Çarpma yerine toplama gerekir.",
    ],
    "n sıfırı geçip eksiye iner ve çağrılar yığın dolana kadar sürer. Taban durum 0 döndürürse bütün çarpım 0 olur.",
  ),
  h(
    "kopya-dongu",
    "c09-referanslar",
    "Orta",
    "mantik",
    "Listedeki her sayıyı iki katına çıkar.",
    `
int v[]{1, 2, 3};
for (int x : v) x *= 2;
for (int x : v) std::cout << x;`,
    2,
    "246",
    [
      "for (int& x : v) x *= 2;",
      "for (const int& x : v) x *= 2;",
      "for (int x : v) x = x * 2;",
    ],
    [
      "x her elemanın kopyasıdır; dizi değişmez.",
      "*= yalnız ondalıklı sayılarda çalışır.",
      "Dizi döngü içinde okunamaz.",
    ],
    "Elemanın kendisini değiştirmek için referans gerekir. const referans okumaya izin verir ama değiştirmeye vermez.",
  ),
  h(
    "yildiz-artir",
    "c09-pointer-mantigi",
    "Orta",
    "mantik",
    "p’nin gösterdiği sayıyı bir artır.",
    `
int a = 5;
int* p = &a;
*p++;
std::cout << a;`,
    3,
    "6",
    ["(*p)++;", "p++;", "&p++;"],
    [
      "++ önce p’ye uygulanır; sayı değil adres ilerler.",
      "a const olduğu için değişmez.",
      "p önce nullptr yapılmalıydı.",
    ],
    "Sondaki ++, yıldızdan önce bağlanır. Parantez, artırılacak şeyin gösterilen değer olduğunu söyler.",
  ),
  h(
    "kopyalanamaz",
    "c19-tasima",
    "Zor",
    "derleme",
    "8 değerinin sahipliğini b’ye geçir ve yaz.",
    `
auto a = std::make_unique<int>(8);
auto b = a;
std::cout << *b;`,
    2,
    "8",
    ["auto b = std::move(a);", "auto b = &a;", "std::unique_ptr<int> b = a;"],
    [
      "unique_ptr kopyalanamaz; bir nesnenin tek sahibi olabilir.",
      "make_unique int ile kullanılamaz.",
      "b, a’dan önce tanımlanmalıydı.",
    ],
    "std::move sahipliği taşır. Sonrasında a boştur ve onun üzerinden değere erişilmemelidir.",
  ),
  h(
    "dizi-silme",
    "c10-dinamik-bellek",
    "Orta",
    "calisma",
    "Diziyi kullan ve belleği doğru geri ver.",
    `
int* d = new int[3]{1, 2, 3};
std::cout << d[2];
delete d;`,
    3,
    "3",
    ["delete[] d;", "delete d[];", "delete &d;"],
    [
      "new[] ile alınan bellek delete[] ile geri verilir.",
      "d önce nullptr yapılmalıydı.",
      "Dizi new ile oluşturulamaz.",
    ],
    "new ile delete, new[] ile delete[] eştir. Karıştırmak tanımsız davranıştır; program çalışıyor gibi görünebilir.",
  ),
  h(
    "struct-sonu",
    "c11-struct",
    "Kolay",
    "derleme",
    "Noktanın koordinatlarını topla.",
    `
struct Nokta { int x; int y; }
int main() {
    Nokta n{3, 4};
    std::cout << n.x + n.y;
}`,
    1,
    "7",
    [
      "struct Nokta { int x; int y; };",
      "struct Nokta { int x, int y; };",
      "Nokta struct { int x; int y; };",
    ],
    [
      "struct tanımının sonunda noktalı virgül yok.",
      "Üyeler virgülle ayrılmalıydı.",
      "struct, main içinde tanımlanmalıydı.",
    ],
    "Fonksiyondan farklı olarak struct ve class tanımı noktalı virgülle biter.",
  ),
  h(
    "gizli-uye",
    "c12-kapsulleme",
    "Orta",
    "derleme",
    "Kasadaki parayı dışarıdan oku.",
    `
class Kasa {
    int para = 50;
    int oku() const { return para; }
};
int main() {
    Kasa k;
    std::cout << k.oku();
}`,
    3,
    "50",
    [
      "public: int oku() const { return para; }",
      "private: int oku() const { return para; }",
      "public int oku() const { return para; }",
    ],
    [
      "class üyeleri başta gizlidir; oku dışarıdan çağrılamaz.",
      "para const olmalıydı.",
      "Kasa new ile oluşturulmalıydı.",
    ],
    "public: etiketinden sonraki üyeler dışarıya açıktır. para gizli kalır; dışarıdan yalnız oku ile görülür.",
  ),
  h(
    "golgeleme",
    "c12-constructor-destructor",
    "Zor",
    "mantik",
    "Kutunun eni 9 olsun.",
    `
struct Kutu {
    int en = 0;
    Kutu(int en) { en = en; }
};
int main() {
    Kutu k(9);
    std::cout << k.en;
}`,
    3,
    "9",
    [
      "Kutu(int en) { this->en = en; }",
      "Kutu(int en) { en == this->en; }",
      "void Kutu(int en) { this->en = en; }",
    ],
    [
      "Parametre, aynı adlı üyeyi gizler; kendine atanır.",
      "Constructor parametre alamaz.",
      "en üyesine başlangıç değeri verilemez.",
    ],
    "İçeride en denince parametre anlaşılır. this->en üyeyi gösterir. Kutu(int en) : en(en) {} yazımı da doğrudur.",
  ),
  h(
    "virtual-yok",
    "c13-cok-bicimlilik",
    "Zor",
    "mantik",
    "Hayvan referansıyla kedinin sesini yaz.",
    `
struct Hayvan {
    const char* ses() const { return "?"; }
};
struct Kedi : Hayvan {
    const char* ses() const { return "miyav"; }
};
int main() {
    Kedi k;
    Hayvan& h = k;
    std::cout << h.ses();
}`,
    2,
    "miyav",
    [
      `virtual const char* ses() const { return "?"; }`,
      `static const char* ses() { return "?"; }`,
      `const char* ses() { return "?"; }`,
    ],
    [
      "ses virtual değil; hangi sürümün çağrılacağı referansın türüne göre seçilir.",
      "Kedi, Hayvan’dan türetilemez.",
      "Referans yerine kopya gerekir.",
    ],
    "virtual, seçimi çalışma anındaki gerçek türe bırakır. Türetilmiş sınıfta override yazmak da yanlış imzayı derleyiciye buldurur.",
  ),
  h(
    "suslu-parantez",
    "c16-vector",
    "Orta",
    "mantik",
    "İçinde 5 ve 2 olan iki elemanlı liste kur.",
    `
std::vector<int> v(5, 2);
std::cout << v.size() << " " << v[0];`,
    1,
    "2 5",
    [
      "std::vector<int> v{5, 2};",
      "std::vector<int> v(2);",
      "std::vector<int> v = (5, 2);",
    ],
    [
      "Yuvarlak parantez “5 tane 2” anlamına gelir.",
      "vector’e başlangıç değeri verilemez.",
      "size() bir fazla sayar.",
    ],
    "v(5, 2) beş elemanlı bir liste kurar. Süslü parantez, yazılan değerleri eleman yapar.",
  ),
  h(
    "koseli-ekler",
    "c16-map",
    "Zor",
    "mantik",
    "armut yoksa söyle; stok listesini değiştirme.",
    `
std::map<std::string, int> stok{{"elma", 3}};
if (stok["armut"] == 0)
    std::cout << "yok ";
std::cout << stok.size();`,
    2,
    "yok 1",
    [
      `if (!stok.contains("armut"))`,
      "if (stok.size() == 0)",
      `if (stok["armut"] != 0)`,
    ],
    [
      "Köşeli parantez, olmayan anahtarı 0 değeriyle ekler.",
      "map metin anahtarla çalışmaz.",
      "size() yalnız sıfırdan büyük değerleri sayar.",
    ],
    "Yalnız sormak istiyorsan contains ya da find kullan. Köşeli parantez okurken bile listeyi büyütebilir.",
  ),
  h(
    "eksik-aralik",
    "c17-algoritmalar",
    "Orta",
    "mantik",
    "Bütün listeyi küçükten büyüğe sırala.",
    `
std::vector<int> v{3, 2, 1};
std::sort(v.begin(), v.end() - 1);
for (int x : v) std::cout << x;`,
    2,
    "123",
    [
      "std::sort(v.begin(), v.end());",
      "std::sort(v.begin() + 1, v.end());",
      "std::sort(v);",
    ],
    [
      "end() zaten son elemanın ötesidir; bir geri alınca son eleman dışarıda kalır.",
      "sort yalnız dizilerde çalışır.",
      "Sonuç başka bir vector’e yazılır.",
    ],
    "Aralık, başı içerir ve sonu içermez. end() - 1 yazmak son elemanı sıralamaya katmaz.",
  ),
  h(
    "islem-onceligi",
    "c03-oncelik",
    "Kolay",
    "mantik",
    "4 ve 6’nın ortalamasını yaz.",
    `
int a = 4, b = 6;
int ort = a + b / 2;
std::cout << ort;`,
    2,
    "5",
    [
      "int ort = (a + b) / 2;",
      "int ort = a + (b / 2);",
      "int ort = (a + b / 2);",
    ],
    [
      "Bölme toplamadan önce yapılır.",
      "int yerine char gerekir.",
      "Ortalama için cmath gerekir.",
    ],
    "a + b / 2, 4 + 3 = 7 verir. Parantez toplamayı öne alır.",
  ),
  h(
    "karisik-tur",
    "c18-fonksiyon-sablonu",
    "Orta",
    "derleme",
    "3 ile 4.5’in büyüğünü yaz.",
    `
template <typename T> T buyuk(T a, T b) { return a > b ? a : b; }
int main() {
    std::cout << buyuk(3, 4.5);
}`,
    3,
    "4.5",
    [
      "std::cout << buyuk<double>(3, 4.5);",
      "std::cout << buyuk<int>(3, 4.5);",
      `std::cout << buyuk("3", 4.5);`,
    ],
    [
      "Bir parametre int, diğeri double; derleyici tek bir T seçemez.",
      "Şablonlar ondalıklı sayı almaz.",
      "template satırı main’in içinde olmalıydı.",
    ],
    "Türü açıkça yazınca 3 de double olur. int seçilirse 4.5’in kesri kaybolur.",
  ),
  h(
    "ikili-arama",
    "c22-arama",
    "Zor",
    "mantik",
    "7’nin listedeki yerini ikili aramayla bul.",
    `
std::vector<int> d{1, 3, 5, 7};
int sol = 0, sag = 3, yer = -1;
while (sol < sag) {
    int o = (sol + sag) / 2;
    if (d[o] == 7) { yer = o; break; }
    if (d[o] < 7) sol = o + 1; else sag = o - 1;
}
std::cout << yer;`,
    3,
    "3",
    ["while (sol <= sag) {", "while (sol != sag) {", "while (sol > sag) {"],
    [
      "Tek eleman kaldığında döngü biter ve o eleman hiç denetlenmez.",
      "İkili arama için liste sırasız olmalıdır.",
      "yer 0’dan başlamalıydı.",
    ],
    "sol ile sag eşitken aralıkta hâlâ bir eleman vardır. Koşul eşitliği de içermelidir.",
  ),
  ...HATALAR_2,
  ...CPP_DERIN_HATA,
  ...CPP_DERS_HATA,
  ...CPP_TEKLI_HATA,
];

const t = tahminKur("cpp", "Ekrana ne yazılır?");
export const TAHMINLER: TahminSorusu[] = [
  t(
    "bolme-kalan",
    "c03-aritmetik",
    "Kolay",
    `std::cout << 17 / 5 << " " << 17 % 5;`,
    ["3 2", "3.4 2", "3 3", "2 3"],
    "Tam sayı bölmesi 3, kalan 17 − 15 = 2’dir.",
  ),
  t(
    "geri-sayim",
    "c05-for-dongusu",
    "Kolay",
    `
for (int i = 10; i > 0; i -= 3)
    std::cout << i << " ";`,
    ["10 7 4 1", "10 7 4", "9 6 3", "10 7 4 1 -2"],
    "1 sıfırdan büyük olduğu için yazılır. Sonra i = −2 olur ve döngü biter.",
  ),
  t(
    "ucun-kuvveti",
    "c05-while-dowhile",
    "Orta",
    `
int n = 1;
while (n < 50)
    n *= 3;
std::cout << n;`,
    ["81", "27", "50", "243"],
    "1, 3, 9, 27, 81. Koşul 27 için hâlâ doğrudur; 81’de döngü biter.",
  ),
  t(
    "iki-if",
    "c04-if-else",
    "Orta",
    `
int x = 15;
if (x > 10) std::cout << "A";
if (x > 5) std::cout << "B";
else std::cout << "C";`,
    ["AB", "A", "B", "AC"],
    "İki if birbirinden bağımsızdır. else yalnız ikinci if’e aittir.",
  ),
  t(
    "dusen-case",
    "c04-switch-case",
    "Orta",
    `
int k = 2;
switch (k) {
    case 1: std::cout << "1";
    case 2: std::cout << "2";
    case 3: std::cout << "3"; break;
    default: std::cout << "x";
}`,
    ["23", "2", "123", "23x"],
    "case 2’den başlanır; break olmadığı için case 3 de çalışır ve orada durulur.",
  ),
  t(
    "kosul-farki",
    "c04-kosul-ifadesi",
    "Kolay",
    `
int a = 4, b = 9;
std::cout << (a > b ? a : b) - a;`,
    ["5", "9", "0", "-5"],
    "Parantez büyük olan 9’u verir; 9 − 4 = 5.",
  ),
  t(
    "kisa-devre",
    "c04-karsilastirma-mantiksal",
    "Zor",
    `
int a = 0, b = 0;
if (a++ && b++) std::cout << "evet ";
std::cout << a << b;`,
    ["10", "11", "00", "evet 11"],
    "a++ önceki değeri, yani 0’ı verir. Sol taraf yanlış olunca && sağ tarafa hiç bakmaz; b artmaz.",
  ),
  t(
    "ic-ice-sayac",
    "c05-ic-ice-donguler",
    "Orta",
    `
int s = 0;
for (int i = 0; i < 3; i++)
    for (int j = i; j < 3; j++)
        s++;
std::cout << s;`,
    ["6", "9", "3", "8"],
    "İç döngü sırayla 3, 2 ve 1 kez döner.",
  ),
  t(
    "atla-dur",
    "c05-break-continue",
    "Orta",
    `
for (int i = 1; i < 9; i++) {
    if (i == 3) continue;
    if (i == 5) break;
    std::cout << i;
}`,
    ["124", "1245", "12", "124678"],
    "continue yalnız o turu bitirir: 3 yazılmaz ama döngü sürer. break döngüyü tümden bitirir: 5 ve sonrası yazılmaz.",
  ),
  t(
    "eksik-deger",
    "c06-diziler",
    "Orta",
    `
int d[5] = {1, 2};
std::cout << d[1] + d[4];`,
    ["2", "3", "1", "Belirsiz bir sayı"],
    "Listede yazılmayan elemanlar 0 olur. d[1] = 2, d[4] = 0.",
  ),
  t(
    "harf-ilerlet",
    "c06-karakterler",
    "Orta",
    `
char c = 'A';
c += 2;
std::cout << c;`,
    ["C", "67", "A2", "B"],
    "Karakter kodu iki artar. Değişken hâlâ char olduğu için sayı değil harf yazılır.",
  ),
  t(
    "uzunluk-harf",
    "c06-string-temel",
    "Kolay",
    `
std::string s = "kalem";
std::cout << s.size() << s[1];`,
    ["5a", "5k", "6a", "4a"],
    "Beş harf vardır; sayma 0’dan başladığı için s[1] ikinci harftir.",
  ),
  t(
    "parca-al",
    "c06-string-temel",
    "Orta",
    `
std::string s = "kalem";
std::cout << s.substr(1, 3);`,
    ["ale", "kal", "al", "alem"],
    "İlk sayı başlangıç indisi, ikincisi kaç karakter alınacağıdır; bitiş indisi değildir.",
  ),
  t(
    "matris",
    "c06-cok-boyutlu-diziler",
    "Orta",
    `
int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
std::cout << m[1][0] + m[0][2];`,
    ["7", "5", "6", "9"],
    "m[1][0] ikinci satırın ilk sayısı 4, m[0][2] ilk satırın son sayısı 3’tür.",
  ),
  t(
    "deger-referans",
    "c09-referanslar",
    "Orta",
    `
void f(int a, int& b) { a = 10; b = 20; }
int main() {
    int x = 1, y = 2;
    f(x, y);
    std::cout << x << " " << y;
}`,
    ["1 20", "10 20", "1 2", "10 2"],
    "a, x’in kopyasıdır; fonksiyondaki değişiklik x’e ulaşmaz. b ise y’nin başka bir adıdır; b’ye yazılan değer doğrudan y’ye yazılır.",
  ),
  t(
    "ic-blok",
    "c07-kapsam-yasam-suresi",
    "Orta",
    `
int x = 1;
{
    int x = 2;
    x++;
}
std::cout << x;`,
    ["1", "3", "2", "Derlenmez"],
    "Bloktaki x ayrı bir değişkendir ve blok bitince yok olur.",
  ),
  t(
    "fibonacci",
    "c07-ozyineleme",
    "Zor",
    `
int f(int n) { return n < 2 ? n : f(n - 1) + f(n - 2); }
int main() {
    std::cout << f(6);
}`,
    ["8", "5", "13", "6"],
    "0, 1, 1, 2, 3, 5, 8: her sayı önceki ikisinin toplamıdır ve f(6) = 8’dir.",
  ),
  t(
    "static-sayac",
    "c07-kapsam-yasam-suresi",
    "Zor",
    `
int say() { static int n = 0; return ++n; }
int main() {
    say();
    say();
    std::cout << say();
}`,
    ["3", "1", "2", "0"],
    "static değişken bir kez kurulur ve çağrılar arasında değerini korur.",
  ),
  t(
    "referans-atama",
    "c09-referanslar",
    "Orta",
    `
int a = 5, b = 9;
int& r = a;
r = b;
b = 1;
std::cout << a;`,
    ["9", "5", "1", "Derlenmez"],
    "r = b, r’yi b’ye bağlamaz; b’nin değerini a’ya yazar. Sonraki değişiklik a’yı etkilemez.",
  ),
  t(
    "pointer-ilerlet",
    "c09-pointer-dizi",
    "Orta",
    `
int d[] = {3, 6, 9};
int* p = d;
p++;
std::cout << *p + *(p + 1);`,
    ["15", "9", "12", "7"],
    "p++ pointer’ı bir bayt değil, bir int ilerletir. Artık 6’yı gösterir; p’den bir sonraki eleman 9’dur.",
  ),
  t(
    "enum-sayma",
    "c11-enum",
    "Kolay",
    `
enum Gun { PZT = 1, SAL, CAR = 7, PER };
std::cout << SAL + PER;`,
    ["10", "9", "3", "11"],
    "Değer yazılmayan üye bir öncekinin bir fazlasıdır: SAL = 2, PER = 8.",
  ),
  t(
    "ekle-cikar",
    "c16-vector",
    "Orta",
    `
std::vector<int> v{4, 5};
v.push_back(6);
v.pop_back();
v.push_back(7);
std::cout << v.size() << v.back();`,
    ["37", "47", "36", "27"],
    "6 eklenip çıkarılır, yerine 7 gelir: 4, 5, 7.",
  ),
  t(
    "map-sirasi",
    "c16-map",
    "Zor",
    `
std::map<std::string, int> m;
m["b"] = 1;
m["a"] = 2;
m["b"] = 3;
for (const auto& x : m) std::cout << x.first << x.second;`,
    ["a2b3", "b3a2", "b1a2b3", "a2b1"],
    "map anahtarlara göre sıralıdır ve her anahtar bir kez bulunur; ikinci atama değeri değiştirir.",
  ),
  t(
    "kume-tekrar",
    "c16-set",
    "Kolay",
    `
std::set<int> s{3, 1, 3, 2, 1};
for (int x : s) std::cout << x;`,
    ["123", "31321", "312", "321"],
    "set aynı değeri ikinci kez eklemez; ekleme sessizce yok sayılır. Elemanlar eklenme sırasıyla değil, küçükten büyüğe gezilir.",
  ),
  t(
    "yakalanan-deger",
    "c17-lambda",
    "Zor",
    `
int x = 1;
auto f = [x] { return x; };
x = 5;
std::cout << f() << x;`,
    ["15", "55", "11", "51"],
    "[x] o andaki değeri kopyalar. Sonraki değişiklik lambdaya yansımaz.",
  ),
  t(
    "oncelik",
    "c03-oncelik",
    "Kolay",
    `std::cout << 2 + 3 * 4 - 10 / 3;`,
    ["11", "10.67", "17", "10"],
    "Önce 3 × 4 = 12 ve 10 / 3 = 3; sonra 2 + 12 − 3.",
  ),
  t(
    "gec-donusum",
    "c03-tur-donusumleri",
    "Orta",
    `
double d = 7 / 2;
std::cout << d * 2;`,
    ["6", "7", "8", "6.5"],
    "7 / 2 tam sayı bölmesidir ve 3 verir; double’a sonra çevrilir.",
  ),
  t(
    "yasam-sirasi",
    "c12-constructor-destructor",
    "Zor",
    `
struct A {
    A() { std::cout << "k"; }
    ~A() { std::cout << "y"; }
};
int main() {
    A a;
    { A b; }
    std::cout << "-";
}`,
    ["kky-y", "kk-yy", "kyky-", "kky-"],
    "b kendi bloğunun sonunda, a ise main bitince yıkılır.",
  ),
  t(
    "yigin-tepesi",
    "c21-yigin-kuyruk",
    "Orta",
    `
std::stack<int> s;
s.push(1);
s.push(2);
s.push(3);
s.pop();
std::cout << s.top();`,
    ["2", "1", "3", "0"],
    "Yığında son giren ilk çıkar. pop() 3’ü atar, top() da onun altındaki 2’yi gösterir. pop() değer döndürmez.",
  ),
  t(
    "say-ve-buyuk",
    "c17-algoritmalar",
    "Orta",
    `
std::vector<int> v{5, 2, 8, 2};
std::cout << std::count(v.begin(), v.end(), 2)
          << *std::max_element(v.begin(), v.end());`,
    ["28", "18", "25", "48"],
    "2 iki kez geçer, en büyük değer 8’dir. max_element yer döndürür; yıldız değeri okur.",
  ),
  ...TAHMINLER_2,
  ...TAHMINLER_3,
  ...CPP_BASLANGIC,
  ...CPP_EK,
  ...CPP_DERIN,
  ...CPP_TEKLI,
  ...TAHMINLER_4,
];
