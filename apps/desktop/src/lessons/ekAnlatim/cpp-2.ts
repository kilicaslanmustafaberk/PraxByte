import { type Ek, kod } from "./tip.ts";

export const EK_2: Record<string, Ek[]> = {
  "cpp.c17-lambda": [
    {
      heading: "Değerle mi, referansla mı yakalamalı?",
      paragraphs: [
        "[sinir] yazınca lambda, oluşturulduğu andaki değerin kopyasını saklar. Sonradan sinir değişse de lambda eski değeri kullanır. [&sinir] ise değişkenin kendisine bakar ve son hâlini görür.",
        "Lambda, değişkenden daha uzun yaşayacaksa referansla yakalama tehlikelidir; değişken yok olunca lambda geçersiz bir yere bakar. Böyle durumlarda değerle yakala.",
      ],
      code: kod(`
        #include <iostream>

        int main() {
            int sinir = 50;
            auto kopya = [sinir](int x) { return x >= sinir; };
            auto canli = [&sinir](int x) { return x >= sinir; };
            sinir = 70;
            std::cout << kopya(60) << ' ' << canli(60) << '\\n';
        }`),
      output: ["1 0"],
    },
  ],
  "cpp.c20-structured-binding": [
    {
      heading: "map dolaşırken anlamlı adlar",
      paragraphs: [
        "map’in her ögesi bir çifttir. first ve second adları neyin ne olduğunu söylemez. const auto& [urun, adet] yazınca döngünün gövdesi düz bir cümle gibi okunur.",
        "Değeri değiştirmek için & gerekir. auto [urun, adet] kopya üretir; adet’e yazılan değer map’e ulaşmaz.",
      ],
      code: kod(`
        #include <iostream>
        #include <map>
        #include <string>

        int main() {
            std::map<std::string, int> stok{{"kalem", 3}, {"defter", 0}};
            for (auto& [urun, adet] : stok) {
                if (adet == 0) adet = 10;
            }
            for (const auto& [urun, adet] : stok) {
                std::cout << urun << ": " << adet << '\\n';
            }
        }`),
      output: ["defter: 10", "kalem: 3"],
    },
  ],
  "cpp.c21-bagli-liste": [
    {
      heading: "Listeyi ters çevirmek",
      paragraphs: [
        "Bu, düğüm bağlarını anlamanın en iyi alıştırmasıdır. Her düğümün okunu geriye çevirirken sıradaki düğümü önceden saklamak gerekir; yoksa listenin kalanına giden tek yol kaybolur.",
        "Üç işaretçi yeter: önceki, şimdiki ve sıradaki. Döngü bitince şimdiki boştur, yeni baş önceki’dir. Düğümler burada yerel nesnedir, bu yüzden silinmeleri gerekmez.",
      ],
      code: kod(`
        #include <iostream>

        struct Dugum {
            int deger;
            Dugum* sonraki;
        };

        Dugum* tersCevir(Dugum* simdiki) {
            Dugum* onceki = nullptr;
            while (simdiki) {
                Dugum* siradaki = simdiki->sonraki;
                simdiki->sonraki = onceki;
                onceki = simdiki;
                simdiki = siradaki;
            }
            return onceki;
        }

        int main() {
            Dugum c{3, nullptr};
            Dugum b{2, &c};
            Dugum a{1, &b};
            for (Dugum* d = tersCevir(&a); d; d = d->sonraki) {
                std::cout << d->deger << ' ';
            }
            std::cout << '\\n';
        }`),
      output: ["3 2 1 "],
    },
  ],
  "cpp.c20-span-string-view": [
    {
      heading: "Tek fonksiyon, üç farklı kaynak",
      paragraphs: [
        "std::span alan bir fonksiyon, elemanları bellekte yan yana duran her kaynağı kabul eder: düz dizi, std::array ve std::vector. Kopya oluşmaz, boyut da birlikte gider.",
        "span<const int> yazmak fonksiyonun elemanları değiştirmeyeceğini söyler. Yalnız okuyan fonksiyonlarda const’u unutma.",
      ],
      code: kod(`
        #include <array>
        #include <iostream>
        #include <span>
        #include <vector>

        int topla(std::span<const int> s) {
            int t = 0;
            for (int x : s) t += x;
            return t;
        }

        int main() {
            int d[] = {1, 2, 3};
            std::array<int, 2> a{10, 20};
            std::vector<int> v{5, 5, 5, 5};
            std::cout << topla(d) << ' ' << topla(a) << ' ' << topla(v) << '\\n';
            std::cout << topla(std::span(v).first(2)) << '\\n';
        }`),
      output: ["6 30 20", "10"],
    },
  ],
  "cpp.c21-agac-temelleri": [
    {
      heading: "Arama ağacını sıralı yazdırmak",
      paragraphs: [
        "İkili arama ağacında soldaki değerler küçük, sağdakiler büyüktür. Önce sol dalı, sonra düğümü, sonra sağ dalı yazarsan değerler kendiliğinden küçükten büyüğe çıkar.",
        "Fonksiyonun ilk satırı bitiş koşuludur: boş dala gelince döner. Bu satır olmazsa program boş işaretçiye erişmeye çalışır.",
      ],
      code: kod(`
        #include <iostream>
        #include <memory>

        struct Dugum {
            int deger;
            std::unique_ptr<Dugum> sol, sag;
        };

        void ekle(std::unique_ptr<Dugum>& d, int x) {
            if (!d) {
                d = std::make_unique<Dugum>();
                d->deger = x;
            } else if (x < d->deger) {
                ekle(d->sol, x);
            } else {
                ekle(d->sag, x);
            }
        }

        void yaz(const std::unique_ptr<Dugum>& d) {
            if (!d) return;
            yaz(d->sol);
            std::cout << d->deger << ' ';
            yaz(d->sag);
        }

        int main() {
            std::unique_ptr<Dugum> kok;
            for (int x : {50, 30, 70, 20, 40}) ekle(kok, x);
            yaz(kok);
            std::cout << '\\n';
        }`),
      output: ["20 30 40 50 70 "],
    },
  ],
  "cpp.c20-constexpr-consteval": [
    {
      heading: "Hatayı derleme sırasında yakalamak",
      paragraphs: [
        "static_assert, koşul yanlışsa programı derletmez. constexpr bir fonksiyonla birlikte kullanınca kuralını çalıştırmadan sınayabilirsin. Aşağıdaki denetim geçtiği için program derlenir ve çalışırken hiçbir ek iş yapmaz.",
        "Denetimdeki 90 yerine 80 yazılsaydı derleyici o satırı gösterir ve dururdu. constexpr fonksiyon çalışma anındaki değerlerle de çağrılabilir; consteval yalnız derleme sırasında çalışır.",
      ],
      code: kod(`
        #include <iostream>

        constexpr int dakika(int saat, int dk) { return saat * 60 + dk; }

        static_assert(dakika(1, 30) == 90);

        int main() {
            constexpr int gun = dakika(24, 0);
            int saat = 2;
            std::cout << gun << ' ' << dakika(saat, 15) << '\\n';
        }`),
      output: ["1440 135"],
    },
  ],
  "cpp.c15-hata-stratejileri": [
    {
      heading: "Beklenen hatayı değer olarak döndürmek",
      paragraphs: [
        "Kullanıcının yaş yerine “on” yazması olağan bir durumdur; bunun için istisna atmak gerekmez. std::optional “ya değer var ya yok” der ve çağıranı sonucu denetlemeye yönlendirir.",
        "Hatanın nedeni de önemliyse optional yetmez, çünkü yalnız “olmadı” bilgisini taşır. O durumda hata kodu ya da istisna daha uygundur.",
      ],
      code: kod(`
        #include <iostream>
        #include <optional>
        #include <string>

        std::optional<int> yasOku(const std::string& s) {
            if (s.empty() || s.size() > 3) return std::nullopt;
            int y = 0;
            for (char c : s) {
                if (c < '0' || c > '9') return std::nullopt;
                y = y * 10 + (c - '0');
            }
            return y;
        }

        int main() {
            for (std::string s : {"27", "on", ""}) {
                if (auto y = yasOku(s)) std::cout << "Yaş: " << *y << '\\n';
                else std::cout << "Geçersiz: '" << s << "'\\n";
            }
        }`),
      output: ["Yaş: 27", "Geçersiz: 'on'", "Geçersiz: ''"],
    },
  ],
  "cpp.c11-struct": [
    {
      heading: "Birlikte değişen bilgileri bir arada tutmak",
      paragraphs: [
        "Ürünün adını, fiyatını ve adedini üç ayrı dizide tutarsan birini sıralayıp ötekileri sıralamayı unutabilirsin; o andan sonra fiyatlar yanlış ürüne ait olur. struct bu üç bilgiyi tek nesne yapar ve hep birlikte taşır.",
        "Fonksiyona const Urun& vermek hem kopyalamayı önler hem de fonksiyonun ürünü değiştirmeyeceğini gösterir.",
      ],
      code: kod(`
        #include <iostream>
        #include <string>

        struct Urun {
            std::string ad;
            int fiyat;
            int adet = 1;
        };

        int tutar(const Urun& u) { return u.fiyat * u.adet; }

        int main() {
            Urun sepet[]{{"Kalem", 15, 4}, {"Defter", 60}};
            int toplam = 0;
            for (const Urun& u : sepet) {
                std::cout << u.ad << ": " << tutar(u) << '\\n';
                toplam += tutar(u);
            }
            std::cout << "Toplam: " << toplam << '\\n';
        }`),
      output: ["Kalem: 60", "Defter: 60", "Toplam: 120"],
    },
  ],
  "cpp.c09-const-dogrulugu": [
    {
      heading: "const parametre neyi kabul eder?",
      paragraphs: [
        "const std::string& alan fonksiyon hem değişkeni hem de geçici bir metni kabul eder. const olmayan referans ise yalnız değiştirilebilir bir değişkene bağlanır; “merhaba” gibi hazır bir metin verilince program derlenmez.",
        "Bu yüzden yalnız okuyan parametreye const yazmak, fonksiyonu daha çok yerde kullanılır yapar. Aşağıdaki ikinci çağrı ancak const sayesinde geçerlidir.",
      ],
      code: kod(`
        #include <iostream>
        #include <string>

        std::size_t uzunluk(const std::string& s) { return s.size(); }
        void ekle(std::string& s) { s += "!"; }

        int main() {
            std::string ad = "Deniz";
            ekle(ad);
            std::cout << ad << ' ' << uzunluk(ad) << ' ' << uzunluk("Can") << '\\n';
        }`),
      output: ["Deniz! 6 3"],
    },
  ],
  "cpp.c22-arama": [
    {
      heading: "Bir milyon ögede kaç adım?",
      paragraphs: [
        "İkili arama her adımda kalan aralığı yarıya indirir. Bir milyonu art arda ikiye bölersen yaklaşık 20 adımda tek ögeye inersin. Doğrusal arama en kötü durumda bir milyon ögeye bakar.",
        "Program, verilen boyutta en çok kaç yarılama gerektiğini sayar. Boyut bin katına çıkınca adım sayısı yalnız 10 kadar artar. Veri sıralı değilse ikili arama kullanılamaz; bir kez arayacaksan önce sıralamak çoğunlukla daha pahalıdır.",
      ],
      code: kod(`
        #include <iostream>

        int adim(int n) {
            int s = 0;
            while (n > 0) {
                n /= 2;
                s++;
            }
            return s;
        }

        int main() {
            for (int n : {1'000, 1'000'000}) {
                std::cout << n << " öge: en çok " << adim(n) << " adım\\n";
            }
        }`),
      output: ["1000 öge: en çok 10 adım", "1000000 öge: en çok 20 adım"],
    },
  ],
  "cpp.c12-kapsulleme": [
    {
      heading: "Kuralı tek yerde korumak",
      paragraphs: [
        "Bakiye eksiye düşmemeli. bakiye public olsaydı bu kuralı programın her köşesinde yeniden denetlemek gerekirdi ve bir yerde unutulurdu. private yapınca değiştirmenin tek yolu cek ve yatir olur; kural yalnız orada yazılır.",
        "cek sonucu bool döndürür. Çağıran işlemin gerçekleşip gerçekleşmediğini öğrenir, nesne ise her durumda geçerli kalır.",
      ],
      code: kod(`
        #include <iostream>

        class Hesap {
        public:
            void yatir(int t) {
                if (t > 0) bakiye += t;
            }
            bool cek(int t) {
                if (t <= 0 || t > bakiye) return false;
                bakiye -= t;
                return true;
            }
            int kalan() const { return bakiye; }

        private:
            int bakiye = 0;
        };

        int main() {
            Hesap h;
            h.yatir(100);
            std::cout << h.cek(30) << ' ' << h.cek(500) << ' ' << h.kalan() << '\\n';
        }`),
      output: ["1 0 70"],
    },
  ],
  "cpp.c11-union-variant": [
    {
      heading: "Ayar değeri sayı da olabilir, metin de",
      paragraphs: [
        "Bir ayar dosyasında “boyut” sayı, “tema” metindir. std::variant<int, std::string> bu iki türden tam birini saklar ve hangisinin dolu olduğunu bilir.",
        "std::get_if, istenen tür etkinse adresini, değilse nullptr verir. Yanlış türü std::get ile istemek ise std::bad_variant_access istisnası atar.",
      ],
      code: kod(`
        #include <iostream>
        #include <string>
        #include <variant>

        using Ayar = std::variant<int, std::string>;

        void yaz(const Ayar& a) {
            if (const int* n = std::get_if<int>(&a)) std::cout << "sayı " << *n << '\\n';
            else std::cout << "metin " << std::get<std::string>(a) << '\\n';
        }

        int main() {
            Ayar a = 14;
            yaz(a);
            a = std::string("koyu");
            yaz(a);
        }`),
      output: ["sayı 14", "metin koyu"],
    },
  ],
  "cpp.c14-operator-asiri-yukleme": [
    {
      heading: "Para türü: + ve <<",
      paragraphs: [
        "Lira ile kuruşu toplarken 100 kuruşun 1 liraya dönüşmesi gerekir. Bu kuralı operator+ içine bir kez yazınca a + b her yerde doğru çalışır.",
        "operator<< akışı referansla alır ve yine onu döndürür; std::cout << a << b zinciri bu sayede kurulur. İşlecin anlamı beklenen gibi olmalıdır: + işleci toplama yapmalı, başka bir işi gizlememelidir.",
      ],
      code: kod(`
        #include <iostream>

        struct Para {
            int kurus;
        };

        Para operator+(Para a, Para b) { return {a.kurus + b.kurus}; }

        std::ostream& operator<<(std::ostream& o, Para p) {
            int k = p.kurus % 100;
            return o << p.kurus / 100 << ',' << (k < 10 ? "0" : "") << k << " TL";
        }

        int main() {
            Para a{1275}, b{830};
            std::cout << a << " + " << b << " = " << a + b << '\\n';
        }`),
      output: ["12,75 TL + 8,30 TL = 21,05 TL"],
    },
  ],
  "cpp.c17-iterator": [
    {
      heading: "Aynı kod, farklı kapsayıcı",
      paragraphs: [
        "vector’de indis vardır, list’te yoktur. Iterator ikisinde de aynı biçimde çalışır: begin ile başla, ++ ile ilerle, end’e gelince dur. Kapsayıcıyı değiştirince döngüyü yeniden yazman gerekmez.",
        "std::next(it), it’i değiştirmeden bir sonraki konumu verir. Boş kapsayıcıda begin ile end eşittir; begin’in gösterdiği değeri okumadan önce bunu denetle.",
      ],
      code: kod(`
        #include <iostream>
        #include <iterator>
        #include <list>
        #include <vector>

        template <typename K>
        void yaz(const K& k) {
            for (auto it = k.begin(); it != k.end(); ++it) {
                std::cout << *it << (std::next(it) == k.end() ? "\\n" : ", ");
            }
        }

        int main() {
            yaz(std::vector<int>{1, 2, 3});
            yaz(std::list<int>{7, 8});
        }`),
      output: ["1, 2, 3", "7, 8"],
    },
  ],
  "cpp.c16-map": [
    {
      heading: "Oy saymak ve [] tuzağı",
      paragraphs: [
        "oy[ad]++ satırı, ad ilk kez geldiğinde 0 değerli yeni bir kayıt açar ve onu 1 yapar. Sayım için çok kullanışlıdır.",
        "Aynı davranış okurken sorun çıkarır: yalnız bakmak için oy[“Can”] yazarsan Can listeye 0 oyla eklenir. Var mı diye sormak için contains ya da find kullan. Döngüdeki const auto& k, her kaydı kopyalamadan okur; auto türü derleyiciye buldurur ve C20 modülünde ayrıntılı işlenir.",
      ],
      code: kod(`
        #include <iostream>
        #include <map>
        #include <string>

        int main() {
            std::map<std::string, int> oy;
            for (std::string ad : {"Ece", "Ali", "Ece"}) oy[ad]++;
            std::cout << oy.contains("Can") << ' ' << oy.size() << '\\n';
            std::cout << oy["Can"] << ' ' << oy.size() << '\\n';
            for (const auto& k : oy) std::cout << k.first << ' ' << k.second << '\\n';
        }`),
      output: ["0 2", "0 3", "Ali 1", "Can 0", "Ece 2"],
    },
  ],
};
