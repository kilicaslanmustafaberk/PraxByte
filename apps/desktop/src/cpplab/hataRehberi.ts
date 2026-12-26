/**
 * 0.7.11B: Türkçe derleyici hata rehberi. Her madde Clang'ın tanınan bir iletisini açıklar;
 * tanınmayan ileti açıklamasız, olduğu gibi gösterilir. Yanlış örneklerin gerçekten bu iletiyi
 * verdiğini ve düzgün örneklerin derlendiğini `tools/egitim/cpp-hata-rehberi.mjs` iki
 * derleyiciyle denetler.
 *
 * Sıra önemlidir: ilk uyan madde kullanılır, özel kalıp genel kalıptan önce gelir.
 */
import { cev } from "../dil/index.ts";
import { EK_HATALAR, EK_HATIRLA } from "./hataRehberiEk.ts";

export interface HataMaddesi {
  id: string;
  kalip: RegExp;
  /** Kısa ad. */
  ad: string;
  /** Derleyicinin ne söylediği; kesin bilgidir. */
  anlam: string;
  /** Sık görülen nedenler; kesin değildir ve ekranda "Olası neden" olarak gösterilir. */
  neden: string;
  yanlis: string;
  dogru: string;
  /** Örnekler `main` içindeki satırlarsa `false`, tam programsa `true`. */
  tam?: boolean;
  /** İlgili ders kimliği. */
  ders: string;
  /** Uyarı programı durdurmaz; yine de çoğu kez gerçek bir yanlışı gösterir. */
  uyari?: boolean;
}

