import { EK_2 } from "./cpp-2.ts";
import { EK_3 } from "./cpp-3.ts";
import { type Ek, kod } from "./tip.ts";

export const EK: Record<string, Ek[]> = {
  ...EK_2,
  ...EK_3,
  "cpp.c22-siralama": [
    {
      heading: "Karşılaştırmaları saymak",
      paragraphs: [
        "Seçmeli sıralama dizinin ne kadar düzenli olduğuna bakmaz: n öge için her zaman n × (n − 1) / 2 karşılaştırma yapar. Eklemeli sıralama ise yerinde duran ögede hemen durur. Bu yüzden neredeyse sıralı veride çok daha az iş yapar.",
        "Aşağıdaki program sekiz ögeli iki diziyi eklemeli sıralamayla sıralar ve karşılaştırmaları sayar. Seçmeli sıralama ikisinde de 28 karşılaştırma yapardı.",
      ],
      code: kod(`
        #include <iostream>
        #include <vector>

        int ekle(std::vector<int> v) {
            int sayi = 0;
            for (std::size_t i = 1; i < v.size(); i++) {
                int x = v[i];
                std::size_t j = i;
                while (j > 0) {
                    sayi++;
                    if (v[j - 1] <= x) break;
                    v[j] = v[j - 1];
                    j--;
                }
                v[j] = x;
            }
            return sayi;
        }

        int main() {
            std::cout << "Sıralı: " << ekle({1, 2, 3, 4, 5, 6, 7, 8}) << '\\n';
            std::cout << "Ters: " << ekle({8, 7, 6, 5, 4, 3, 2, 1}) << '\\n';
        }`),
      output: ["Sıralı: 7", "Ters: 28"],
    },
    {
      heading: "İki ölçüte göre sıralamak",
      paragraphs: [
        "Gerçek listelerde eşitlik sık görülür. Puanı aynı olan iki öğrencinin hangi sırayla geleceğini sen belirlemezsen std::sort bir söz vermez. Karşılaştırma fonksiyonuna ikinci ölçütü eklemek sonucu kesinleştirir.",
        "Fonksiyon “a, b’den önce mi gelmeli?” sorusunu yanıtlar. Puanlar farklıysa büyük olan, eşitse adı alfabede önce gelen öne geçer.",
      ],
      code: kod(`
        #include <algorithm>
        #include <iostream>
        #include <string>
        #include <vector>

        struct Ogrenci {
            std::string ad;
            int puan;
        };

        int main() {
            std::vector<Ogrenci> l{{"Mert", 80}, {"Ada", 95}, {"Ece", 80}};
            std::sort(l.begin(), l.end(), [](const Ogrenci& a, const Ogrenci& b) {
                if (a.puan != b.puan) return a.puan > b.puan;
                return a.ad < b.ad;
            });
            for (const Ogrenci& o : l) std::cout << o.ad << ' ' << o.puan << '\\n';
        }`),
      output: ["Ada 95", "Ece 80", "Mert 80"],
    },
  ],
  "cpp.c19-raii": [
    {
      heading: "Yıkıcılar hangi sırayla çalışır?",
      paragraphs: [
        "Aynı kapsamdaki nesneler kuruldukları sıranın tersiyle yıkılır. Bunun nedeni bağımlılıktır: sonra kurulan nesne öncekini kullanıyor olabilir, bu yüzden önce o gitmelidir.",
        "Programı okumadan önce çıktıdaki son üç satırı tahmin et. İç kapsamdaki nesne, dıştakilerden önce biter.",
      ],
      code: kod(`
        #include <iostream>
        #include <string>

        class Iz {
        public:
            explicit Iz(std::string a) : ad(a) { std::cout << "+ " << ad << '\\n'; }
            ~Iz() { std::cout << "- " << ad << '\\n'; }
            Iz(const Iz&) = delete;
            Iz& operator=(const Iz&) = delete;

        private:
            std::string ad;
        };

        int main() {
            Iz a("dosya");
            Iz b("kilit");
            {
                Iz c("geçici");
            }
            std::cout << "iş bitti\\n";
        }`),
      output: [
        "+ dosya",
        "+ kilit",
        "+ geçici",
        "- geçici",
        "iş bitti",
        "- kilit",
        "- dosya",
      ],
    },
    {
      heading: "RAII olmadan ne unutulur?",
      paragraphs: [
        "Bir fonksiyonda üç ayrı return varsa kaynağı elle bırakan kod üç yere yazılmalıdır. Sonradan eklenen dördüncü return bunu kolayca atlar. RAII’de bırakma işi yıkıcıdadır; hangi yoldan çıkılırsa çıkılsın çalışır.",
        "Standart kitaplığın çoğu türü bu yöntemi kullanır. Kendi sınıfını yazmadan önce hazır karşılığı olup olmadığına bak:",
      ],
      table: {
        head: ["Kaynak", "Hazır tür", "Yıkıcının yaptığı iş"],
        rows: [
          [
            "Değişen boyutta dizi",
            "std::vector",
            "Ögeleri yıkar, belleği bırakır",
          ],
          ["Tek nesne", "std::unique_ptr", "Nesneyi siler"],
          [
            "Dosya",
            "std::ofstream",
            "Bekleyen yazıyı aktarır, dosyayı kapatır",
          ],
          ["Kilit", "std::lock_guard", "Kilidi açar"],
        ],
      },
    },
  ],
  "cpp.c19-akilli-pointerlar": [
    {
      heading: "Sahipliği bir fonksiyona vermek",
      paragraphs: [
        "Parametresi std::unique_ptr olan fonksiyon, “bu nesnenin sorumluluğunu bana ver” der. Çağıran bunu std::move ile açıkça kabul eder. Devirden sonra çağıranın işaretçisi boştur; onu kullanmadan önce denetlemek gerekir.",
        "Fonksiyon nesneye yalnız bakacaksa sahipliği istememelidir. O durumda parametre const Belge& olur ve çağıran *p yazar.",
      ],
      code: kod(`
        #include <iostream>
        #include <memory>
        #include <string>
        #include <utility>

        struct Belge {
            std::string ad;
        };

        void bak(const Belge& b) { std::cout << "Bakıldı: " << b.ad << '\\n'; }

        void arsivle(std::unique_ptr<Belge> b) {
            std::cout << "Arşivlendi: " << b->ad << '\\n';
        }

        int main() {
            auto p = std::make_unique<Belge>();
            p->ad = "Fatura";
            bak(*p);
            arsivle(std::move(p));
            std::cout << (p ? "Hâlâ bende" : "Artık boş") << '\\n';
        }`),
      output: ["Bakıldı: Fatura", "Arşivlendi: Fatura", "Artık boş"],
    },
    {
      heading: "Hangisini seçmeli?",
      paragraphs: [
        "Sorulacak ilk soru “bu nesneyi kim silecek?” olmalıdır. Çoğu programda cevap tektir ve unique_ptr yeter. Emin olamadığın için shared_ptr seçmek, nesnenin ne zaman yok olacağını belirsizleştirir.",
      ],
      table: {
        head: ["Durum", "Seçim"],
        rows: [
          [
            "Nesne yalnız bu kapsamda yaşayacak",
            "İşaretçi kullanma, yerel nesne yaz",
          ],
          ["Tek sahip var, sahiplik devredilebilir", "std::unique_ptr"],
          ["Son kullananın silmesi gereken ortak nesne", "std::shared_ptr"],
          ["Ortak nesneyi yaşatmadan izlemek", "std::weak_ptr"],
          ["Yalnız kullanmak, silmemek", "Referans ya da ham işaretçi"],
        ],
      },
    },
  ],
  "cpp.c18-sinif-sablonu": [
    {
      heading: "Tür ve sayı alan bir şablon yazmak",
      paragraphs: [
        "Bir ölçüm ekranı yalnız son birkaç değeri göstersin. Kaç değer saklanacağı derlenirken belli olduğu için N şablon parametresi olabilir. Böylece aynı sınıf sıcaklıkta double, adım sayısında int ile kullanılır.",
        "Yeni değer, en eskinin yerine yazılır. sira % N işlemi konumu 0 ile N − 1 arasında döndürür. Dört değer eklendiğinde ilk değer artık toplama girmez.",
      ],
      code: kod(`
        #include <array>
        #include <iostream>

        template <typename T, int N>
        class SonDegerler {
        public:
            void ekle(T x) {
                veri[sira % N] = x;
                sira++;
            }
            T toplam() const {
                T t{};
                for (const T& x : veri) t += x;
                return t;
            }

        private:
            std::array<T, N> veri{};
            int sira = 0;
        };

        int main() {
            SonDegerler<int, 3> adim;
            for (int x : {100, 20, 30, 40}) adim.ekle(x);
            SonDegerler<double, 2> derece;
            derece.ekle(1.5);
            derece.ekle(2.0);
            std::cout << adim.toplam() << ' ' << derece.toplam() << '\\n';
        }`),
      output: ["90 3.5"],
    },
  ],
  "cpp.c16-array-deque-list": [
    {
      heading: "Son üç işlemi saklamak",
      paragraphs: [
        "Bir uygulamada “son kullanılanlar” listesi tutulacak. Yeni kayıt sona eklenir, sınır aşılınca en eskisi baştan silinir. vector ile baştan silmek kalan bütün ögeleri bir yer kaydırır; deque iki uçta da hızlıdır.",
      ],
      code: kod(`
        #include <deque>
        #include <iostream>
        #include <string>

        int main() {
            std::deque<std::string> son;
            for (std::string x : {"aç", "kaydet", "yazdır", "kapat"}) {
                son.push_back(x);
                if (son.size() > 3) son.pop_front();
            }
            for (const std::string& x : son) std::cout << x << '\\n';
        }`),
      output: ["kaydet", "yazdır", "kapat"],
    },
    {
      heading: "Dolaşırken silmek",
      paragraphs: [
        "erase, silinen ögenin iterator’ını geçersiz kılar. Döngü o iterator’ı artırırsa davranış tanımsızdır. Doğru yol, erase’in döndürdüğü iterator’ı kullanmaktır: o, silinenden sonraki ögeyi gösterir.",
        "Bu yüzden artırma for satırına değil, yalnız silme yapılmayan dala yazılır. auto, it değişkeninin uzun iterator türünü derleyiciye buldurur.",
      ],
      code: kod(`
        #include <iostream>
        #include <list>

        int main() {
            std::list<int> stok{4, 0, 7, 0, 0, 2};
            for (auto it = stok.begin(); it != stok.end();) {
                if (*it == 0) it = stok.erase(it);
                else ++it;
            }
            for (int x : stok) std::cout << x << ' ';
            std::cout << '\\n';
        }`),
      output: ["4 7 2 "],
    },
  ],
  "cpp.c18-concepts": [
    {
      heading: "Kısıta göre doğru sürümü seçtirmek",
      paragraphs: [
        "Aynı adlı iki şablonun kısıtları farklıysa derleyici, çağrıdaki türe uyanı seçer. Tamsayı ile ondalıklı sayıyı farklı yazdırmak için if zinciri kurmak gerekmez.",
        "yaz(true) çağrısı da tamsayı sürümüne gider, çünkü bool std::integral’ı sağlar. bool için ayrı bir davranış istiyorsan bunu ayrıca yazmalısın. Metin verilirse iki kısıt da sağlanmaz; derleyici hatayı çağrı satırında, sağlanmayan kısıtın adıyla bildirir.",
      ],
      code: kod(`
        #include <concepts>
        #include <iostream>

        template <std::integral T>
        void yaz(T x) {
            std::cout << "tam: " << +x << '\\n';
        }

        template <std::floating_point T>
        void yaz(T x) {
            std::cout << "ondalıklı: " << x << '\\n';
        }

        int main() {
            yaz(42);
            yaz(2.5);
            yaz(true);
        }`),
      output: ["tam: 42", "ondalıklı: 2.5", "tam: 1"],
    },
  ],
  "cpp.c16-set": [
    {
      heading: "Yinelenen numarayı yakalamak",
      paragraphs: [
        "insert bir çift döndürür: ikinci değer, ögenin gerçekten eklenip eklenmediğini söyler. Böylece önce contains ile aramaya, sonra eklemeye gerek kalmaz; tek arama ikisini de yapar.",
      ],
      code: kod(`
        #include <iostream>
        #include <set>

        int main() {
            std::set<int> gorulen;
            for (int no : {104, 101, 104, 107, 101}) {
                if (!gorulen.insert(no).second) std::cout << "Yinelendi: " << no << '\\n';
            }
            std::cout << "Farklı: " << gorulen.size() << '\\n';
        }`),
      output: ["Yinelendi: 104", "Yinelendi: 101", "Farklı: 3"],
    },
    {
      heading: "Parantezleri eşleştirmek",
      paragraphs: [
        "Kod düzenleyicileri kapanmamış parantezi yığınla bulur. Açılan parantez yığına konur. Kapanan parantez gelince üstteki, onun eşi olmalıdır. Sonda yığın boş değilse kapanmamış parantez kalmıştır.",
        "Yalnız sayıları karşılaştırmak yetmez: “([)]” metninde her türden ikişer tane vardır, ama sıraları yanlıştır.",
      ],
      code: kod(`
        #include <iostream>
        #include <stack>
        #include <string>

        bool dengeli(const std::string& s) {
            std::stack<char> y;
            for (char c : s) {
                if (c == '(') y.push(')');
                else if (c == '[') y.push(']');
                else if (c == ')' || c == ']') {
                    if (y.empty() || y.top() != c) return false;
                    y.pop();
                }
            }
            return y.empty();
        }

        int main() {
            for (std::string s : {"(a[1])", "([)]", "(("})
                std::cout << s << ' ' << (dengeli(s) ? "doğru" : "yanlış") << '\\n';
        }`),
      output: ["(a[1]) doğru", "([)] yanlış", "(( yanlış"],
    },
  ],
  "cpp.c13-soyut-sinif": [
    {
      heading: "Yeni tür eklenince değişmeyen kod",
      paragraphs: [
        "Bir mağaza müşteriye e-posta ve SMS gönderiyor. duyur fonksiyonu yalnız Bildirim arayüzünü tanır; hangi kanalın kullanıldığını bilmez. Yarın uygulama içi bildirim eklenirse yeni bir sınıf yazılır, duyur aynı kalır.",
        "Sanal yıkıcıya dikkat et. Nesne ileride taban sınıf işaretçisiyle silinirse türetilmiş sınıfın yıkıcısı da ancak bu sayede çalışır.",
      ],
      code: kod(`
        #include <iostream>
        #include <string>

        class Bildirim {
        public:
            virtual ~Bildirim() = default;
            virtual void gonder(const std::string& m) const = 0;
        };

        class Eposta : public Bildirim {
        public:
            void gonder(const std::string& m) const override {
                std::cout << "E-posta: " << m << '\\n';
            }
        };

        class Sms : public Bildirim {
        public:
            void gonder(const std::string& m) const override {
                std::cout << "SMS: " << m.substr(0, 11) << '\\n';
            }
        };

        void duyur(const Bildirim& kanal, const std::string& m) {
            kanal.gonder(m);
        }

        int main() {
            Eposta e;
            Sms s;
            duyur(e, "Kargon yola çıktı");
            duyur(s, "Kargon yola çıktı");
        }`),
      output: ["E-posta: Kargon yola çıktı", "SMS: Kargon yola"],
    },
  ],
  "cpp.c12-statik-uyeler": [
    {
      heading: "Açık bağlantıları saymak",
      paragraphs: [
        "Kurucu sayacı artırır, yıkıcı azaltır. Sayaç static olduğu için bütün nesneler aynı sayıyı görür. İç kapsam bitince oradaki nesne yıkılır ve sayı kendiliğinden düşer.",
        "Nesne kopyalanırsa kopyanın kurucusu bu sayacı artırmaz, ama yıkıcısı azaltır; sayı bozulur. Bu yüzden kopyalama burada kapatılmıştır.",
      ],
      code: kod(`
        #include <iostream>

        class Baglanti {
        public:
            Baglanti() { acik++; }
            ~Baglanti() { acik--; }
            Baglanti(const Baglanti&) = delete;
            Baglanti& operator=(const Baglanti&) = delete;
            static int sayi() { return acik; }

        private:
            inline static int acik = 0;
        };

        int main() {
            std::cout << Baglanti::sayi() << '\\n';
            Baglanti a;
            {
                Baglanti b, c;
                std::cout << Baglanti::sayi() << '\\n';
            }
            std::cout << Baglanti::sayi() << '\\n';
        }`),
      output: ["0", "3", "1"],
    },
  ],
  "cpp.c17-ranges": [
    {
      heading: "Bir raporu zincirle kurmak",
      paragraphs: [
        "“100 liranın üstündeki ilk iki siparişin yüzde 10 indirimli tutarı” cümlesini zincirde aynı sırayla okuyabilirsin: süz, ilk ikisini al, dönüştür.",
        "Sıra önemlidir. take(2) süzmeden önce yazılsaydı yalnız 80 ve 250’ye bakılır, 100’ü geçen tek sipariş kalırdı. siparis dizisi değişmez; görünüm her değeri istendiği anda hesaplar.",
      ],
      code: kod(`
        #include <iostream>
        #include <ranges>
        #include <vector>

        int main() {
            std::vector<int> siparis{80, 250, 40, 120, 300};
            auto rapor = siparis
                | std::views::filter([](int t) { return t > 100; })
                | std::views::take(2)
                | std::views::transform([](int t) { return t * 90 / 100; });
            for (int t : rapor) std::cout << t << '\\n';
            std::cout << "Asıl veri: " << siparis[1] << '\\n';
        }`),
      output: ["225", "108", "Asıl veri: 250"],
    },
  ],
  "cpp.c11-enum": [
    {
      heading: "Durumlar arasında geçiş",
      paragraphs: [
        "Trafik ışığı belirli bir sırayla değişir. enum class yalnız bu üç durumu tanımladığı için “4 numaralı ışık” gibi anlamsız bir değer yanlışlıkla yazılamaz.",
        "switch içinde bilerek default yok. Böylece ileride dördüncü bir durum eklenirse derleyici, uyarılar açıkken unutulan durumu gösterebilir. Son satırdaki return, bütün yolların bir değer döndürmesi içindir.",
      ],
      code: kod(`
        #include <iostream>

        enum class Isik { kirmizi, yesil, sari };

        Isik sonraki(Isik i) {
            switch (i) {
                case Isik::kirmizi: return Isik::yesil;
                case Isik::yesil: return Isik::sari;
                case Isik::sari: return Isik::kirmizi;
            }
            return Isik::kirmizi;
        }

        const char* ad(Isik i) {
            switch (i) {
                case Isik::kirmizi: return "Dur";
                case Isik::yesil: return "Geç";
                case Isik::sari: return "Hazırlan";
            }
            return "?";
        }

        int main() {
            Isik i = Isik::kirmizi;
            for (int k = 0; k < 4; k++) {
                std::cout << ad(i) << '\\n';
                i = sonraki(i);
            }
        }`),
      output: ["Dur", "Geç", "Hazırlan", "Dur"],
    },
  ],
  "cpp.c20-auto": [
    {
      heading: "Döngüde auto, auto& ve const auto&",
      paragraphs: [
        "auto türü bulur, ama referansı kendiliğinden eklemez. for (auto x : v) her ögenin kopyasını alır; kopyayı değiştirmek listeyi etkilemez. Ögenin kendisini değiştirmek için auto& yazılır.",
        "Yalnız okuyacaksan const auto& iyi bir alışkanlıktır: kopya oluşmaz ve yanlışlıkla değiştirme derlenmez. int gibi küçük türlerde düz auto da uygundur.",
      ],
      code: kod(`
        #include <iostream>
        #include <vector>

        int main() {
            std::vector<int> fiyat{10, 20};
            for (auto x : fiyat) x += 5;
            std::cout << fiyat[0] << ' ' << fiyat[1] << '\\n';
            for (auto& x : fiyat) x += 5;
            std::cout << fiyat[0] << ' ' << fiyat[1] << '\\n';
        }`),
      output: ["10 20", "15 25"],
    },
  ],
};
