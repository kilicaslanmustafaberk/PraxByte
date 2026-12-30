/** Kısa C++ derslerine eklenen üçüncü grup (0.9.4). Çıktılar ek-dogrula.mjs ile WASI derleyicisinde sınanır. */
import { type Ek, kod } from "./tip.ts";

export const EK_3: Record<string, Ek[]> = {
  "cpp.c01-cout": [
    {
      heading: "Virgülden sonra kaç basamak?",
      paragraphs: [
        "std::cout ondalıklı sayıyı kısa yazar: 12.50 ekranda 12.5 olur. Fiyat gibi iki basamak isteyen değerlerde önce std::fixed, sonra std::setprecision(2) gönder. İkisi de sonraki sayılar için geçerli kalır; setprecision için <iomanip> gerekir.",
        "std::setw(8) yalnız sonraki değere sekiz karakterlik yer ayırır ve değeri sağa yaslar. Sütunları alt alta hizalamak için kullanılır. Bunlar yalnız görünümü değiştirir, sayının kendisi aynı kalır.",
      ],
      code: kod(`
        #include <iomanip>
        #include <iostream>

        int main() {
            std::cout << 12.50 << '\\n';
            std::cout << std::fixed << std::setprecision(2);
            std::cout << std::setw(8) << 12.50 << '\\n';
            std::cout << std::setw(8) << 1240.0 << '\\n';
        }`),
      output: ["12.5", "   12.50", " 1240.00"],
    },
  ],
  "cpp.c03-aritmetik": [
    {
      heading: "Karekök, üs ve yuvarlama",
      paragraphs: [
        "C++’ta üs alma işleci yoktur; ^ başka bir iş yapar. std::pow(2, 10) ikinin onuncu kuvvetini, std::sqrt(49.0) karekökü verir. İkisi de <cmath> başlığındadır ve ondalıklı sayı döndürür.",
        "std::round en yakın tam değere, std::floor aşağıya, std::ceil yukarıya yuvarlar. 23 ürün 10’arlı kutulara konacaksa kutu sayısı yukarı yuvarlanır. 23 / 10.0 yazılmasının nedeni, iki tam sayının bölümünde kesrin atılmasıdır.",
      ],
      code: kod(`
        #include <cmath>
        #include <iostream>

        int main() {
            std::cout << std::sqrt(49.0) << ' ' << std::pow(2, 10) << '\\n';
            std::cout << std::round(2.6) << ' ' << std::floor(2.6) << '\\n';
            std::cout << std::ceil(23 / 10.0) << " kutu\\n";
        }`),
      output: ["7 1024", "3 2", "3 kutu"],
    },
  ],
  "cpp.c05-dongu-kaliplari": [
    {
      heading: "Rastgele sayı üretmek",
      paragraphs: [
        "Zar atmak ya da deneme verisi hazırlamak için <random> başlığı kullanılır. std::mt19937 sayı üreten motordur, std::uniform_int_distribution<int> zar(1, 6) ise sayıyı 1 ile 6 arasına eşit olasılıkla dağıtır. zar(motor) her çağrıda yeni bir sayı verir.",
        "Motora verilen başlangıç değerine tohum (seed) denir. Motor aynı tohumla hep aynı sayıları üretir; bu, programı sınarken işe yarar. Dağıtımın bu sayıları zara çevirme yolu ise standartta sabitlenmemiştir; başka bir derleyicide zarlar farklı gelebilir. Her çalıştırmada farklı sayılar için tohumu std::random_device ile al. Parola gibi güvenlik işlerinde mt19937 kullanma.",
      ],
      code: kod(`
        #include <iostream>
        #include <random>

        int main() {
            std::mt19937 motor(2026);
            std::uniform_int_distribution<int> zar(1, 6);
            int disarida = 0;
            for (int i = 0; i < 1000; ++i) {
                int z = zar(motor);
                if (z < 1 || z > 6) ++disarida;
            }
            std::cout << "Aralık dışında: " << disarida << '\\n';
        }`),
      output: ["Aralık dışında: 0"],
    },
  ],
  "cpp.c05-break-continue": [
    {
      heading: "Asal mı? Cevap belli olunca dur",
      paragraphs: [
        "91 sayısının asal olup olmadığı soruluyor. Sıradaki bölen 91’i tam bölerse cevap bellidir: asal değildir. Kalan bölenlere bakmanın anlamı yoktur, break ile çıkılır.",
        "Bulunan bölen döngüden sonra da gerektiği için ayrı bir değişkende tutulur. bolen 0 kaldıysa döngü hiç bölen bulamadan bitmiştir.",
      ],
      code: kod(`
        #include <iostream>

        int main() {
            int sayi = 91;
            int bolen = 0;
            for (int i = 2; i * i <= sayi; i++) {
                if (sayi % i == 0) {
                    bolen = i;
                    break;
                }
            }
            if (bolen == 0) {
                std::cout << "asal\\n";
            } else {
                std::cout << bolen << " x " << sayi / bolen << '\\n';
            }
        }`),
      output: ["7 x 13"],
    },
  ],
  "cpp.c06-cok-boyutlu-diziler": [
    {
      heading: "Sınıf oturma planında boş yer aramak",
      paragraphs: [
        "Her satır bir sırayı, her sütun o sıradaki yeri gösterir. 'X' dolu, '.' boş yerdir. Dış döngü sıraları, iç döngü o sıranın yerlerini gezer.",
        "bos sayacı dış döngünün içinde sıfırlanır; her sıra için yeniden sayılır. Sayacı dışarıda tanımlasaydın ikinci sıranın sonucuna birinci sıranın boş yerleri de eklenirdi.",
      ],
      code: kod(`
        #include <iostream>

        int main() {
            char plan[3][4] = {
                {'X', 'X', '.', 'X'},
                {'.', 'X', '.', '.'},
                {'X', 'X', 'X', 'X'}};
            for (int s = 0; s < 3; s++) {
                int bos = 0;
                for (int y = 0; y < 4; y++) {
                    if (plan[s][y] == '.') {
                        bos++;
                    }
                }
                std::cout << s + 1 << ". sıra: " << bos << " boş\\n";
            }
        }`),
      output: ["1. sıra: 1 boş", "2. sıra: 3 boş", "3. sıra: 0 boş"],
    },
  ],
  "cpp.c06-getline": [
    {
      heading: "Satırı virgülden bölmek",
      paragraphs: [
        "getline’ın üçüncü değeri, okumanın nerede duracağını söyler. Yazmazsan satır sonunda durur; ',' yazarsan her çağrı bir sonraki virgüle kadar olan parçayı verir ve virgülü atar.",
        "std::istringstream (<sstream>), elindeki metni std::cin gibi okunabilir hâle getirir. Böylece önce satırın tamamını alıp sonra parçalarını ayırabilirsin. Boşluklu “Ayşe Koç” tek parça kalır, çünkü ayırıcı boşluk değil virgüldür.",
      ],
      code: kod(`
        #include <iostream>
        #include <sstream>
        #include <string>

        int main() {
            std::string satir = "106,Ayşe Koç,Konya";
            std::istringstream akis(satir);
            std::string parca;
            while (std::getline(akis, parca, ',')) {
                std::cout << '[' << parca << "]\\n";
            }
        }`),
      output: ["[106]", "[Ayşe Koç]", "[Konya]"],
    },
  ],
  "cpp.c07-parametre-donus": [
    {
      heading: "Hesaplamayı yazdırmadan ayırmak",
      paragraphs: [
        "indirimli fonksiyonu sonucu ekrana yazmaz, geri verir. Bu sayede aynı sonuç hem yazdırılır hem de başka bir hesabın girdisi olur: ikinci satırda bir çağrının sonucu ötekine argüman olarak geçiyor.",
        "Önce %20, sonra %10 indirim toplamda %30 etmez. 200 lira önce 160’a, sonra 144’e iner. Fonksiyonu iki kez çağırmak bunu açıkça gösterir.",
      ],
      code: kod(`
        #include <iostream>

        double indirimli(double tutar, double oran) {
            return tutar - tutar * oran / 100;
        }

        int main() {
            std::cout << indirimli(200, 20) << '\\n';
            std::cout << indirimli(indirimli(200, 20), 10) << '\\n';
            std::cout << indirimli(200, 30) << '\\n';
        }`),
      output: ["160", "144", "140"],
    },
  ],
  "cpp.c07-ozyineleme": [
    {
      heading: "Basamakları toplamak",
      paragraphs: [
        "Büyük soruyu aynı türden küçük bir soruya indir: 5283’ün basamak toplamı, 3 ile 528’in basamak toplamının toplamıdır. n % 10 son basamağı, n / 10 kalan sayıyı verir.",
        "Sayı her çağrıda bir basamak kısalır, bu yüzden tek basamağa mutlaka ulaşılır. Temel durum da budur: tek basamaklı sayının toplamı kendisidir.",
      ],
      code: kod(`
        #include <iostream>

        int basamakToplami(int n) {
            if (n < 10) {
                return n;
            }
            return n % 10 + basamakToplami(n / 10);
        }

        int main() {
            std::cout << basamakToplami(5283) << '\\n';
        }`),
      output: ["18"],
    },
  ],
  "cpp.c09-referanslar": [
    {
      heading: "Bir fonksiyondan iki sonuç almak",
      paragraphs: [
        "return tek bir değer verir. 135 dakikanın kaç saat, kaç dakika ettiğini soran çağrı ise iki sonuç ister. Sonuçların yazılacağı değişkenler referansla verilir; fonksiyon doğrudan onlara yazar.",
        "toplam yalnız okunduğu için değerle alınır. Çağrıya bakınca hangi değişkenin değişeceği görünmez: cevir(135, saat, dakika) satırında bunu ancak fonksiyonun başlığı söyler. Bu yüzden parametre adlarını açık seç.",
      ],
      code: kod(`
        #include <iostream>

        void cevir(int toplam, int& saat, int& dakika) {
            saat = toplam / 60;
            dakika = toplam % 60;
        }

        int main() {
            int saat = 0;
            int dakika = 0;
            cevir(135, saat, dakika);
            std::cout << saat << " sa " << dakika << " dk\\n";
        }`),
      output: ["2 sa 15 dk"],
    },
  ],
  "cpp.c12-sinif-nesne": [
    {
      heading: "Her nesnenin kendi verisi vardır",
      paragraphs: [
        "İki sayaç aynı sınıftan üretilir ama adet değerleri ayrıdır. giris.artir() yalnız giris nesnesini değiştirir; cikis bundan etkilenmez.",
        "Fonksiyonun kodu ise bir kez yazılmıştır. Hangi nesnenin adet değerini kullanacağını, noktanın solundaki ad belirler.",
      ],
      code: kod(`
        #include <iostream>

        class Sayac {
        public:
            int adet = 0;
            void artir() { adet++; }
        };

        int main() {
            Sayac giris;
            Sayac cikis;
            giris.artir();
            giris.artir();
            giris.artir();
            cikis.artir();
            std::cout << "içeride " << giris.adet - cikis.adet << " kişi\\n";
        }`),
      output: ["içeride 2 kişi"],
    },
  ],
  "cpp.c13-cok-bicimlilik": [
    {
      heading: "Yeni tür eklenince değişmeyen kod",
      paragraphs: [
        "toplamAlan, dizideki şekillerin dikdörtgen mi kare mi olduğunu bilmez; yalnız alan() sorar. Her nesne kendi hesabıyla cevap verir.",
        "Yarın Ucgen sınıfı eklersen toplamAlan’a dokunman gerekmez. if ile tür soran bir kodda ise her yeni tür için o if’i bulup genişletmen gerekirdi. Çok biçimliliğin asıl kazancı budur.",
      ],
      code: kod(`
        #include <iostream>

        class Sekil {
        public:
            virtual ~Sekil() = default;
            virtual int alan() const = 0;
        };

        class Dikdortgen : public Sekil {
        public:
            Dikdortgen(int e, int b) : en(e), boy(b) {}
            int alan() const override { return en * boy; }
        private:
            int en;
            int boy;
        };

        class Kare : public Sekil {
        public:
            explicit Kare(int k) : kenar(k) {}
            int alan() const override { return kenar * kenar; }
        private:
            int kenar;
        };

        int toplamAlan(const Sekil* const liste[], int adet) {
            int toplam = 0;
            for (int i = 0; i < adet; i++) {
                toplam += liste[i]->alan();
            }
            return toplam;
        }

        int main() {
            Dikdortgen oda(4, 5);
            Kare balkon(3);
            const Sekil* liste[] = {&oda, &balkon};
            std::cout << toplamAlan(liste, 2) << '\\n';
        }`),
      output: ["29"],
    },
  ],
  "cpp.c15-istisnalar": [
    {
      heading: "Bozuk kaydı atlayıp devam etmek",
      paragraphs: [
        "Not listesinde “yok” yazan bir kayıt var. std::stoi bunu sayıya çeviremez ve std::invalid_argument fırlatır. try döngünün içinde olduğu için yalnız o tur kesilir, sıradaki kayıtla devam edilir.",
        "try döngünün dışında olsaydı ilk bozuk kayıtta bütün liste yarım kalırdı. Nereye yazacağına karar verirken “hata olunca hangi iş bırakılsın?” diye sor.",
      ],
      code: kod(`
        #include <iostream>
        #include <stdexcept>
        #include <string>

        int main() {
            const std::string kayitlar[] = {"70", "yok", "85"};
            int toplam = 0;
            int gecerli = 0;
            for (const std::string& k : kayitlar) {
                try {
                    toplam += std::stoi(k);
                    gecerli++;
                } catch (const std::invalid_argument&) {
                    std::cout << "atlandı: " << k << '\\n';
                }
            }
            std::cout << gecerli << " not, toplam " << toplam << '\\n';
        }`),
      output: ["atlandı: yok", "2 not, toplam 155"],
    },
  ],
  "cpp.c16-vector": [
    {
      heading: "Uygun olanları yeni bir listeye toplamak",
      paragraphs: [
        "Bir vector’ü dolaşırken içinden eleman silmek indisleri kaydırır ve bazı elemanların atlanmasına yol açar. Daha sade yol, kalacakları ikinci bir vector’e eklemektir.",
        "Kaç kişinin geçeceğini baştan bilmen gerekmez; gecen her push_back ile büyür. notlar ise olduğu gibi durur, gerekirse başka bir ölçütle yeniden süzersin.",
      ],
      code: kod(`
        #include <iostream>
        #include <vector>

        int main() {
            std::vector<int> notlar = {45, 80, 62, 30, 91};
            std::vector<int> gecen;
            for (int n : notlar) {
                if (n >= 60) {
                    gecen.push_back(n);
                }
            }
            std::cout << gecen.size() << " kişi:";
            for (int n : gecen) {
                std::cout << ' ' << n;
            }
            std::cout << '\\n';
        }`),
      output: ["3 kişi: 80 62 91"],
    },
  ],
  "cpp.c17-algoritmalar": [
    {
      heading: "Sırala, sonra yinelenenleri at",
      paragraphs: [
        "std::unique yalnız yan yana duran eşitleri fark eder. Bu yüzden önce sıralanır; aynı değerler böylece art arda gelir.",
        "unique vektörü kısaltmaz. Farklı değerleri başa toplar ve yeni sonun konumunu verir. O konumdan gerçek sona kadar olan artığı silmek erase’in işidir. İki satır birlikte kullanılır.",
      ],
      code: kod(`
        #include <algorithm>
        #include <iostream>
        #include <vector>

        int main() {
            std::vector<int> v = {30, 10, 30, 20, 10};
            std::sort(v.begin(), v.end());
            auto yeniSon = std::unique(v.begin(), v.end());
            v.erase(yeniSon, v.end());
            for (int x : v) {
                std::cout << x << ' ';
            }
            std::cout << "| " << v.size() << " farklı değer\\n";
        }`),
      output: ["10 20 30 | 3 farklı değer"],
    },
    {
      heading: "Saymak ve en büyüğü bulmak",
      paragraphs: [
        "std::count aranan değerin kaç kez geçtiğini verir. std::max_element ise en büyük değeri değil, onun konumunu verir; değeri okumak için başına * konur.",
        "Konum bilgisi işe yarar: baştan uzaklığı, yani kaçıncı gün olduğunu çıkarma işlemiyle bulursun. Liste boşsa max_element end() döndürür ve * ile okunamaz.",
      ],
      code: kod(`
        #include <algorithm>
        #include <iostream>
        #include <vector>

        int main() {
            std::vector<int> satis = {4, 9, 0, 7, 0};
            auto bosGun = std::count(satis.begin(), satis.end(), 0);
            auto enIyi = std::max_element(satis.begin(), satis.end());
            std::cout << bosGun << " gün satış yok\\n";
            std::cout << enIyi - satis.begin() + 1 << ". gün: " << *enIyi << '\\n';
        }`),
      output: ["2 gün satış yok", "2. gün: 9"],
    },
  ],
  "cpp.c18-fonksiyon-sablonu": [
    {
      heading: "Her türden listeyi yazdıran tek fonksiyon",
      paragraphs: [
        "Şablon parametresi, başka bir türün içinde de geçebilir. const std::vector<T>& yazınca derleyici verilen vektörün eleman türünü bulur: ilk çağrıda T int, ikincisinde std::string olur.",
        "Gövdenin T’den istediği tek şey, std::cout ile yazdırılabilmesidir. Bu koşulu sağlayan her türle çalışır; sağlamayan bir tür verilirse hata derleme sırasında çıkar.",
      ],
      code: kod(`
        #include <iostream>
        #include <string>
        #include <vector>

        template <typename T>
        void yazdir(const std::vector<T>& liste) {
            for (const T& x : liste) {
                std::cout << x << ' ';
            }
            std::cout << "(" << liste.size() << ")\\n";
        }

        int main() {
            std::vector<int> notlar = {70, 85};
            std::vector<std::string> adlar = {"Ece", "Can", "Nur"};
            yazdir(notlar);
            yazdir(adlar);
        }`),
      output: ["70 85 (2)", "Ece Can Nur (3)"],
    },
  ],
  "cpp.c21-karma-tablo": [
    {
      heading: "İlk yinelenen değeri bulmak",
      paragraphs: [
        "Kart numaraları sırayla okunuyor; ikinci kez gelen ilk numara isteniyor. Her yeni numarayı öncekilerin tümüyle karşılaştırmak liste büyüdükçe yavaşlar. std::unordered_set görülenleri tutar ve “bunu gördüm mü?” sorusunu ortalama sabit sürede cevaplar.",
        "Yalnız “var mı?” diye soruyorsan set, anahtarın yanında bir değer de saklayacaksan map kullan. 15 numara da iki kez geçiyor ama sonuçta görünmüyor; döngü ilk yinelenende duruyor.",
      ],
      code: kod(`
        #include <iostream>
        #include <unordered_set>
        #include <vector>

        int main() {
            std::vector<int> kartlar = {42, 15, 7, 42, 15};
            std::unordered_set<int> gorulen;
            for (int k : kartlar) {
                if (gorulen.contains(k)) {
                    std::cout << "ilk yinelenen: " << k << '\\n';
                    break;
                }
                gorulen.insert(k);
            }
        }`),
      output: ["ilk yinelenen: 42"],
    },
  ],
  "cpp.c21-yigin-kuyruk": [
    {
      heading: "Sıradaki müşteriyi çağırmak",
      paragraphs: [
        "Kuyruğu boşaltan döngünün kalıbı hep aynıdır: boş değilse öndekini al, sonra çıkar. pop değer döndürmediği için adı önce front ile okuman gerekir.",
        "Kapanışa kadar yalnız iki kişiye bakılabiliyor. Döngü iki koşula birden bağlı: sırada biri olmalı ve zaman kalmalı. Kuyrukta kalan kişi sayısını size verir.",
      ],
      code: kod(`
        #include <iostream>
        #include <queue>
        #include <string>

        int main() {
            std::queue<std::string> sira;
            sira.push("Nur");
            sira.push("Emre");
            sira.push("Lale");
            int kalanSure = 2;
            while (!sira.empty() && kalanSure > 0) {
                std::cout << "Sıradaki: " << sira.front() << '\\n';
                sira.pop();
                kalanSure--;
            }
            std::cout << sira.size() << " kişi yarına kaldı\\n";
        }`),
      output: ["Sıradaki: Nur", "Sıradaki: Emre", "1 kişi yarına kaldı"],
    },
  ],
};
