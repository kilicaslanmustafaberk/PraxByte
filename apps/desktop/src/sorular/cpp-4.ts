/** C++ soru bankası, dördüncü bölüm (0.9.6): az sorusu olan dersler. Yanıtlar gerçek derleyicide denetlenir. */
import { type TahminSorusu, tahminKur } from "./tip.ts";

const t = tahminKur("cpp", "Ekrana ne yazılır?");
export const TAHMINLER_4: TahminSorusu[] = [
  t(
    "sabit-hesap",
    "c02-sabitler",
    "Kolay",
    `
const int kutu = 6;
const int toplam = kutu * 4;
std::cout << toplam / kutu;`,
    ["4", "6", "24", "0"],
    "Sabitler okunabilir ve hesapta kullanılabilir; yalnız değerleri sonradan değiştirilemez. 24 bölü 6, 4 eder.",
  ),
  t(
    "bol-satir",
    "c06-getline",
    "Orta",
    `
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::istringstream s("3\\nElma");
    int n;
    std::string ad;
    s >> n;
    std::getline(s, ad);
    std::cout << n << '[' << ad << ']';
}`,
    ["3[]", "3[Elma]", "[Elma]", "3[3]"],
    ">> sayıyı okur ama satır sonunu akışta bırakır. getline o satır sonuna kadar okur ve boş metin alır.",
  ),
  t(
    "tasima-kopya-boyu",
    "c19-tasima",
    "Orta",
    `
std::vector<int> a{1, 2, 3};
std::vector<int> b = std::move(a);
a = {9};
std::cout << b.size() << a.size();`,
    ["31", "33", "01", "30"],
    "Taşınan vector'ün içeriği b'ye geçer. a hâlâ geçerli bir nesnedir; yeni değer verilince yeniden kullanılabilir.",
  ),
  t(
    "gosterilen-dizi",
    "c10-dinamik-bellek",
    "Orta",
    `
int* p = new int[3]{4, 5, 6};
std::cout << p[1] << *(p + 2);
delete[] p;`,
    ["56", "45", "66", "46"],
    "p[1] ikinci elemandır. p + 2 iki eleman ileriyi gösterir, * oradaki 6 değerini okur.",
  ),
  t(
    "sinirli-atama",
    "c12-kapsulleme",
    "Orta",
    `
class Ses {
  int duzey = 5;
public:
  void ayarla(int d) { if (d >= 0 && d <= 10) duzey = d; }
  int oku() const { return duzey; }
};
int main() {
  Ses s;
  s.ayarla(7);
  s.ayarla(40);
  std::cout << s.oku();
}`,
    ["7", "40", "5", "10"],
    "Kural sınıfın içindedir: 40 sınırın dışında olduğu için atama yapılmaz ve son geçerli değer kalır.",
  ),
  t(
    "sablon-metin",
    "c18-fonksiyon-sablonu",
    "Orta",
    `
template <typename T>
T iki(T x) { return x + x; }
int main() {
  std::cout << iki(3) << iki(std::string("ab"));
}`,
    ["6abab", "33abab", "6ab", "66"],
    "Derleyici her tür için ayrı fonksiyon üretir. int için toplama, std::string için birleştirme yapılır.",
  ),
  t(
    "tam-bolme-iletisi",
    "c08-derleyici-iletileri",
    "Kolay",
    `
int a = 7;
int b = 2;
double c = a / b;
std::cout << c;`,
    ["3", "3.5", "4", "3.0"],
    "Kod uyarısız derlenebilir ama bölme iki int arasında yapılır. Kesir, double'a çevrilmeden önce atılmıştır.",
  ),
  t(
    "sabit-gosterge",
    "c09-const-dogrulugu",
    "Orta",
    `
int x = 1;
int y = 2;
int* const p = &x;
*p = 5;
std::cout << x << y << *p;`,
    ["525", "125", "122", "555"],
    "int* const içindeki const göstergeyi sabitler: p hep x'i gösterir. Gösterdiği değer ise değiştirilebilir.",
  ),
  t(
    "sanal-cagri",
    "c13-kalitim",
    "Orta",
    `
struct Hayvan {
  virtual std::string ses() const { return "?"; }
  virtual ~Hayvan() = default;
};
struct Kedi : Hayvan {
  std::string ses() const override { return "miyav"; }
};
void duy(const Hayvan& h) { std::cout << h.ses(); }
int main() { duy(Kedi{}); }`,
    ["miyav", "?", "miyav?", "?miyav"],
    "ses sanal olduğu için çağrı, başvurunun türüne değil nesnenin gerçek türüne göre seçilir.",
  ),
  t(
    "degerle-dilimleme",
    "c13-soyut-sinif",
    "Zor",
    `
struct Sekil {
  virtual int alan() const { return 0; }
  virtual ~Sekil() = default;
};
struct Kare : Sekil {
  int alan() const override { return 9; }
};
int main() {
  Kare k;
  Sekil s = k;
  const Sekil& r = k;
  std::cout << s.alan() << r.alan();
}`,
    ["09", "99", "00", "90"],
    "Değerle kopyada yalnız Sekil bölümü alınır; buna dilimleme denir. Başvuru ise Kare nesnesinin kendisini gösterir.",
  ),
  t(
    "istisna-yikim",
    "c15-istisnalar",
    "Zor",
    `
struct Iz { ~Iz() { std::cout << "y"; } };
int main() {
  try {
    Iz i;
    throw 1;
  } catch (int) {
    std::cout << "c";
  }
}`,
    ["yc", "cy", "c", "y"],
    "Hata fırlatılınca kapsamdaki yerel nesneler yıkılır, sonra catch bloğu çalışır. Buna yığın çözülmesi denir.",
  ),
  t(
    "ozel-sahip",
    "c19-akilli-pointerlar",
    "Orta",
    `
auto a = std::make_unique<int>(8);
auto b = std::move(a);
std::cout << (a == nullptr) << *b;`,
    ["18", "08", "88", "10"],
    "unique_ptr kopyalanmaz, taşınır. Sahiplik b'ye geçer; a boş kalır ve nullptr ile karşılaştırma doğru olur.",
  ),
  t(
    "ikinci-olcut",
    "c22-siralama",
    "Orta",
    `
std::vector<std::pair<int, char>> v{{2, 'b'}, {1, 'c'}, {2, 'a'}};
std::ranges::sort(v);
for (auto& [n, h] : v) std::cout << h;`,
    ["cab", "abc", "cba", "bca"],
    "pair önce ilk değere göre karşılaştırılır. 1 olan c başa gelir; 2'ler arasında ikinci değer karar verir.",
  ),
  t(
    "en-az-bir-kez",
    "c05-while-dowhile",
    "Kolay",
    `
int n = 10;
do {
  std::cout << n;
  n++;
} while (n < 5);`,
    ["10", "", "1011", "5"],
    "do-while koşula ilk turdan sonra bakar. Koşul baştan yanlış olsa da gövde bir kez çalışır.",
  ),
  t(
    "ic-ice-kosul-ifadesi",
    "c04-kosul-ifadesi",
    "Orta",
    `
int n = 0;
std::cout << (n > 0 ? "artı" : n < 0 ? "eksi" : "sıfır");`,
    ["sıfır", "eksi", "artı", "0"],
    "İlk koşul yanlış, ikinci koşul da yanlıştır. Zincirde geriye kalan son değer seçilir.",
  ),
  t(
    "kosegen-toplam",
    "c06-cok-boyutlu-diziler",
    "Orta",
    `
int m[3][3]{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int t = 0;
for (int i = 0; i < 3; i++) t += m[i][2 - i];
std::cout << t;`,
    ["15", "12", "18", "45"],
    "Sütun, satır arttıkça azalır: 3, 5 ve 7 toplanır. Bu, sağ üstten sol alta inen köşegendir.",
  ),
  t(
    "enum-atlayan",
    "c11-enum",
    "Orta",
    `
enum class Oncelik { dusuk = 1, orta, yuksek = 10, acil };
std::cout << static_cast<int>(Oncelik::orta)
          << static_cast<int>(Oncelik::acil);`,
    ["211", "23", "1011", "24"],
    "Değer yazılmayan ad, öncekinin bir fazlasını alır: orta 2, acil 11 olur.",
  ),
  t(
    "statik-sayac",
    "c10-bellek-bolgeleri",
    "Orta",
    `
int sayac() {
  static int n = 0;
  int yerel = 0;
  n++;
  yerel++;
  return n * 10 + yerel;
}
int main() {
  sayac();
  std::cout << sayac();
}`,
    ["21", "22", "11", "12"],
    "static değişken çağrılar arasında yaşar ve 2 olur. yerel her çağrıda yeniden 0'dan başlar.",
  ),
  t(
    "yok-ise-yedek",
    "c15-hata-stratejileri",
    "Orta",
    `
std::optional<int> bul(int n) {
  if (n > 0) return n * 2;
  return std::nullopt;
}
int main() {
  std::cout << bul(3).value_or(-1) << bul(0).value_or(-1);
}`,
    ["6-1", "60", "-1-1", "6"],
    "optional doluysa içindeki değer, boşsa value_or'a verilen yedek değer kullanılır.",
  ),
  t(
    "yikim-tersi",
    "c19-raii",
    "Orta",
    `
struct Kapi {
  char ad;
  ~Kapi() { std::cout << ad; }
};
int main() {
  Kapi a{'a'};
  { Kapi b{'b'}; }
  Kapi c{'c'};
}`,
    ["bca", "abc", "cba", "bac"],
    "b iç kapsam bitince hemen yıkılır. main bitince kalanlar kuruluşun tersi sırada yıkılır: önce c, sonra a.",
  ),
  t(
    "karesel-sayac",
    "c22-karmasiklik",
    "Orta",
    `
int is = 0;
for (int i = 1; i <= 64; i *= 2) is++;
std::cout << is;`,
    ["7", "64", "6", "32"],
    "i her turda ikiye katlanır: 1, 2, 4, 8, 16, 32, 64. Adım sayısı 64 ile değil onun logaritmasıyla büyür.",
  ),
  t(
    "eslesen-varsayilan",
    "c20-constexpr-consteval",
    "Orta",
    `
constexpr int kare(int n) { return n * n; }
int main() {
  static_assert(kare(4) == 16);
  int x = 5;
  std::cout << kare(x);
}`,
    ["25", "16", "5", "Derlenmez"],
    "constexpr fonksiyon derlemede de çalışırken de kullanılabilir. x sabit olmadığı için hesap çalışma sırasında yapılır.",
  ),
];
