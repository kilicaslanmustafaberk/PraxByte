/**
 * C++ hata rehberinin 0.9.4 ekleri. Kurallar `hataRehberi.ts` ile aynıdır. Bu maddeler genel
 * maddelerden önce denenir; örnekleri `tools/egitim/hata-dogrula.mjs` gerçek derleyiciyle sınar.
 */
import { cev } from "../dil/index.ts";
import type { HataMaddesi } from "./hataRehberi.ts";

export const EK_HATALAR: readonly HataMaddesi[] = [
  {
    id: "case-sabit-degil",
    kalip: /^case value is not a constant expression/,
    ad: cev("case değeri sabit değil"),
    anlam: cev("case yanındaki değer derleme sırasında bilinmelidir."),
    neden: cev(
      "case yanına değişken yazılmış. Değer hiç değişmeyecekse const ile tanımla; değişkenle ya da aralıkla karşılaştıracaksan if kullan.",
    ),
    yanlis:
      'int sinir = 5;\nint n = 5;\nswitch (n) {\n    case sinir: std::cout << "eşit"; break;\n}',
    dogru:
      'const int sinir = 5;\nint n = 5;\nswitch (n) {\n    case sinir: std::cout << "eşit"; break;\n}',
    ders: "cpp.c04-switch-case",
  },
  {
    id: "belirsiz-ad",
    kalip: /^reference to '.+' is ambiguous/,
    ad: cev("Ad iki yerde birden var"),
    anlam: cev(
      "Aynı ad birden çok yerde tanımlı; hangisinin istendiği anlaşılmıyor.",
    ),
    neden: cev(
      "Çoğunlukla “using namespace std;” yazılıp count, max ya da data gibi standart kütüphanede de bulunan bir ad seçilmiştir. Adı değiştir ya da using satırını kaldırıp std:: yaz.",
    ),
    yanlis:
      "#include <algorithm>\n#include <iostream>\nusing namespace std;\nint count = 0;\n\nint main() {\n    count = count + 1;\n    cout << count;\n}",
    dogru:
      "#include <iostream>\nint sayac = 0;\n\nint main() {\n    sayac = sayac + 1;\n    std::cout << sayac;\n}",
    tam: true,
    ders: "cpp.c07-kapsam-yasam-suresi",
  },
  {
    id: "fonksiyon-govdesi",
    kalip: /^expected function body after function declarator/,
    ad: cev("Fonksiyonun gövdesi bulunamadı"),
    anlam: cev("Fonksiyon başlığından sonra “{” ya da “;” bekleniyordu."),
    neden: cev("Başlık satırından sonra “{” unutulmuş olabilir."),
    yanlis:
      "int topla(int a, int b)\n    return a + b;\n\nint main() {\n    return topla(0, 0);\n}",
    dogru:
      "int topla(int a, int b) {\n    return a + b;\n}\n\nint main() {\n    return topla(0, 0);\n}",
    tam: true,
    ders: "cpp.c07-fonksiyon-temel",
  },
  {
    id: "void-deger",
    kalip: /value of type 'void'/,
    ad: cev("void fonksiyondan değer beklendi"),
    anlam: cev(
      "void fonksiyon geriye değer vermez; sonucu bir değişkene konamaz.",
    ),
    neden: cev(
      "Fonksiyon sonucu yalnız ekrana yazıyor olabilir. Değer gerekiyorsa dönüş türünü değiştirip return ekle.",
    ),
    yanlis:
      "#include <iostream>\nvoid topla(int a, int b) { std::cout << a + b; }\n\nint main() {\n    int t = topla(2, 3);\n    std::cout << t;\n}",
    dogru:
      "#include <iostream>\nint topla(int a, int b) { return a + b; }\n\nint main() {\n    int t = topla(2, 3);\n    std::cout << t;\n}",
    tam: true,
    ders: "cpp.c07-parametre-donus",
  },
  {
    id: "metot-parantezi",
    kalip: /^reference to non-static member function must be called/,
    ad: cev("Metodun parantezi eksik"),
    anlam: cev("Metot çağrılmadan adı değer gibi kullanıldı."),
    neden: cev("size, length ve empty gibi metotların sonuna “()” yazılır."),
    yanlis: 'std::string s = "ab";\nif (s.size > 1) std::cout << s;',
    dogru: 'std::string s = "ab";\nif (s.size() > 1) std::cout << s;',
    ders: "cpp.c06-string-temel",
  },
  {
    id: "temel-turde-uye",
    kalip: /^member reference base type '.+' is not a structure or union/,
    ad: cev("Bu türün üyesi yok"),
    anlam: cev(
      "Noktanın solundaki değer bir sınıf ya da struct değil; int gibi temel türlerin metodu olmaz.",
    ),
    neden: cev(
      "Yanlış değişken yazılmış olabilir. Sayının basamak sayısı gerekiyorsa önce std::to_string ile metne çevir. Dizinin eleman sayısı için std::size(dizi) kullan.",
    ),
    yanlis: "int sayi = 512;\nstd::cout << sayi.size();",
    dogru: "int sayi = 512;\nstd::cout << std::to_string(sayi).size();",
    ders: "cpp.c03-tur-donusumleri",
  },
  {
    id: "kivrik-tirnak",
    kalip: /^(?:unexpected character <U\+20|character <U\+20)/,
    ad: cev("Kıvrık tırnak ya da özel işaret"),
    anlam: cev(
      "Kodda klavyedeki düz işaretlerin yerine başka bir karakter var.",
    ),
    neden: cev(
      "Kod bir belgeden ya da web sayfasından yapıştırılmış olabilir. “ ve ” yerine düz çift tırnak yaz.",
    ),
    yanlis: "std::cout << “merhaba”;",
    dogru: 'std::cout << "merhaba";',
    ders: "cpp.c01-cout",
  },
  {
    id: "carpma-isareti",
    kalip: /^called object type '[^']*' is not a function/,
    ad: cev("Fonksiyon olmayan bir şey çağrılmış"),
    anlam: cev("Parantezden önceki değer bir fonksiyon değil."),
    neden: cev(
      "Matematikte yazıldığı gibi 2(a + b) yazılmış olabilir. C++'ta çarpma işareti * her zaman yazılır.",
    ),
    yanlis: "int a = 3;\nstd::cout << 2(a + 1);",
    dogru: "int a = 3;\nstd::cout << 2 * (a + 1);",
    ders: "cpp.c03-aritmetik",
  },
  {
    id: "tek-tirnak-metin",
    kalip:
      /^(?:multi-character character constant|character constant too long)/,
    ad: cev("Metin tek tırnakla yazılmış"),
    anlam: cev("Tek tırnak içinde birden fazla karakter var."),
    neden: cev(
      "Tek tırnak yalnız bir karakter içindir. Metin çift tırnakla yazılır.",
    ),
    yanlis: "std::cout << 'ab';",
    dogru: 'std::cout << "ab";',
    ders: "cpp.c06-karakterler",
    uyari: true,
  },
  {
    id: "case-yinelenmis",
    kalip: /^duplicate case value/,
    ad: cev("Aynı case iki kez yazılmış"),
    anlam: cev("switch içinde aynı değeri taşıyan iki case var."),
    neden: cev(
      "Kopyalanan satırda sayı değiştirilmemiş olabilir. Her case değeri bir kez yazılır.",
    ),
    yanlis:
      "int n = 1;\nswitch (n) {\n    case 1: std::cout << 1; break;\n    case 1: std::cout << 2; break;\n}",
    dogru:
      "int n = 1;\nswitch (n) {\n    case 1: std::cout << 1; break;\n    case 2: std::cout << 2; break;\n}",
    ders: "cpp.c04-switch-case",
  },
  {
    id: "case-degisken",
    kalip: /^cannot jump from (?:switch statement|this goto)/,
    ad: cev("case içinde değişken tanımlanmış"),
    anlam: cev(
      "Sonraki case'e atlanırsa değişkenin ilk değer verilen satırı geçilmiş olur.",
    ),
    neden: cev(
      "Değişkeni yalnız o case kullanacaksa case'in gövdesini { } içine al.",
    ),
    yanlis:
      "int n = 1;\nswitch (n) {\n    case 1:\n        int x = 5;\n        std::cout << x;\n        break;\n    case 2: break;\n}",
    dogru:
      "int n = 1;\nswitch (n) {\n    case 1: {\n        int x = 5;\n        std::cout << x;\n        break;\n    }\n    case 2: break;\n}",
    ders: "cpp.c04-switch-case",
  },
  {
    id: "switch-turu",
    kalip: /^statement requires expression of integer type/,
    ad: cev("switch bu türle çalışmaz"),
    anlam: cev(
      "switch yalnız tam sayı, karakter ve enum değerleriyle çalışır.",
    ),
    neden: cev(
      "Metin ya da ondalıklı sayı verilmiş olabilir. Bunlar için if ve else if kullan.",
    ),
    yanlis: 'std::string s = "a";\nswitch (s) {\n    default: break;\n}',
    dogru: 'std::string s = "a";\nif (s == "a") std::cout << 1;',
    ders: "cpp.c04-switch-case",
  },
  {
    id: "metne-sayi-ekleme",
    kalip: /^adding '[^']*' to a string (?:pointer )?does not append/,
    ad: cev("Tırnaklı metne sayı eklenmiş"),
    anlam: cev(
      "Tırnaklı metne + ile sayı eklemek metni uzatmaz; metnin içindeki başka bir yeri gösterir.",
    ),
    neden: cev("Sayıyı std::to_string ile metne çevirip std::string'e ekle."),
    yanlis: 'int n = 2;\nstd::cout << "Not: " + n;',
    dogru: 'int n = 2;\nstd::cout << "Not: " + std::to_string(n);',
    ders: "cpp.c06-string-temel",
    uyari: true,
  },
  {
    id: "karakter-metin",
    kalip: /^comparison between pointer and integer/,
    ad: cev("Karakter ile metin karşılaştırılmış"),
    anlam: cev("Bir tarafta sayı ya da karakter, öbür tarafta adres var."),
    neden: cev(
      "Tek karakter tek tırnakla yazılır: 'e'. Çift tırnaklı \"e\" bir metindir.",
    ),
    yanlis: "char c = 'e';\nif (c == \"e\") std::cout << 1;",
    dogru: "char c = 'e';\nif (c == 'e') std::cout << 1;",
    ders: "cpp.c06-karakterler",
  },
  {
    id: "yerel-adres",
    kalip:
      /^(?:address of stack memory|reference to stack memory) associated with/,
    ad: cev("Yerel değişkenin adresi döndürülmüş"),
    anlam: cev(
      "Fonksiyon bitince yerel değişken yok olur; döndürülen adres geçersiz kalır.",
    ),
    neden: cev("Adres ya da referans yerine değerin kendisini döndür."),
    yanlis:
      "int& f() {\n    int x = 5;\n    return x;\n}\nint main() {\n    return f();\n}",
    dogru:
      "int f() {\n    int x = 5;\n    return x;\n}\nint main() {\n    return f();\n}",
    tam: true,
    ders: "cpp.c10-bellek-hatalari",
    uyari: true,
  },
  {
    id: "silinmis-kopya",
    kalip:
      /^(?:call to (?:implicitly-)?deleted |attempt to use a deleted function|overload resolution selected deleted)/,
    ad: cev("Kopyalanamayan nesne kopyalanmış"),
    anlam: cev("Bu türün kopyalama işlemi bilerek kapatılmış."),
    neden: cev(
      "std::unique_ptr tek sahiplidir. Sahipliği devretmek için std::move, yalnız kullanmak için referans gerekir.",
    ),
    yanlis:
      "#include <memory>\nint main() {\n    auto a = std::make_unique<int>(5);\n    auto b = a;\n}",
    dogru:
      "#include <memory>\n#include <utility>\nint main() {\n    auto a = std::make_unique<int>(5);\n    auto b = std::move(a);\n}",
    tam: true,
    ders: "cpp.c19-akilli-pointerlar",
  },
  {
    id: "degisken-dizi-boyu",
    kalip: /^variable length arrays/,
    ad: cev("Dizi boyu değişkenle verilmiş"),
    anlam: cev(
      "Düz dizinin boyu derleme sırasında bilinmelidir; burada çalışırken belli olan bir değişken var.",
    ),
    neden: cev(
      "Boy çalışırken belli oluyorsa std::vector kullan. Boy sabitse değişkeni const ya da constexpr yap.",
    ),
    yanlis: "int n = 3;\nint d[n];\nd[0] = 1;\nstd::cout << d[0];",
    dogru: "int n = 3;\nstd::vector<int> d(n);\nd[0] = 1;\nstd::cout << d[0];",
    ders: "cpp.c16-vector",
  },
  {
    id: "nesnesiz-uye",
    kalip: /^call to non-static member function without an object/,
    ad: cev("Üye fonksiyon nesnesiz çağrılmış"),
    anlam: cev("Bu fonksiyonun hangi nesne üzerinde çalışacağı yazılmamış."),
    neden: cev(
      "Sınıf adı yerine o sınıftan bir nesne kullan: nesne.fonksiyon().",
    ),
    yanlis:
      "struct Lamba {\n    int guc() { return 5; }\n};\nint main() {\n    return Lamba::guc();\n}",
    dogru:
      "struct Lamba {\n    int guc() { return 5; }\n};\nint main() {\n    Lamba l;\n    return l.guc();\n}",
    tam: true,
    ders: "cpp.c12-sinif-nesne",
  },
  {
    id: "override-uymuyor",
    kalip:
      /marked 'override' (?:but does not override|hides virtual)|^only virtual member functions can be marked 'override'/,
    ad: cev("override bir şeyi ezmiyor"),
    anlam: cev("Taban sınıfta aynı imzalı sanal bir fonksiyon bulunamadı."),
    neden: cev(
      "Taban sınıftaki fonksiyonda virtual unutulmuş ya da parametreler veya const farklı olabilir.",
    ),
    yanlis:
      "struct A {\n    virtual int f() const { return 1; }\n    virtual ~A() = default;\n};\nstruct B : A {\n    int f() override { return 2; }\n};\nint main() {\n    B b;\n    return b.f();\n}",
    dogru:
      "struct A {\n    virtual int f() const { return 1; }\n    virtual ~A() = default;\n};\nstruct B : A {\n    int f() const override { return 2; }\n};\nint main() {\n    B b;\n    return b.f();\n}",
    tam: true,
    ders: "cpp.c13-cok-bicimlilik",
  },
  {
    id: "rakamla-baslayan-ad",
    kalip: /^invalid suffix '.*' on (?:integer|floating) constant/,
    ad: cev("Sayının arkasına harf gelmiş"),
    anlam: cev("Derleyici sayıyla başlayan bu yazıyı sayı olarak okuyamadı."),
    neden: cev(
      "Çarpma işareti unutulmuş olabilir: 2sayi yerine 2 * sayi yaz. Değişken adı da rakamla başlayamaz.",
    ),
    yanlis: "int sayi = 5;\nstd::cout << 2sayi;",
    dogru: "int sayi = 5;\nstd::cout << 2 * sayi;",
    ders: "cpp.c02-degiskenler",
  },
  {
    id: "belirsiz-cagri",
    kalip: /^call to (?:constructor of )?'.*' is ambiguous/,
    ad: cev("Hangi fonksiyonun çağrılacağı belirsiz"),
    anlam: cev(
      "Aynı adlı fonksiyonların birden fazlası bu değere eşit derecede uyuyor.",
    ),
    neden: cev(
      "Değerin türünü açıkça belirt: 5.0 yaz ya da static_cast kullan.",
    ),
    yanlis: "void f(long) {}\nvoid f(double) {}\nint main() {\n    f(5);\n}",
    dogru: "void f(long) {}\nvoid f(double) {}\nint main() {\n    f(5.0);\n}",
    tam: true,
    ders: "cpp.c07-asiri-yukleme",
  },
  {
    id: "yanlis-delete",
    kalip: /^'delete(?:\[\])?' applied to a pointer that was allocated with/,
    ad: cev("delete ile delete[] karışmış"),
    anlam: cev("Bellek bir yolla alınmış, başka yolla geri veriliyor."),
    neden: cev(
      "new ile alınan delete ile, new[] ile alınan delete[] ile geri verilir.",
    ),
    yanlis: "int* p = new int[3];\ndelete p;",
    dogru: "int* p = new int[3];\ndelete[] p;",
    ders: "cpp.c10-dinamik-bellek",
    uyari: true,
  },
  {
    id: "ters-bolu",
    kalip:
      /^(?:unknown escape sequence|\\x used with no following hex digits|incomplete universal)/,
    ad: cev("Ters bölü tek yazılmış"),
    anlam: cev("Metindeki \\ işaretinden sonra tanınan bir harf gelmiyor."),
    neden: cev("Klasör yolu yazarken her \\ işareti iki kez yazılır: \\\\."),
    yanlis: 'std::cout << "C:\\dosya";',
    dogru: 'std::cout << "C:\\\\dosya";',
    ders: "cpp.c01-cout",
  },
  {
    id: "const-uye-baslatma",
    kalip: /^constructor for '.*' must explicitly initialize/,
    ad: cev("Üyenin ilk değeri verilmemiş"),
    anlam: cev(
      "const ya da referans üye, constructor gövdesine girmeden önce değer almalıdır.",
    ),
    neden: cev("Değeri başlatma listesinde ver: Sinif(int n) : uye(n) {}."),
    yanlis:
      "struct A {\n    const int n;\n    A() {}\n};\nint main() {\n    A a;\n    return a.n;\n}",
    dogru:
      "struct A {\n    const int n;\n    A() : n(3) {}\n};\nint main() {\n    A a;\n    return a.n;\n}",
    tam: true,
    ders: "cpp.c12-constructor-destructor",
  },
  {
    id: "onislemci",
    kalip: /^invalid preprocessing directive/,
    ad: cev("# ile başlayan satır tanınmadı"),
    anlam: cev("# işaretinden sonraki sözcük bilinen bir yönerge değil."),
    neden: cev("include yanlış yazılmış olabilir."),
    yanlis: "#inclde <iostream>\nint main() {\n}",
    dogru: "#include <iostream>\nint main() {\n}",
    tam: true,
    ders: "cpp.c01-ilk-program",
  },
  {
    id: "main-turu",
    kalip: /^'main' must return 'int'/,
    ad: cev("main int döndürmelidir"),
    anlam: cev("main fonksiyonunun dönüş türü int olmak zorundadır."),
    neden: cev(
      "Eski kaynaklarda void main() görülebilir; standart C++ değildir.",
    ),
    yanlis: "void main() {\n}",
    dogru: "int main() {\n}",
    tam: true,
    ders: "cpp.c01-ilk-program",
  },
  {
    id: "ic-ice-fonksiyon",
    kalip: /^function definition is not allowed here/,
    ad: cev("Fonksiyon başka bir fonksiyonun içine yazılmış"),
    anlam: cev(
      "C++'ta fonksiyon, main ya da başka bir fonksiyonun içinde tanımlanmaz.",
    ),
    neden: cev(
      "Fonksiyonu main'in üstüne taşı. Önceki fonksiyonun } işareti eksik de olabilir.",
    ),
    yanlis:
      "int main() {\n    int kare(int x) { return x * x; }\n    return kare(2);\n}",
    dogru:
      "int kare(int x) { return x * x; }\nint main() {\n    return kare(2);\n}",
    tam: true,
    ders: "cpp.c07-fonksiyon-temel",
  },
  {
    id: "sallanan-else",
    kalip: /^add explicit braces to avoid dangling else/,
    ad: cev("else'in hangi if'e ait olduğu karışıyor"),
    anlam: cev("else, girintiye bakmadan kendisine en yakın if'e bağlanır."),
    neden: cev("Dıştaki if'in gövdesini { } içine al."),
    yanlis:
      "int a = 1, b = 0;\nif (a)\n    if (b) std::cout << 1;\nelse\n    std::cout << 2;",
    dogru:
      "int a = 1, b = 0;\nif (a) {\n    if (b) std::cout << 1;\n} else {\n    std::cout << 2;\n}",
    ders: "cpp.c04-if-else",
    uyari: true,
  },
  {
    id: "sablon-turu",
    kalip:
      /^(?:no viable constructor or deduction guide|use of class template '.*' requires template arguments)/,
    ad: cev("Köşeli tür bilgisi eksik"),
    anlam: cev("Kabın içinde hangi türün duracağı belli değil."),
    neden: cev("Türü < > içinde yaz: std::vector<int>."),
    yanlis: "std::vector v;\nstd::cout << v.size();",
    dogru: "std::vector<int> v;\nstd::cout << v.size();",
    ders: "cpp.c16-vector",
  },
  {
    id: "zincir-karsilastirma",
    kalip:
      /^(?:result of comparison of constant .* is always|(?:chained )?comparisons? like 'X|chained comparison)/i,
    ad: cev("Üçlü karşılaştırma yazılmış"),
    anlam: cev(
      "0 < x < 10 soldan sağa işlenir; önce 0 < x sonucu (0 ya da 1) bulunur, o da 10 ile karşılaştırılır.",
    ),
    neden: cev("İki koşulu && ile bağla: 0 < x && x < 10."),
    yanlis: "int x = 50;\nif (0 < x < 10) std::cout << x;",
    dogru: "int x = 50;\nif (0 < x && x < 10) std::cout << x;",
    ders: "cpp.c04-karsilastirma-mantiksal",
  },
];

