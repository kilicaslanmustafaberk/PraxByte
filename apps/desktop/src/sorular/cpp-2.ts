/** C++ soruları, ikinci grup (0.9.4): soru bankasında hiç sorusu olmayan dersler. */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const t = tahminKur("cpp", "Ekrana ne yazılır?");
export const TAHMINLER_2: TahminSorusu[] = [
  t(
    "tirnakta-islem",
    "c01-ilk-program",
    "Kolay",
    `
std::cout << "3 + 4";`,
    ["3 + 4", "7", "34", "3+4"],
    "Tırnak içindeki yazı metindir; derleyici onu hesaplamaz, boşluklarıyla olduğu gibi yazar. Sonucu görmek için işlem tırnaksız yazılır.",
  ),
  t(
    "yorum-satiri",
    "c01-calisma-sirasi",
    "Kolay",
    `
std::cout << "A";
// std::cout << "B";
std::cout << "C";`,
    ["AC", "ABC", "A", "CA"],
    "// ile başlayan satır yorumdur, çalışmaz. Kalan satırlar yukarıdan aşağıya yürür.",
  ),
  t(
    "kesir-atilir",
    "c02-veri-turleri",
    "Kolay",
    `
int x = 7.9;
std::cout << x;`,
    ["7", "8", "7.9", "0"],
    "double değer int’e çevrilirken kesir atılır, yuvarlama yapılmaz. Yuvarlamak istersen std::round kullanılır.",
  ),
  t(
    "cagri-sirasi",
    "c07-fonksiyon-temel",
    "Kolay",
    `
#include <iostream>
void b() { std::cout << "b"; }
void a() {
    std::cout << "a";
    b();
}
int main() {
    b();
    a();
}`,
    ["bab", "ba", "ab", "bba"],
    "Tanımların sırası değil çağrıların sırası önemlidir: önce b, sonra a ve onun içinden yine b.",
  ),
  t(
    "hangi-fonksiyon",
    "c07-asiri-yukleme",
    "Orta",
    `
#include <iostream>
void f(int) { std::cout << "i"; }
void f(double) { std::cout << "d"; }
int main() {
    f(3);
    f(3.0);
    f('a');
}`,
    ["idi", "idd", "iid", "ddi"],
    "char için ayrı sürüm yok. char’ın int’e yükseltilmesi double’a çevrilmesinden önce gelir.",
  ),
  t(
    "const-gosterilen",
    "c09-const-dogrulugu",
    "Orta",
    `
int a = 1;
int b = 2;
const int* p = &a;
p = &b;
b = 5;
std::cout << *p;`,
    ["5", "2", "1", "0"],
    "const, *p üzerinden yazmayı engeller. p başka yeri gösterebilir ve b kendi adıyla değişebilir.",
  ),
  t(
    "iki-omur",
    "c10-bellek-bolgeleri",
    "Orta",
    `
#include <iostream>
void say() {
    int yerel = 0;
    static int kalici = 0;
    yerel++;
    kalici++;
    std::cout << yerel << kalici << '/';
}
int main() {
    say();
    say();
}`,
    ["11/12/", "11/22/", "11/11/", "11/21/"],
    "yerel yığındadır ve her çağrıda 0’dan yeniden kurulur. kalici statik bölgededir; program boyunca yaşar ve 2 olur.",
  ),
  t(
    "variant-sirasi",
    "c11-union-variant",
    "Orta",
    `
std::variant<int, std::string> v = 5;
std::cout << v.index();
v = std::string("ab");
std::cout << v.index();`,
    ["01", "12", "00", "5ab"],
    "index(), o an hangi türün tutulduğunu 0’dan başlayarak söyler: int 0, string 1.",
  ),
  t(
    "nesne-kopyasi",
    "c12-sinif-nesne",
    "Kolay",
    `
#include <iostream>
class Kutu {
public:
    int adet = 1;
};
int main() {
    Kutu a;
    Kutu b = a;
    b.adet = 9;
    std::cout << a.adet << b.adet;
}`,
    ["19", "99", "11", "91"],
    "b, a’nın kopyasıdır. İki nesnenin verisi ayrı olduğu için a değişmez.",
  ),
  t(
    "ortak-sayac",
    "c12-statik-uyeler",
    "Orta",
    `
#include <iostream>
class Bilet {
public:
    static inline int toplam = 0;
    int no;
    Bilet() : no(++toplam) {}
};
int main() {
    Bilet a, b, c;
    std::cout << a.no << b.no << Bilet::toplam;
}`,
    ["123", "333", "111", "120"],
    "toplam bütün biletler için tektir; no her nesnede ayrı saklanır.",
  ),
  t(
    "kurulus-sirasi",
    "c13-kalitim",
    "Orta",
    `
#include <iostream>
class Temel {
public:
    Temel() { std::cout << "T"; }
    ~Temel() { std::cout << "t"; }
};
class Ozel : public Temel {
public:
    Ozel() { std::cout << "O"; }
    ~Ozel() { std::cout << "o"; }
};
int main() { Ozel x; }`,
    ["TOot", "OTto", "TOto", "Oo"],
    "Önce temel bölüm kurulur. Yıkım ters sıradadır: önce türemiş, sonra temel.",
  ),
  t(
    "sozlesme",
    "c13-soyut-sinif",
    "Orta",
    `
#include <iostream>
class Ses {
public:
    virtual ~Ses() = default;
    virtual int duzey() const = 0;
    int iki() const { return 2 * duzey(); }
};
class Zil : public Ses {
public:
    int duzey() const override { return 4; }
};
int main() {
    Zil z;
    const Ses& s = z;
    std::cout << s.iki();
}`,
    ["8", "0", "4", "2"],
    "iki() temel sınıfta yazılıdır, ama çağırdığı duzey() nesnenin gerçek türündeki sürümdür.",
  ),
  t(
    "arti-islecli",
    "c14-operator-asiri-yukleme",
    "Orta",
    `
#include <iostream>
struct Nokta {
    int x, y;
    Nokta operator+(const Nokta& d) const {
        return {x + d.x, y + d.y};
    }
};
int main() {
    Nokta a{1, 2}, b{3, 4};
    Nokta c = a + b;
    std::cout << c.x << c.y << a.x;
}`,
    ["461", "464", "371", "101"],
    "operator+ iki noktadan yeni bir Nokta üretip döndürür; a ve b olduğu gibi kalır. a’yı değiştiren işleç += olurdu.",
  ),
  t(
    "uye-uye-karsilastir",
    "c14-karsilastirma-uzay-gemisi",
    "Zor",
    `
#include <compare>
#include <iostream>
struct Surum {
    int ana, alt;
    auto operator<=>(const Surum&) const = default;
};
int main() {
    Surum a{1, 9}, b{2, 0};
    std::cout << (a < b) << (a == b) << (a >= b);
}`,
    ["100", "010", "001", "101"],
    "default sürüm üyeleri yazılış sırasıyla karşılaştırır. ana farklı olduğu için alt’a bakılmaz.",
  ),
  t(
    "atlanan-satir",
    "c15-istisnalar",
    "Orta",
    `
try {
    std::cout << "1";
    throw std::runtime_error("x");
    std::cout << "2";
} catch (const std::exception&) {
    std::cout << "3";
}
std::cout << "4";`,
    ["134", "1234", "13", "124"],
    "throw’dan sonraki satır atlanır, catch çalışır ve program catch’in altından devam eder.",
  ),
  t(
    "bos-optional",
    "c15-hata-stratejileri",
    "Orta",
    `
std::optional<int> a;
std::optional<int> b = 0;
std::cout << a.value_or(7) << b.value_or(7);`,
    ["70", "77", "00", "07"],
    "0 da bir değerdir. value_or yedeği yalnız optional boşsa verir.",
  ),
  t(
    "iki-uctan",
    "c16-array-deque-list",
    "Kolay",
    `
std::deque<int> d{2, 3};
d.push_front(1);
d.push_back(4);
d.pop_front();
std::cout << d.front() << d.back() << d.size();`,
    ["243", "144", "343", "142"],
    "Başa eklenen 1 yine baştan çıkarılır. Kalan 2, 3, 4’tür.",
  ),
  t(
    "yineleyici-ilerle",
    "c17-iterator",
    "Orta",
    `
std::vector<int> v{10, 20, 30, 40};
auto it = v.begin();
it += 2;
std::cout << *it << ' ' << v.end() - it;`,
    ["30 2", "20 2", "30 1", "20 3"],
    "Baştan iki ileri üçüncü elemandır. end() son elemanın bir sonrasını gösterdiği için kalan uzaklık 2’dir.",
  ),
  t(
    "gorunum-zinciri",
    "c17-ranges",
    "Zor",
    `
std::vector<int> v{1, 2, 3, 4};
auto tek = [](int x) { return x % 2 == 1; };
auto kare = [](int x) { return x * x; };
for (int x : v | std::views::filter(tek)
               | std::views::transform(kare))
    std::cout << x << ' ';`,
    ["1 9", "1 3", "4 16", "1 4 9 16"],
    "Önce tekler süzülür (1, 3), sonra her birinin karesi alınır. v değişmez.",
  ),
  t(
    "sablon-boyutu",
    "c18-sinif-sablonu",
    "Orta",
    `
#include <iostream>
template <typename T, int N>
class Raf {
public:
    T goz[N]{};
    int boy() const { return N; }
};
int main() {
    Raf<int, 3> a;
    Raf<char, 5> b;
    a.goz[0] = 7;
    std::cout << a.goz[0] << a.goz[1] << b.boy();
}`,
    ["705", "775", "703", "755"],
    "N türün parçasıdır; iki raf ayrı sınıflardır. {} kalan gözleri 0 yapar.",
  ),
  t(
    "kisitli-surum",
    "c18-concepts",
    "Zor",
    `
#include <concepts>
#include <iostream>
void yaz(auto) { std::cout << "G"; }
void yaz(std::integral auto) { std::cout << "T"; }
int main() {
    yaz(5);
    yaz(2.5);
    yaz('a');
}`,
    ["TGT", "TGG", "GGG", "TTT"],
    "Koşulu sağlayan sürümler arasında daha kısıtlı olan seçilir. char da bir tam sayı türüdür.",
  ),
  t(
    "kapanan-kaynak",
    "c19-raii",
    "Orta",
    `
#include <iostream>
struct Kilit {
    Kilit() { std::cout << "["; }
    ~Kilit() { std::cout << "]"; }
};
int isle(bool erken) {
    Kilit k;
    if (erken) return 1;
    std::cout << "is";
    return 2;
}
int main() {
    isle(true);
    isle(false);
}`,
    ["[][is]", "[[is]", "[is][is]", "[][is"],
    "Erken return da nesneyi yıkar; kilit iki yolda da açılır.",
  ),
  t(
    "ortak-sahiplik",
    "c19-akilli-pointerlar",
    "Orta",
    `
auto a = std::make_shared<int>(5);
std::cout << a.use_count();
{
    auto b = a;
    std::cout << a.use_count();
}
std::cout << a.use_count();`,
    ["121", "123", "122", "111"],
    "Her kopya sahip sayısını bir artırır; b bloğun sonunda yıkılınca sayı yine 1 olur.",
  ),
  t(
    "tasinan-metin",
    "c19-sifir-uc-bes",
    "Zor",
    `
#include <iostream>
#include <string>
#include <utility>
#include <vector>
struct Not {
    std::string ad;
    std::vector<int> puan;
};
int main() {
    Not a{"Ece", {70, 80}};
    Not b = a;
    Not c = std::move(a);
    std::cout << b.puan.size() << c.puan.size() << a.puan.size();
}`,
    ["220", "222", "020", "200"],
    "Hiç özel fonksiyon yazılmadı; kopya ve taşıma üyelerden gelir. Taşınan vector’ün elemanları c’ye geçer.",
  ),
  t(
    "auto-kopya",
    "c20-auto",
    "Orta",
    `
int x = 1;
int& r = x;
auto k = r;
auto& s = r;
k = 5;
s = 8;
std::cout << x << k;`,
    ["85", "55", "15", "88"],
    "auto referansı atar ve kopya üretir; auto& ise x’in kendisine bağlanır.",
  ),
  t(
    "bagli-adlar",
    "c20-structured-binding",
    "Orta",
    `
std::pair<int, int> p{1, 2};
auto [a, b] = p;
a = 9;
auto& [c, d] = p;
d = 7;
std::cout << p.first << p.second;`,
    ["17", "97", "12", "92"],
    "auto ile açılan adlar kopyaya, auto& ile açılanlar p’nin kendisine bağlıdır.",
  ),
  t(
    "derlemede-hesap",
    "c20-constexpr-consteval",
    "Orta",
    `
#include <iostream>
constexpr int kare(int n) { return n * n; }
int main() {
    int dizi[kare(3)]{};
    int k = 2;
    std::cout << sizeof(dizi) / sizeof(dizi[0]) << kare(k);
}`,
    ["94", "34", "92", "99"],
    "Dizi boyu derlenirken hesaplanır. Aynı fonksiyon sıradan bir değişkenle çalışma anında da kullanılabilir.",
  ),
  t(
    "metin-penceresi",
    "c20-span-string-view",
    "Orta",
    `
std::string ad = "laboratuvar";
std::string_view g = ad;
g.remove_prefix(5);
std::cout << g.substr(0, 3) << ad.size();`,
    ["atu11", "lab11", "atu6", "rat11"],
    "string_view metnin kopyasını tutmaz, yalnız nereye baktığını bilir. remove_prefix görünümün başını ileri alır; asıl metin kısalmaz.",
  ),
  t(
    "liste-basi",
    "c21-bagli-liste",
    "Orta",
    `
#include <iostream>
struct Dugum {
    int deger;
    Dugum* sonraki;
};
int main() {
    Dugum* bas = nullptr;
    Dugum a{5, bas};
    bas = &a;
    Dugum b{7, bas};
    bas = &b;
    Dugum c{9, bas};
    bas = &c;
    for (Dugum* p = bas; p; p = p->sonraki)
        std::cout << p->deger;
}`,
    ["975", "579", "9", "957"],
    "Her yeni düğüm eski başı gösterir ve başın yerini alır. Bu yüzden en son eklenen en önde durur. Sırayı korumak istersen yeni düğümü sona bağlaman gerekir.",
  ),
  t(
    "agac-gezinme",
    "c21-agac-temelleri",
    "Zor",
    `
#include <iostream>
struct Dugum {
    int d;
    Dugum* sol = nullptr;
    Dugum* sag = nullptr;
};
void gez(const Dugum* p) {
    if (!p) return;
    gez(p->sol);
    std::cout << p->d;
    gez(p->sag);
}
int main() {
    Dugum uc{3}, bir{1}, bes{5};
    uc.sol = &bir;
    uc.sag = &bes;
    gez(&uc);
}`,
    ["135", "315", "351", "153"],
    "Sol, kendisi, sağ sırası arama ağacını küçükten büyüğe gezer.",
  ),
  t(
    "okurken-ekleyen",
    "c21-karma-tablo",
    "Orta",
    `
std::unordered_map<std::string, int> m;
m["elma"] = 3;
if (m["armut"] == 0)
    std::cout << "yok ";
std::cout << m.size();`,
    ["yok 2", "yok 1", "2", "1"],
    "[] ile okumak, anahtar yoksa onu 0 değeriyle ekler. Yalnız bakmak için contains ya da find kullan.",
  ),
  t(
    "tek-gecis",
    "c22-siralama",
    "Orta",
    `
int a[] = {4, 1, 3, 2};
for (int i = 0; i + 1 < 4; i++)
    if (a[i] > a[i + 1])
        std::swap(a[i], a[i + 1]);
for (int x : a)
    std::cout << x;`,
    ["1324", "1234", "1432", "4132"],
    "Tek geçiş yalnız en büyük değeri sona taşır. Tam sıralama için geçiş yinelenmelidir.",
  ),
  t(
    "ucgen-dongu",
    "c22-karmasiklik",
    "Orta",
    `
int adim = 0;
for (int i = 0; i < 5; i++)
    for (int j = 0; j < i; j++)
        adim++;
std::cout << adim;`,
    ["10", "25", "15", "20"],
    "İç döngü 0, 1, 2, 3, 4 kez döner: n(n−1)/2. Yine de büyüme n² ile orantılıdır.",
  ),
];