export const HATA_REHBERI: readonly HataMaddesi[] = [
  ...EK_HATALAR,
  {
    id: "noktali-virgul",
    kalip: /^expected ';'/,
    ad: cev("Noktalı virgül eksik"),
    anlam: cev("Derleyici bu noktada noktalı virgül bekliyordu."),
    neden: cev(
      "Çoğunlukla gösterilen ya da bir önceki satırın sonundaki “;” unutulmuştur. Sınıf ve struct tanımının kapanışından sonra da “;” gerekir.",
    ),
    yanlis: "int adet = 5\nstd::cout << adet;",
    dogru: "int adet = 5;\nstd::cout << adet;",
    ders: "cpp.c01-ilk-program",
  },
  {
    id: "yuvarlak-parantez",
    kalip: /^(?:expected '[()]'|extraneous '\)')/,
    ad: cev("Yuvarlak parantez uyuşmuyor"),
    anlam: cev("Açılan ve kapanan yuvarlak parantezler birbirini tutmuyor."),
    neden: cev(
      "if, while ya da fonksiyon çağrısında bir “(” veya “)” eksik ya da fazla. İç içe parantezleri içten dışa say.",
    ),
    yanlis: "int a = 3;\nif (a > 0 {\n    std::cout << a;\n}",
    dogru: "int a = 3;\nif (a > 0) {\n    std::cout << a;\n}",
    ders: "cpp.c04-if-else",
  },
  {
    id: "suslu-fazla",
    kalip: /^extraneous closing brace/,
    ad: cev("Fazladan kapanan süslü parantez"),
    anlam: cev("Bu “}” için açılmış bir “{” yok."),
    neden: cev(
      "Fazladan bir “}” yazılmış ya da daha yukarıda bir “{” silinmiş olabilir.",
    ),
    yanlis: "int main() {\n    return 0;\n}\n}",
    dogru: "int main() {\n    return 0;\n}",
    tam: true,
    ders: "cpp.c01-ilk-program",
  },
  {
    id: "suslu-eksik",
    kalip: /^expected '[{}]'/,
    ad: cev("Süslü parantez eksik"),
    anlam: cev("Bir kod bloğunun başı ya da sonu bulunamadı."),
    neden: cev(
      "Hata çoğu kez dosyanın son satırında görünür; eksik “}” ise daha yukarıdaki bir bloğa ait olabilir. Girintileri izleyerek her “{” için “}” ara.",
    ),
    yanlis: "int main() {\n    if (true) {\n        return 0;\n}",
    dogru: "int main() {\n    if (true) {\n        return 0;\n    }\n}",
    tam: true,
    ders: "cpp.c04-if-else",
  },
  {
    id: "tirnak",
    kalip: /^missing terminating ['"]/,
    ad: cev("Tırnak kapanmamış"),
    anlam: cev("Açılan tırnak aynı satırda kapanmadı."),
    neden: cev(
      'Metnin sonundaki tırnak unutulmuş olabilir. Metnin içinde tırnak yazmak için \\" kullanılır.',
    ),
    yanlis: 'std::cout << "Merhaba;',
    dogru: 'std::cout << "Merhaba";',
    ders: "cpp.c01-cout",
  },
  {
    id: "std-eksik",
    kalip: /; did you mean 'std::/,
    ad: cev("std:: öneki eksik"),
    anlam: cev(
      "Bu ad burada yok; aynı ad standart kütüphanede (std) bulunuyor.",
    ),
    neden: cev(
      "cout, cin, string ve vector gibi adlar std ad alanındadır; başına std:: yazılmalıdır.",
    ),
    yanlis: 'cout << "Merhaba";',
    dogru: 'std::cout << "Merhaba";',
    ders: "cpp.c01-cout",
  },
  {
    id: "windows-ozel",
    kalip:
      /^(?:'(?:windows|conio|winsock2?|direct|io|process|graphics|dos)\.h' file not found|use of undeclared identifier '(?:Sleep|_?getch|_?kbhit|SetConsole\w*|system)'|(?:main\.o: )?undefined symbol: (?:system|popen|fork|raise|signal)$)/i,
    ad: cev("Bu ortamda olmayan bir özellik"),
    anlam: cev(
      "Kullandığın başlık ya da fonksiyon standart C++ parçası değil veya laboratuvarın yalıtılmış ortamında bulunmuyor.",
    ),
    neden: cev(
      "windows.h, conio.h, Sleep, getch ve system gibi öğeler işletim sistemine özgüdür. Programın sonunda beklemek için bunlara gerek yok; çıktı laboratuvarda ekranda kalır.",
    ),
    yanlis: "#include <conio.h>\nint main() {\n    getch();\n}",
    dogru: "#include <iostream>\nint main() {\n    std::cin.get();\n}",
    tam: true,
    ders: "cpp.c02-cin",
  },
  {
    id: "baslik-bulunamadi",
    kalip: /file not found/,
    ad: cev("Başlık dosyası bulunamadı"),
    anlam: cev("#include satırındaki dosya bulunamadı."),
    neden: cev(
      "Ad yanlış yazılmış olabilir. Standart C++ başlıkları .h ile bitmez: iostream, vector, string.",
    ),
    yanlis:
      '#include <iostream.h>\nint main() {\n    std::cout << "Merhaba";\n}',
    dogru: '#include <iostream>\nint main() {\n    std::cout << "Merhaba";\n}',
    tam: true,
    ders: "cpp.c01-ilk-program",
  },
  {
    id: "baslik-eksik",
    kalip:
      /^(?:no (?:member|template|type) named '\w+' in namespace 'std'|implicit instantiation of undefined template 'std::|variable has incomplete type 'std::)/,
    ad: cev("Standart kütüphane başlığı eksik"),
    anlam: cev("Standart kütüphanede bu ad, eklediğin başlıklarla görünmüyor."),
    neden: cev(
      "Gerekli #include satırı unutulmuş ya da ad yanlış yazılmış olabilir. Örneğin std::vector için <vector>, std::sort için <algorithm> gerekir.",
    ),
    yanlis:
      "#include <iostream>\nint main() {\n    std::map<int, int> m;\n    m[1] = 2;\n}",
    dogru:
      "#include <iostream>\n#include <map>\nint main() {\n    std::map<int, int> m;\n    m[1] = 2;\n}",
    tam: true,
    ders: "cpp.c16-vector",
  },
  {
    id: "tanimsiz-ad",
    kalip: /^(?:use of undeclared identifier '|unknown type name ')/,
    ad: cev("Tanımlanmamış ad"),
    anlam: cev("Bu ad, kullanıldığı yerde tanımlı değil."),
    neden: cev(
      "Yazım yanlışı ya da büyük-küçük harf farkı olabilir. Değişken başka bir blokta tanımlanmış veya fonksiyon çağrıdan sonra yazılmış da olabilir.",
    ),
    yanlis: "int toplam = 3;\nstd::cout << Toplam;",
    dogru: "int toplam = 3;\nstd::cout << toplam;",
    ders: "cpp.c02-degiskenler",
  },
  {
    id: "uye-yok",
    kalip: /^no member named '/,
    ad: cev("Böyle bir üye yok"),
    anlam: cev("Nesnenin türünde bu adda bir üye bulunmuyor."),
    neden: cev(
      "Üye adı yanlış yazılmış ya da nesnenin türü sandığından farklı olabilir. Örneğin std::string ve std::vector uzunluğu size() ile verir.",
    ),
    yanlis: "std::vector<int> v{1, 2};\nstd::cout << v.length();",
    dogru: "std::vector<int> v{1, 2};\nstd::cout << v.size();",
    ders: "cpp.c16-vector",
  },
  {
    id: "donus-turu",
    kalip:
      /^(?:cannot initialize return object|no viable conversion from returned value)/,
    ad: cev("Dönüş türü uyuşmuyor"),
    anlam: cev(
      "return ile verilen değer, fonksiyonun dönüş türüne çevrilemiyor.",
    ),
    neden: cev(
      "Fonksiyonun başındaki tür ile döndürdüğün değeri karşılaştır; hangisinin yanlış olduğuna fonksiyonun görevi karar verir.",
    ),
    yanlis:
      '#include <string>\nint ad() {\n    return "Ayşe";\n}\nint main() {\n    ad();\n}',
    dogru:
      '#include <string>\nstd::string ad() {\n    return "Ayşe";\n}\nint main() {\n    ad();\n}',
    tam: true,
    ders: "cpp.c07-parametre-donus",
  },
  {
    id: "pointer-turu",
    kalip:
      /^(?:cannot initialize a variable of type '[^']*\*(?: const)?' with|incompatible (?:pointer|integer) |assigning to '[^']*\*' from incompatible type)/,
    ad: cev("Pointer yerine değer verilmiş"),
    anlam: cev("Pointer bir adres ister; verilen değer uygun bir adres değil."),
    neden: cev(
      "Değişkenin adresini almak için başına & konur. Pointer’ın türü de gösterdiği değişkenin türüyle aynı olmalıdır.",
    ),
    yanlis: "int a = 5;\nint* p = a;\nstd::cout << *p;",
    dogru: "int a = 5;\nint* p = &a;\nstd::cout << *p;",
    ders: "cpp.c09-pointer-mantigi",
  },
  {
    id: "yanlis-tur",
    kalip:
      /^(?:cannot initialize (?:a |an )?(?:variable|member|array element)|no viable conversion from |assigning to .* from incompatible type)/,
    ad: cev("Değerin türü uygun değil"),
    anlam: cev("Verilen değer, beklenen türe kendiliğinden çevrilemiyor."),
    neden: cev(
      "Tırnak içindeki 5 bir metindir, sayı değildir. Metni sayıya çevirmek için std::stoi, sayıyı metne çevirmek için std::to_string kullanılır.",
    ),
    yanlis: 'int yas = "20";\nstd::cout << yas;',
    dogru: "int yas = 20;\nstd::cout << yas;",
    ders: "cpp.c02-veri-turleri",
  },
  {
    id: "daralma",
    kalip:
      /cannot be narrowed to |^implicit conversion from '[^']+' to '[^']+' changes value/,
    ad: cev("Değer kaybına yol açan dönüşüm"),
    anlam: cev("Değer hedef türe sığmıyor ya da ondalık kısmı kaybolacak."),
    neden: cev(
      "Süslü parantezle ilk değer verirken C++ değer kaybına izin vermez. Kaybı gerçekten istiyorsan static_cast ile açıkça yaz.",
    ),
    yanlis: "double oran = 2.7;\nint tam{oran};\nstd::cout << tam;",
    dogru:
      "double oran = 2.7;\nint tam{static_cast<int>(oran)};\nstd::cout << tam;",
    ders: "cpp.c03-tur-donusumleri",
  },
  {
    id: "arguman",
    kalip:
      /^(?:no matching function for call to |too (?:many|few) arguments to function|cannot initialize a parameter)/,
    ad: cev("Fonksiyon çağrısı parametrelerle uyuşmuyor"),
    anlam: cev(
      "Verdiğin argümanlarla çağrılabilecek bir fonksiyon bulunamadı.",
    ),
    neden: cev(
      "Argümanların sayısı, sırası ya da türü fonksiyonun parametrelerinden farklı. Hemen altındaki “Not” hangi fonksiyonun neden uymadığını yazar.",
    ),
    yanlis:
      "int topla(int a, int b) {\n    return a + b;\n}\nint main() {\n    return topla(1);\n}",
    dogru:
      "int topla(int a, int b) {\n    return a + b;\n}\nint main() {\n    return topla(1, -1);\n}",
    tam: true,
    ders: "cpp.c07-parametre-donus",
  },
  {
    id: "constructor",
    kalip: /^no matching constructor for initialization of /,
    ad: cev("Uygun constructor yok"),
    anlam: cev("Nesne, verdiğin değerlerle oluşturulamıyor."),
    neden: cev(
      "Sınıfın parametreli bir constructor’ı varsa boş nesne oluşturan constructor kendiliğinden üretilmez.",
    ),
    yanlis:
      "struct Nokta {\n    explicit Nokta(int x) : x(x) {}\n    int x;\n};\nint main() {\n    Nokta n;\n    return n.x;\n}",
    dogru:
      "struct Nokta {\n    explicit Nokta(int x) : x(x) {}\n    int x;\n};\nint main() {\n    Nokta n(0);\n    return n.x;\n}",
    tam: true,
    ders: "cpp.c12-constructor-destructor",
  },
  {
    id: "void-donus",
    kalip: /^void function '.*' should not return a value/,
    ad: cev("void fonksiyon değer döndürüyor"),
    anlam: cev("Dönüş türü void olan fonksiyon değer döndüremez."),
    neden: cev(
      "Fonksiyon bir sonuç üretecekse void yerine sonucun türünü yaz; yalnız iş yapacaksa return satırındaki değeri kaldır.",
    ),
    yanlis:
      "void kare(int x) {\n    return x * x;\n}\nint main() {\n    kare(3);\n}",
    dogru:
      "int kare(int x) {\n    return x * x;\n}\nint main() {\n    return kare(0);\n}",
    tam: true,
    ders: "cpp.c07-parametre-donus",
  },
  {
    id: "return-eksik",
    kalip: /^non-void function/,
    ad: cev("return eksik"),
    anlam: cev(
      "Değer döndürmesi gereken fonksiyonun bir yolu değer döndürmüyor.",
    ),
    neden: cev(
      "if içinde return varsa koşul yanlış olduğunda ne döneceği de yazılmalıdır. Bu bir uyarıdır; program derlense de sonucu belirsiz olur.",
    ),
    yanlis:
      "int isaret(int x) {\n    if (x < 0) return -1;\n}\nint main() {\n    return isaret(-1) + 1;\n}",
    dogru:
      "int isaret(int x) {\n    if (x < 0) return -1;\n    return 1;\n}\nint main() {\n    return isaret(-1) + 1;\n}",
    tam: true,
    ders: "cpp.c07-parametre-donus",
    uyari: true,
  },
  {
    id: "atama-kosul",
    kalip: /^using the result of an assignment as a condition/,
    ad: cev("Karşılaştırma yerine atama"),
    anlam: cev("Koşulda = kullanılmış; bu işaret karşılaştırmaz, değer atar."),
    neden: cev("Eşitlik karşılaştırması == ile yapılır."),
    yanlis: "int a = 1;\nif (a = 5) {\n    std::cout << a;\n}",
    dogru: "int a = 1;\nif (a == 5) {\n    std::cout << a;\n}",
    ders: "cpp.c04-karsilastirma-mantiksal",
    uyari: true,
  },
  {
    id: "yanlis-operator",
    kalip: /^invalid operands to binary expression/,
    ad: cev("İşleç bu türlerle kullanılamaz"),
    anlam: cev("Bu işleç, iki yanındaki türler için tanımlı değil."),
    neden: cev(
      "cout ile <<, cin ile >> kullanılır. Kendi sınıfın için işleci ayrıca tanımlaman gerekir.",
    ),
    yanlis: "int a = 5;\nstd::cout >> a;",
    dogru: "int a = 5;\nstd::cout << a;",
    ders: "cpp.c01-cout",
  },
  {
    id: "const-uye",
    kalip: /but function is not marked const/,
    ad: cev("const nesnede const olmayan fonksiyon"),
    anlam: cev(
      "Değişmeyeceği söylenen nesnede, onu değiştirebilecek bir üye fonksiyon çağrılıyor.",
    ),
    neden: cev(
      "Üye fonksiyon nesneyi değiştirmiyorsa parametre parantezinden sonra const yaz.",
    ),
    yanlis:
      "struct Sayac {\n    int n = 0;\n    int oku() { return n; }\n};\nint main() {\n    const Sayac s;\n    return s.oku();\n}",
    dogru:
      "struct Sayac {\n    int n = 0;\n    int oku() const { return n; }\n};\nint main() {\n    const Sayac s;\n    return s.oku();\n}",
    tam: true,
    ders: "cpp.c09-const-dogrulugu",
  },
  {
    id: "const-atama",
    kalip:
      /^(?:cannot assign to .*const|cannot assign to variable|read-only variable is not assignable|.*drops 'const' qualifier|cannot initialize .* with .*'const )/,
    ad: cev("const değer değiştirilemez"),
    anlam: cev("const olarak tanımlanan bir değer değiştirilmeye çalışılıyor."),
    neden: cev(
      "Değer sonradan değişecekse const kullanma. Değişmemesi gerekiyorsa atamayı kaldır.",
    ),
    yanlis: "const int kdv = 20;\nkdv = 10;\nstd::cout << kdv;",
    dogru: "int kdv = 20;\nkdv = 10;\nstd::cout << kdv;",
    ders: "cpp.c02-sabitler",
  },
  {
    id: "pointer-ok",
    kalip: /is (?:a|not a) pointer; did you mean to use/,
    ad: cev("Nokta ile ok karışmış"),
    anlam: cev("Pointer üzerinden üyeye -> ile, nesneden ise . ile erişilir."),
    neden: cev("Değişkenin türünde * varsa ->, yoksa . kullan."),
    yanlis:
      'std::string ad = "Ece";\nstd::string* p = &ad;\nstd::cout << p.size();',
    dogru:
      'std::string ad = "Ece";\nstd::string* p = &ad;\nstd::cout << p->size();',
    ders: "cpp.c09-pointer-mantigi",
  },
  {
    id: "pointer-degil",
    kalip: /^indirection requires pointer operand/,
    ad: cev("Pointer olmayan değerde *"),
    anlam: cev(
      "* işleci bir adresteki değere gider; bu değişken adres tutmuyor.",
    ),
    neden: cev("Değişken sıradan bir değerse * işaretini kaldır."),
    yanlis: "int a = 5;\nstd::cout << *a;",
    dogru: "int a = 5;\nint* p = &a;\nstd::cout << *p;",
    ders: "cpp.c09-pointer-mantigi",
  },
  {
    id: "referans-ilk",
    kalip: /^declaration of reference variable '.*' requires an initializer/,
    ad: cev("Referans bağlanmamış"),
    anlam: cev(
      "Referans var olan bir değişkenin ikinci adıdır; tanımlanırken bağlanmalıdır.",
    ),
    neden: cev("Tanım satırında hangi değişkene bağlanacağını yaz."),
    yanlis: "int a = 5;\nint& r;\nr = a;",
    dogru: "int a = 5;\nint& r = a;\nr = 6;",
    ders: "cpp.c09-referanslar",
  },
  {
    id: "referans-gecici",
    kalip:
      /^non-const lvalue reference to type .* cannot bind to |^expects an lvalue/,
    ad: cev("Referans bu değere bağlanamaz"),
    anlam: cev(
      "Değiştirilebilir referans yalnız aynı türden bir değişkene bağlanır; geçici bir değere bağlanamaz.",
    ),
    neden: cev(
      "Değeri değiştirmeyeceksen const referans kullan; değiştireceksen önce bir değişkende tut.",
    ),
    yanlis: "int& r = 5;\nstd::cout << r;",
    dogru: "const int& r = 5;\nstd::cout << r;",
    ders: "cpp.c09-referanslar",
  },
  {
    id: "dizi-siniri",
    kalip: /^array index .* (?:past the end|before the beginning)/,
    ad: cev("Dizi sınırının dışı"),
    anlam: cev("Kullanılan indis dizinin içinde değil."),
    neden: cev(
      "n elemanlı dizide indisler 0’dan n - 1’e kadardır. Bu bir uyarıdır, ancak programın davranışı belirsiz olur.",
    ),
    yanlis: "int d[3] = {1, 2, 3};\nstd::cout << d[3];",
    dogru: "int d[3] = {1, 2, 3};\nstd::cout << d[2];",
    ders: "cpp.c06-diziler",
    uyari: true,
  },
  {
    id: "dizi-fazla",
    kalip: /^excess elements in /,
    ad: cev("Fazla ilk değer"),
    anlam: cev("Süslü parantez içinde sığacağından çok değer var."),
    neden: cev("Dizinin boyutunu büyüt ya da fazla değeri çıkar."),
    yanlis: "int d[2] = {1, 2, 3};\nstd::cout << d[0];",
    dogru: "int d[3] = {1, 2, 3};\nstd::cout << d[0];",
    ders: "cpp.c06-diziler",
  },
  {
    id: "dizi-atama",
    kalip: /^array type '.*' is not assignable/,
    ad: cev("Dizi atama ile kopyalanamaz"),
    anlam: cev("Yerleşik diziler = ile topluca atanamaz."),
    neden: cev(
      "Elemanları döngüyle kopyala ya da std::array veya std::vector kullan.",
    ),
    yanlis:
      "int a[2] = {1, 2};\nint b[2] = {0, 0};\nb = a;\nstd::cout << b[0];",
    dogru:
      "std::vector<int> a{1, 2};\nstd::vector<int> b;\nb = a;\nstd::cout << b[0];",
    ders: "cpp.c06-diziler",
  },
  {
    id: "indis",
    kalip:
      /^(?:subscripted value is not an array|array subscript is not an integer|no viable overloaded operator\[\])/,
    ad: cev("Köşeli parantez uygun değil"),
    anlam: cev("[ ] bu değerle ya da bu türde bir indisle kullanılamaz."),
    neden: cev(
      "Dizi yerine tek bir değişken kullanılmış ya da indis tamsayı değil. Yuvarlak yerine köşeli parantez de yazılmış olabilir.",
    ),
    yanlis: 'std::vector<int> v{1, 2};\nstd::cout << v["0"];',
    dogru: "std::vector<int> v{1, 2};\nstd::cout << v[0];",
    ders: "cpp.c16-vector",
  },
  {
    id: "yeniden-tanim",
    kalip: /^redefinition of /,
    ad: cev("Aynı ad iki kez tanımlanmış"),
    anlam: cev("Aynı kapsamda bu ad daha önce tanımlanmış."),
    neden: cev(
      "Değişkene yeni değer verirken türünü yeniden yazmış olabilirsin; tür yalnız ilk tanımda yazılır.",
    ),
    yanlis: "int a = 1;\nint a = 2;\nstd::cout << a;",
    dogru: "int a = 1;\na = 2;\nstd::cout << a;",
    ders: "cpp.c02-degiskenler",
  },
  {
    id: "break-yeri",
    kalip: /^'(?:break|continue)' statement not in /,
    ad: cev("break ya da continue döngü dışında"),
    anlam: cev(
      "Bu deyim yalnız döngü içinde (break ayrıca switch içinde) kullanılır.",
    ),
    neden: cev(
      "Döngünün süslü parantezi beklediğinden erken kapanmış olabilir.",
    ),
    yanlis: "int a = 1;\nif (a == 1) {\n    break;\n}",
    dogru:
      "for (int a = 1; a < 5; ++a) {\n    if (a == 3) {\n        break;\n    }\n}",
    ders: "cpp.c05-break-continue",
  },
  {
    id: "private-uye",
    kalip: /is a (?:private|protected) member of /,
    ad: cev("private üyeye dışarıdan erişim"),
    anlam: cev("Bu üye sınıfın dışından kullanılamaz."),
    neden: cev(
      "Veriye sınıfın public üye fonksiyonlarıyla eriş. class içinde erişim belirtilmezse üyeler private olur.",
    ),
    yanlis:
      "class Hesap {\n    int bakiye = 0;\n};\nint main() {\n    Hesap h;\n    return h.bakiye;\n}",
    dogru:
      "class Hesap {\npublic:\n    int oku() const { return bakiye; }\nprivate:\n    int bakiye = 0;\n};\nint main() {\n    Hesap h;\n    return h.oku();\n}",
    tam: true,
    ders: "cpp.c12-kapsulleme",
  },
  {
    id: "soyut-sinif",
    kalip: /is an abstract class$/,
    ad: cev("Soyut sınıftan nesne oluşturulamaz"),
    anlam: cev("Sınıfta gövdesi verilmemiş (= 0) bir sanal fonksiyon var."),
    neden: cev(
      "Türetilmiş sınıfta bu fonksiyonu yaz ve o sınıftan nesne oluştur. İmza farklıysa fonksiyon yazılmış sayılmaz; override bunu yakalar.",
    ),
    yanlis:
      "struct Sekil {\n    virtual ~Sekil() = default;\n    virtual int alan() const = 0;\n};\nint main() {\n    Sekil s;\n    return s.alan();\n}",
    dogru:
      "struct Sekil {\n    virtual ~Sekil() = default;\n    virtual int alan() const = 0;\n};\nstruct Kare : Sekil {\n    int alan() const override { return 0; }\n};\nint main() {\n    Kare k;\n    return k.alan();\n}",
    tam: true,
    ders: "cpp.c13-soyut-sinif",
  },
  {
    id: "ifade-bekleniyor",
    kalip: /^expected expression/,
    ad: cev("Burada bir ifade bekleniyordu"),
    anlam: cev("Derleyici değer ya da işlem beklerken başka bir şey buldu."),
    neden: cev(
      "if olmadan yazılmış else, yarım kalmış işlem ya da fazladan virgül olabilir. if satırının sonuna konan “;” de else’i açıkta bırakır.",
    ),
    yanlis: "int a = 1;\nif (a > 0);\n    a = 2;\nelse\n    a = 3;",
    dogru:
      "int a = 1;\nif (a > 0)\n    a = 2;\nelse\n    a = 3;\nstd::cout << a;",
    ders: "cpp.c04-if-else",
  },
  {
    id: "disarida-kod",
    kalip: /^expected unqualified-id|^a type specifier is required/,
    ad: cev("Kod fonksiyonun dışında kalmış"),
    anlam: cev(
      "Fonksiyonların dışında yalnız tanım yazılabilir; burada başka bir şey var.",
    ),
    neden: cev(
      "Süslü parantez erken kapanmış ya da deyimler main dışına yazılmış olabilir.",
    ),
    yanlis:
      '#include <iostream>\nfor (int i = 0; i < 3; ++i) {\n}\nint main() {\n    std::cout << "Merhaba";\n}',
    dogru:
      '#include <iostream>\nint main() {\n    for (int i = 0; i < 3; ++i) {\n        std::cout << "Merhaba";\n    }\n}',
    tam: true,
    ders: "cpp.c01-ilk-program",
  },
  {
    id: "main-yok",
    kalip:
      /undefined symbol: (?:main|WinMain|__main_argc_argv|__main_void|__original_main)\b/,
    ad: cev("main fonksiyonu yok"),
    anlam: cev("Program main fonksiyonundan başlar; bağlayıcı onu bulamadı."),
    neden: cev(
      "main yazılmamış ya da adı yanlış yazılmış olabilir (Main, mian). Bu hata bağlama aşamasında çıkar; satır numarası verilmez.",
    ),
    yanlis: "int Main() {\n    return 0;\n}",
    dogru: "int main() {\n    return 0;\n}",
    tam: true,
    ders: "cpp.c01-ilk-program",
  },
  {
    id: "baglayici",
    kalip: /undefined symbol: /,
    ad: cev("Gövdesi yazılmamış fonksiyon (bağlayıcı hatası)"),
    anlam: cev(
      "Fonksiyon bildirilmiş ve çağrılmış, ancak gövdesi hiçbir yerde bulunamadı.",
    ),
    neden: cev(
      "Gövde yazılmamış ya da bildirimle gövdenin adı veya parametreleri farklı olabilir. Bu hata derlemeden sonra çıkar; satır numarası verilmez.",
    ),
    yanlis: "int kare(int x);\nint main() {\n    return kare(0);\n}",
    dogru:
      "int kare(int x);\nint main() {\n    return kare(0);\n}\nint kare(int x) {\n    return x * x;\n}",
    tam: true,
    ders: "cpp.c00-derleme",
  },
  {
    id: "ilk-degersiz",
    kalip: /is (?:used )?uninitialized (?:when used here|whenever)/,
    ad: cev("İlk değer verilmemiş değişken"),
    anlam: cev("Değişken, kendisine değer verilmeden okunuyor."),
    neden: cev(
      "Yerel değişkenler kendiliğinden sıfırlanmaz. Tanımlarken bir ilk değer ver.",
    ),
    yanlis: "int toplam;\ntoplam = toplam + 5;\nstd::cout << toplam;",
    dogru: "int toplam = 0;\ntoplam = toplam + 5;\nstd::cout << toplam;",
    ders: "cpp.c02-degiskenler",
    uyari: true,
  },
  {
    id: "kullanilmayan",
    kalip: /^unused (?:variable|parameter|function) '/,
    ad: cev("Kullanılmayan ad"),
    anlam: cev("Tanımlanan bu ad hiç kullanılmıyor."),
    neden: cev(
      "Gereksizse sil. Kullandığını sanıyorsan başka yerde benzer adlı bir değişken kullanmış olabilirsin.",
    ),
    yanlis: "int a = 5;\nint b = 6;\nstd::cout << a;",
    dogru: "int a = 5;\nint b = 6;\nstd::cout << a + b;",
    ders: "cpp.c02-degiskenler",
    uyari: true,
  },
  {
    id: "isaretli-isaretsiz",
    kalip: /^comparison of integers of different signs/,
    ad: cev("İşaretli ve işaretsiz sayı karşılaştırması"),
    anlam: cev(
      "Eksi olabilen bir sayı, eksi olamayan bir sayıyla karşılaştırılıyor.",
    ),
    neden: cev(
      "size() işaretsiz sayı döndürür. Döngü sayacını std::size_t yap ya da std::ssize kullan.",
    ),
    yanlis:
      "std::vector<int> v{1, 2};\nfor (int i = 0; i < v.size(); ++i) {\n    std::cout << v[i];\n}",
    dogru:
      "std::vector<int> v{1, 2};\nfor (std::size_t i = 0; i < v.size(); ++i) {\n    std::cout << v[i];\n}",
    ders: "cpp.c16-vector",
    uyari: true,
  },
  {
    id: "sifira-bolme",
    kalip: /^(?:division|remainder) by zero is undefined/,
    ad: cev("Sıfıra bölme"),
    anlam: cev("Bölen sıfır; bu işlemin sonucu tanımlı değildir."),
    neden: cev("Bölmeden önce bölenin sıfır olup olmadığını denetle."),
    yanlis: "int a = 5;\nstd::cout << a / 0;",
    dogru: "int a = 5;\nstd::cout << a / 2;",
    ders: "cpp.c03-aritmetik",
    uyari: true,
  },
  {
    id: "etkisiz-ifade",
    kalip:
      /^(?:expression result unused|(?:equality|inequality) comparison result unused)/,
    ad: cev("Sonucu kullanılmayan işlem"),
    anlam: cev("İşlem yapılıyor ama sonucu hiçbir yere yazılmıyor."),
    neden: cev(
      "Atama için == değil = kullanılır; a + 1 yazmak a’yı değiştirmez, a = a + 1 ya da ++a gerekir.",
    ),
    yanlis: "int a = 1;\na + 1;\nstd::cout << a;",
    dogru: "int a = 1;\na = a + 1;\nstd::cout << a;",
    ders: "cpp.c03-aritmetik",
    uyari: true,
  },
  {
    id: "bos-govde",
    kalip: /^(?:if statement|for loop|while loop) has empty body/,
    ad: cev("Boş gövde"),
    anlam: cev("if ya da döngü satırının sonundaki “;” gövdeyi boş bırakmış."),
    neden: cev(
      "Satır sonundaki “;” silinmeli; alttaki satır aksi hâlde koşuldan bağımsız çalışır.",
    ),
    yanlis: "int a = 0;\nif (a > 0);\n{\n    std::cout << a;\n}",
    dogru: "int a = 0;\nif (a > 0) {\n    std::cout << a;\n}",
    ders: "cpp.c04-if-else",
    uyari: true,
  },
];

/** Bilinen iletinin kısa Türkçe açıklaması; bilinmeyen iletide `undefined`. */
export function aciklama(ileti: string): string | undefined {
  const m = hataMaddesi(ileti);
  return m && `${m.ad}. ${m.anlam}`;
}

export const hataMaddesi = (ileti: string): HataMaddesi | undefined =>
  HATA_REHBERI.find((m) => m.kalip.test(ileti));

/** Öncelikli hatalarda akılda tutulacak tek kural; "Nasıl düzeltirim?" bölümünün başında durur. */
export const HATIRLA: Readonly<Record<string, string>> = {
  ...EK_HATIRLA,
  "noktali-virgul": cev(
    "C++'ta çoğu komutun sonuna ; koyulur. { } bloklarından ve # ile başlayan satırlardan sonra koyulmaz.",
  ),
  "yuvarlak-parantez": cev("Her ( için bir ) gerekir."),
  "suslu-eksik": cev(
    "Her { için bir } gerekir. Açar açmaz kapatıp içini sonra doldurabilirsin.",
  ),
  "suslu-fazla": cev("Her } daha önce açılmış bir { işaretini kapatır."),
  tirnak: cev('Metin aynı satırda " ile başlar ve " ile biter.'),
  "std-eksik": cev(
    "cout, cin, string ve vector std ad alanındadır: std::cout yaz ya da dosyanın başına using namespace std; ekle.",
  ),
  "baslik-eksik": cev(
    "Kütüphane adını kullanmadan önce başlığını #include ile ekle.",
  ),
  "baslik-bulunamadi": cev(
    "Standart başlıklar < > içinde ve uzantısız yazılır: <iostream>, <string>.",
  ),
  "tanimsiz-ad": cev(
    "Değişken kullanılmadan önce türüyle tanımlanır. Büyük ve küçük harf farklı addır.",
  ),
  "yanlis-tur": cev(
    "Değişkene yalnız türüne uyan değer verilir: metin string'e, sayı int ya da double'a.",
  ),
  arguman: cev(
    "Çağrıdaki değerlerin sayısı, sırası ve türü fonksiyonun parametreleriyle aynı olmalıdır.",
  ),
  "donus-turu": cev(
    "return'den sonraki değer, fonksiyon adının önündeki türe uymalıdır.",
  ),
  "return-eksik": cev(
    "void olmayan fonksiyon her yoldan bir değer döndürmelidir.",
  ),
  "dizi-siniri": cev(
    "n elemanlı dizide geçerli indisler 0 ile n - 1 arasındadır.",
  ),
  "sifira-bolme": cev(
    "Tam sayı sıfıra bölünemez; bölmeden önce böleni denetle.",
  ),
  "atama-kosul": cev("= değer verir, == karşılaştırır."),
};