/** Yeni maddelerde akılda tutulacak tek kural. */
export const EK_HATIRLA: Readonly<Record<string, string>> = {
  "case-sabit-degil": cev("case yanında yalnız sabit değer durur."),
  "belirsiz-ad": cev("std:: yazmak ad çakışmasını önler."),
  "fonksiyon-govdesi": cev("Fonksiyon gövdesi süslü parantez içindedir."),
  "void-deger": cev("Ekrana yazmak ile değer döndürmek farklı işlerdir."),
  "metot-parantezi": cev("Metot adının sonunda () olur."),
  "temel-turde-uye": cev("Nokta yalnız nesnelerde kullanılır."),
  "kivrik-tirnak": cev("Kodda yalnız düz tırnak kullanılır."),
  // Bu anahtar yoksa nesnenin yerleşik "constructor" fonksiyonu okunur.
  constructor: cev(
    "Nesne oluştururken verdiğin değerler bir constructor'ın parametreleriyle eşleşir.",
  ),
  "carpma-isareti": cev("Çarpma işareti hiçbir zaman atlanmaz."),
  "tek-tirnak-metin": cev("'A' bir karakter, \"A\" bir metindir."),
  "karakter-metin": cev("'A' bir karakter, \"A\" bir metindir."),
  "yerel-adres": cev("Yerel değişken fonksiyonla birlikte biter."),
  "degisken-dizi-boyu": cev(
    "Boyu çalışırken belli olan liste std::vector'dür.",
  ),
  "yanlis-delete": cev("new ile delete, new[] ile delete[] eşleşir."),
  "main-turu": cev("Program her zaman int main() ile başlar."),
  "rakamla-baslayan-ad": cev("Ad rakamla başlamaz, boşluk içermez."),
  "case-yinelenmis": cev("Her case değeri bir kez yazılır."),
  "zincir-karsilastirma": cev("Aralık iki koşulla yazılır ve && ile bağlanır."),
  "const-atama": cev("const değişken ilk değerinden sonra değişmez."),
  "pointer-turu": cev("& adres alır, * adresteki değere gider."),
  "referans-ilk": cev("Referans doğduğu anda bir değişkene bağlanır."),
  "uye-yok": cev("Üyeye ancak o türde tanımlıysa nokta ile ulaşılır."),
  "private-uye": cev("private üyeye yalnız sınıfın kendisi ulaşır."),
  "main-yok": cev("Her programda bir tane main bulunur."),
  "ilk-degersiz": cev("Yerel değişkene tanımlarken değer ver."),
  "bos-govde": cev("if, for ve while satırının sonuna ; koyulmaz."),
};