const h = hataKur("cpp");
export const HATALAR_2: HataSorusu[] = [
  h(
    "okuma-yonu",
    "c02-cin",
    "Kolay",
    "derleme",
    "Girilen sayının iki katını yaz.",
    `
int x = 0;
std::cin << x;
std::cout << x * 2;`,
    2,
    "14",
    ["std::cin >> x;", "std::cin > x;", "std::cin = x;"],
    [
      "Okuma işleci >> olmalıdır.",
      "x’e önceden değer verilmiştir.",
      "cin yalnız metin okur.",
    ],
    "Oklar verinin gittiği yönü gösterir: std::cin >> x, girişten x’e.",
    { girdi: "7" },
  ),
  h(
    "eksik-donus-turu",
    "c08-derleyici-iletileri",
    "Kolay",
    "derleme",
    "Toplamı yaz.",
    `
int a = 4;
int b = 5;
std::cout << topla;`,
    3,
    "9",
    ["std::cout << a + b;", 'std::cout << "a + b";', "std::cout << a, b;"],
    [
      "topla adında bir şey tanımlanmamış.",
      "std::cout sayı yazamaz.",
      "a ile b aynı satırda olmalı.",
    ],
    "“use of undeclared identifier” iletisi, adı derleyicinin tanımadığını söyler. İletideki satır ve ad doğrudan hatayı gösterir.",
  ),
  h(
    "gecici-deger",
    "c09-const-dogrulugu",
    "Orta",
    "derleme",
    "Çağrıyı değiştirmeden 4 ile 5’in toplamını yaz.",
    `
#include <iostream>
int topla(int& a, int& b) { return a + b; }
int main() {
    std::cout << topla(4, 5);
}`,
    2,
    "9",
    [
      "int topla(const int& a, const int& b) { return a + b; }",
      "int topla(int& a, const int& b) { return a + b; }",
      "int topla(int* a, int* b) { return *a + *b; }",
    ],
    [
      "Sıradan referans 4 gibi geçici bir değere bağlanamaz.",
      "Referanslarla toplama yapılamaz.",
      "Fonksiyon main’den sonra yazılmalıdır.",
    ],
    "const referans yalnız okuyacağını söyler; bu yüzden geçici değerlere de bağlanır.",
  ),
  h(
    "yok-olan-yerel",
    "c10-bellek-hatalari",
    "Zor",
    "calisma",
    "Fonksiyonda hesaplanan 42’yi yaz.",
    `
#include <iostream>
int* hesapla() {
    int sonuc = 42;
    return &sonuc;
}
int main() {
    std::cout << *hesapla();
}`,
    4,
    "42",
    [
      "    static int kalici = sonuc; return &kalici;",
      "    return sonuc;",
      "    delete &sonuc; return &sonuc;",
    ],
    [
      "sonuc fonksiyon bitince yok olur; adresi geçersiz kalır.",
      "42 bir int’e sığmaz.",
      "Pointer * ile okunamaz.",
    ],
    "Yerel değişkenin adresini döndürme. En temiz çözüm fonksiyonun int döndürmesidir; burada tek satırlık düzeltme olarak kalıcı bir değişken kullanıldı.",
  ),
  h(
    "statik-tanim",
    "c12-statik-uyeler",
    "Orta",
    "derleme",
    "Kaç nesne kurulduğunu yaz.",
    `
#include <iostream>
class Oda {
public:
    static int adet = 0;
    Oda() { adet++; }
};
int main() {
    Oda a, b;
    std::cout << Oda::adet;
}`,
    4,
    "2",
    [
      "    static inline int adet = 0;",
      "    static int adet;",
      "    int adet = 0;",
    ],
    [
      "Değeri değişen static üye sınıf içinde ancak inline ile başlatılır.",
      "static üyeler 0 olamaz.",
      "adet public olmamalıdır.",
    ],
    "static inline (C++17) ortak üyeyi sınıfın içinde tanımlar. Yalnız bildirirsen sınıf dışında ayrıca tanımlaman gerekir.",
  ),
  h(
    "gizli-taban",
    "c13-kalitim",
    "Orta",
    "derleme",
    "Araç adını yaz.",
    `
#include <iostream>
#include <string>
class Arac {
public:
    std::string ad = "tren";
};
class Tren : Arac {};
int main() {
    Tren t;
    std::cout << t.ad;
}`,
    7,
    "tren",
    [
      "class Tren : public Arac {};",
      "class Tren : protected Arac {};",
      "class Tren {};",
    ],
    [
      "class ile yazılan kalıtım varsayılan olarak private’tır.",
      "Türemiş sınıf boş olamaz.",
      "string kalıtımla geçmez.",
    ],
    "class ile yazılan türetmede varsayılan private’tır. public yazılmayınca tabanın açık üyeleri türeyen sınıfta gizli kalır ve dışarıdan çağrılamaz.",
  ),
  h(
    "eksik-override",
    "c13-soyut-sinif",
    "Orta",
    "derleme",
    "Karenin alanını yaz.",
    `
#include <iostream>
class Sekil {
public:
    virtual ~Sekil() = default;
    virtual int alan() const = 0;
};
class Kare : public Sekil {
public:
    int alan() override { return 9; }
};
int main() {
    Kare k;
    std::cout << k.alan();
}`,
    9,
    "9",
    [
      "    int alan() const override { return 9; }",
      "    int alan() { return 9; }",
      "    virtual int alan() override { return 9; }",
    ],
    [
      "Temel sınıftaki fonksiyon const; imza tutmuyor.",
      "Saf sanal fonksiyon ezilemez.",
      "override yalnız temel sınıfta yazılır.",
    ],
    "const imzanın parçasıdır. override yazdığın için derleyici uyumsuzluğu hemen bildirir.",
  ),
  h(
    "yakalama-sirasi",
    "c15-istisnalar",
    "Zor",
    "mantik",
    "Aralık hatasında “aralık” yaz.",
    `
try {
    throw std::out_of_range("x");
} catch (const std::exception&) {
    std::cout << "genel";
}`,
    3,
    "aralık",
    [
      '} catch (const std::out_of_range&) { std::cout << "aralık"; } catch (...) {',
      "} catch (const std::invalid_argument&) {",
      "} catch (int) {",
    ],
    [
      "Daha özel hata türü önce yakalanmalıdır.",
      "out_of_range yakalanamaz.",
      "throw try dışında olmalıdır.",
    ],
    "catch blokları sırayla denenir. Genel tür özel türü de yakaladığı için özel olan önce yazılır.",
  ),
  h(
    "odunc-ver",
    "c19-akilli-pointerlar",
    "Zor",
    "derleme",
    "Değeri fonksiyonda yaz, sonra a üzerinden bir daha yaz.",
    `
#include <iostream>
#include <memory>
void yaz(std::unique_ptr<int> p) { std::cout << *p; }
int main() {
    auto a = std::make_unique<int>(6);
    yaz(a);
    std::cout << *a;
}`,
    3,
    "66",
    [
      "void yaz(const std::unique_ptr<int>& p) { std::cout << *p; }",
      "void yaz(std::unique_ptr<int>&& p) { std::cout << *p; }",
      "void yaz(std::unique_ptr<int>* p) { std::cout << *p; }",
    ],
    [
      "Değerle alınan parametre kopya ister; unique_ptr kopyalanamaz.",
      "unique_ptr fonksiyona hiç verilemez.",
      "make_unique main içinde kullanılamaz.",
    ],
    "Fonksiyon nesneye sahip olmayacaksa onu referansla alır. yaz(std::move(a)) da derlenirdi, ama o zaman a boşalır ve son satır geçersiz olurdu.",
  ),
  h(
    "kopyayi-degistir",
    "c20-auto",
    "Orta",
    "mantik",
    "Bütün notları 5 artır.",
    `
std::vector<int> v{60, 70};
for (auto x : v)
    x += 5;
std::cout << v[0] << ' ' << v[1];`,
    2,
    "65 75",
    ["for (auto& x : v)", "for (const auto x : v)", "for (int x : v)"],
    [
      "auto kopya üretir; elemanın kendisine auto& ile bağlanılır.",
      "x += 5 yazımı geçersizdir.",
      "v’nin türü auto olmalıdır.",
    ],
    "auto x her turda elemanın kopyasını alır. Artış kopyada kalır, vector değişmez. auto& x yazınca x, elemanın kendisi olur.",
  ),
  h(
    "ters-siralama",
    "c22-siralama",
    "Orta",
    "mantik",
    "Sayıları büyükten küçüğe sırala.",
    `
std::vector<int> v{2, 9, 4};
std::sort(v.begin(), v.end());
for (int x : v)
    std::cout << x;`,
    2,
    "942",
    [
      "std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });",
      "std::sort(v.begin(), v.end(), [](int a, int b) { return a < b; });",
      "std::sort(v.begin(), v.begin() + 2);",
    ],
    [
      "Kural verilmezse sort küçükten büyüğe sıralar.",
      "sort yalnız çift sayıda elemanla çalışır.",
      "Sonuç yeni bir vector’e yazılmalıydı.",
    ],
    "Karşılaştırma, a’nın b’den önce gelmesi gerekiyorsa true döndürür. Büyük olan önce geleceği için a > b yazılır.",
  ),
  h(
    "baslangicsiz-toplam",
    "c23-tanimsiz-davranis",
    "Orta",
    "calisma",
    "Üç elemanın toplamını yaz.",
    `
int a[3] = {1, 2, 3};
int t;
for (int i = 0; i < 3; i++)
    t += a[i];
std::cout << t;`,
    2,
    "6",
    ["int t = 0;", "int t = 1;", "int t = a[0];"],
    [
      "t’ye değer verilmeden okunuyor; içinde ne olduğu belirsizdir.",
      "t, döngünün içinde tanımlanmalıydı.",
      "int üç sayının toplamını tutamaz.",
    ],
    "Yerel değişken kendiliğinden 0 olmaz. t += a[i] önce t’nin eski değerini okur; bu tanımsız davranıştır. a[0] ile başlatılırsa ilk eleman iki kez toplanır.",
  ),
];
