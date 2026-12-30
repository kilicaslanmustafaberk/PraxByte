/** C++ uygulamalı çalışmaları, yedinci bölüm (0.9.4): karşılaştırma, şablon, RAII ve ağaç. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_7: Uygulama[] = [
  {
    id: "cpp.uygulama.surum",
    ad: "Güncelleme var mı?",
    sure: "25–35 dakika",
    senaryo:
      "Bir program, kurulu sürümle yayımdaki sürümü karşılaştırıp güncelleme gerekip gerekmediğini söyleyecek. Sürümler 1.9.0 gibi üç sayıdan oluşuyor. Metin olarak karşılaştırınca 1.10.0, 1.9.0’dan küçük çıkıyor; doğru karşılaştırmayı yaz.",
    hedefler: [
      "Metni üç sayıya güvenle ayırmak",
      "Üyeleri sırayla karşılaştıran <=> üretmek",
      "Bozuk girişi karşılaştırmadan önce reddetmek",
    ],
    dersler: [
      ["cpp.c11-struct", "struct"],
      ["cpp.c14-operator-asiri-yukleme", "Operatör aşırı yükleme"],
      ["cpp.c14-karsilastirma-uzay-gemisi", "Karşılaştırma ve <=> (C++20)"],
    ],
    ornekler: [
      {
        ad: "İki basamaklı sürüm",
        giris: "1.9.0 1.10.0",
        cikis: "Güncelleme var",
      },
      { ad: "Aynı sürüm", giris: "2.0.3 2.0.3", cikis: "Güncel" },
      { ad: "Eksik sayı", giris: "2.0 2.0.3", cikis: "Sürüm okunamadı" },
    ],
    adimlar: [
      {
        ad: "Sorunu gör",
        gorev:
          "“1.10.0” ile “1.9.0” metinlerini soldan sağa karakter karakter karşılaştır. İlk fark nerede ve neden yanlış sonuç veriyor?",
        ipuclari: ["Üçüncü karakterde '1' ile '9' karşılaşır."],
      },
      {
        ad: "Sürümü yapıya koy",
        gorev: "Ana, ara ve yama sayılarını tutan Surum yapısını yaz.",
        ipuclari: [
          "Üyeleri önem sırasıyla yaz; karşılaştırma bu sırayı izler.",
        ],
      },
      {
        ad: "Karşılaştırmayı üret",
        gorev:
          "Derleyiciden bütün karşılaştırma işleçlerini üretmesini iste ve iki sürümü < ile dene.",
        ipuclari: [
          "auto operator<=>(const Surum&) const = default; satırı yeterlidir.",
          "<compare> başlığını ekle.",
        ],
      },
      {
        ad: "Girişi oku",
        gorev:
          "Sayı, nokta, sayı, nokta, sayı düzenini denetleyen bir okuma fonksiyonu yaz.",
        ipuclari: [
          "Noktaları char değişkenlere oku ve gerçekten nokta olduklarını denetle.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <compare>
#include <iostream>
#include <string>

struct Surum {
    int ana = 0;
    int ara = 0;
    int yama = 0;
    // karşılaştırma
};

// bool oku(std::istream& giris, Surum& s)

int main() {
    // kurulu ve yayımdaki sürümü oku, karşılaştır, sonucu yazdır
}`),
    hatalar: [
      {
        hata: "Sürümleri std::string olarak karşılaştırmak",
        neden:
          "Metin karşılaştırması rakamların sayı değerini bilmez: '1' < '9' olduğu için 1.10.0 eski sanılır.",
      },
      {
        hata: "a.ana < b.ana || a.ara < b.ara || a.yama < b.yama yazmak",
        neden:
          "2.0.0 ile 1.5.0 karşılaşınca ana sayı büyük olduğu hâlde ara sayı küçük diye “güncelleme var” der. Sonraki sayıya yalnız öncekiler eşitse bakılır.",
      },
      {
        hata: "Üyeleri yama, ara, ana sırasıyla yazmak",
        neden:
          "= default karşılaştırması üyelerin yazılış sırasını izler. En önemli sayı en üstte olmalıdır.",
      },
    ],
    sinirlar: [
      "Kurulu sürüm yayımdakinden yeniyse (deneme sürümü gibi) bunu ayrıca söyle.",
      "1.2.3-beta gibi ekler bu çalışmanın dışındadır.",
    ],
    cozum: kod(String.raw`
#include <compare>
#include <iostream>
#include <string>

struct Surum {
    int ana = 0;
    int ara = 0;
    int yama = 0;
    auto operator<=>(const Surum&) const = default;
};

bool oku(std::istream& giris, Surum& s) {
    char n1 = ' ', n2 = ' ';
    return giris >> s.ana >> n1 >> s.ara >> n2 >> s.yama
        && n1 == '.' && n2 == '.';
}

int main() {
    Surum kurulu, yayimdaki;
    if (!oku(std::cin, kurulu) || !oku(std::cin, yayimdaki)) {
        std::cout << "Sürüm okunamadı\n";
        return 0;
    }
    if (kurulu < yayimdaki) std::cout << "Güncelleme var\n";
    else if (kurulu == yayimdaki) std::cout << "Güncel\n";
    else std::cout << "Kurulu sürüm daha yeni\n";
}`),
    alternatif: {
      ad: "Yalnız < işlecini elle yazmak",
      kod: kod(String.raw`
#include <iostream>
#include <string>

struct Surum {
    int ana = 0;
    int ara = 0;
    int yama = 0;
};

bool operator<(const Surum& a, const Surum& b) {
    if (a.ana != b.ana) return a.ana < b.ana;
    if (a.ara != b.ara) return a.ara < b.ara;
    return a.yama < b.yama;
}

bool oku(std::istream& giris, Surum& s) {
    char n1 = ' ', n2 = ' ';
    return giris >> s.ana >> n1 >> s.ara >> n2 >> s.yama
        && n1 == '.' && n2 == '.';
}

int main() {
    Surum kurulu, yayimdaki;
    if (!oku(std::cin, kurulu) || !oku(std::cin, yayimdaki)) {
        std::cout << "Sürüm okunamadı\n";
        return 0;
    }
    if (kurulu < yayimdaki) std::cout << "Güncelleme var\n";
    else if (yayimdaki < kurulu) std::cout << "Kurulu sürüm daha yeni\n";
    else std::cout << "Güncel\n";
}`),
      fark: "C++20 öncesi derleyicilerde de çalışır ve sıralamanın nasıl yapıldığını açıkça gösterir. Yeni üye eklenince bu fonksiyonu da elle güncellemek gerekir; = default bunu kendisi yapar.",
    },
    oz: [
      "2.0.0 ile 1.5.0 için hangi üyede karar verildiğini söyleyebiliyorum.",
      "== işlecini ayrıca yazmadan nasıl kullanabildiğimi biliyorum.",
      "Bozuk girişte karşılaştırma yapılmadığını denedim.",
    ],
  },
  {
    id: "cpp.uygulama.son-bakilanlar",
    ad: "Son bakılan ürünler",
    sure: "35–45 dakika",
    senaryo:
      "Mağaza uygulaması son bakılan birkaç ürünü gösteriyor. Yeni bakılan başa gelir. Aynı ürüne yeniden bakılınca listede iki kez görünmez, yalnız öne taşınır. Bu listeyi başka türlerle de kullanabileceğin bir sınıf olarak yaz.",
    hedefler: [
      "Türden bağımsız bir sınıf şablonu yazmak",
      "Sınırı ve yinelenmeme kuralını sınıfın içinde korumak",
      "Şablonun türden ne beklediğini concept ile söylemek",
    ],
    dersler: [
      ["cpp.c17-iterator", "Iterator"],
      ["cpp.c16-array-deque-list", "array, deque ve list"],
      ["cpp.c18-sinif-sablonu", "Sınıf şablonları"],
      ["cpp.c18-concepts", "Concepts (C++20)"],
    ],
    ornekler: [
      {
        ad: "Sınır üç",
        giris: "3 elma armut elma muz kiraz",
        cikis: "kiraz muz elma",
      },
      { ad: "Az ürün", giris: "5 elma armut", cikis: "armut elma" },
      { ad: "Geçersiz sınır", giris: "0 elma", cikis: "Sınır en az 1 olmalı" },
    ],
    adimlar: [
      {
        ad: "Kuralı elle izle",
        gorev:
          "Birinci örneği her üründen sonra listeyi yazarak izle. Hangi adımda bir ürün listeden düşüyor?",
        ipuclari: ["armut, kiraz gelince dördüncü olur ve çıkar."],
      },
      {
        ad: "Önce tek türle yaz",
        gorev:
          "Sınıfı std::string için yaz: ekle fonksiyonu varsa eskisini silsin, başa eklesin, sınırı aşanı sondan atsın.",
        ipuclari: [
          "Baştan ekleme ve sondan silme için std::deque uygundur.",
          "Silme işlemini eklemeden önce yap.",
        ],
      },
      {
        ad: "Şablona çevir",
        gorev:
          "std::string yazan yerleri T yap ve int ile de derlendiğini dene.",
        ipuclari: [
          "Aramak için == gerekir; bunu std::equality_comparable ile şart koş.",
        ],
      },
      {
        ad: "Girdiyi bağla",
        gorev:
          "Sınırı ve ürünleri oku, son listeyi aralarında boşlukla yazdır.",
        ipuclari: ["Sınır 1’den küçükse nesneyi hiç oluşturma."],
      },
    ],
    baslangic: kod(String.raw`
#include <concepts>
#include <cstddef>
#include <deque>
#include <iostream>
#include <string>

// template <std::equality_comparable T>
// class SonBakilanlar { ... };

int main() {
    int sinir = 0;
    std::cin >> sinir;
    // ürünleri oku, ekle ve listeyi yazdır
}`),
    hatalar: [
      {
        hata: "Önce ekleyip sonra eskisini aramak",
        neden:
          "Arama başa yeni eklenen ürünü bulur ve onu siler; eski kopya yerinde kalır.",
      },
      {
        hata: "Listeyi dışarıya değiştirilebilir referansla vermek",
        neden:
          "Dışarıdan aynı ürün iki kez eklenebilir ya da sınır aşılabilir. const referans ver.",
      },
      {
        hata: "Şablon sınıfın gövdesini .cpp dosyasına koymak",
        neden:
          "Derleyici, kullanıldığı yerde gövdeyi görmek zorundadır. Aksi hâlde bağlama hatası alırsın; gövdeyi başlık dosyasında tut.",
      },
    ],
    sinirlar: [
      "Sınır 1 ise yalnız son bakılan ürün kalır.",
      "Hiç ürün yoksa boş satır yazılır.",
      "Baştaki ürüne yeniden bakmak listeyi değiştirmez.",
    ],
    cozum: kod(String.raw`
#include <concepts>
#include <cstddef>
#include <deque>
#include <iostream>
#include <string>

template <std::equality_comparable T>
class SonBakilanlar {
public:
    explicit SonBakilanlar(std::size_t sinir) : sinir_(sinir) {}

    void ekle(const T& oge) {
        for (auto it = ogeler_.begin(); it != ogeler_.end(); ++it) {
            if (*it == oge) {
                ogeler_.erase(it);
                break;
            }
        }
        ogeler_.push_front(oge);
        if (ogeler_.size() > sinir_) ogeler_.pop_back();
    }

    const std::deque<T>& ogeler() const { return ogeler_; }

private:
    std::size_t sinir_;
    std::deque<T> ogeler_;
};

int main() {
    int sinir = 0;
    if (!(std::cin >> sinir) || sinir < 1) {
        std::cout << "Sınır en az 1 olmalı\n";
        return 0;
    }
    SonBakilanlar<std::string> son(static_cast<std::size_t>(sinir));
    std::string urun;
    while (std::cin >> urun) son.ekle(urun);

    const char* ara = "";
    for (const auto& u : son.ogeler()) {
        std::cout << ara << u;
        ara = " ";
    }
    std::cout << '\n';
}`),
    alternatif: {
      ad: "std::list ile, aramayı kitaplığa bırakmak",
      kod: kod(String.raw`
#include <cstddef>
#include <iostream>
#include <list>
#include <string>

template <typename T>
class SonBakilanlar {
public:
    explicit SonBakilanlar(std::size_t sinir) : sinir_(sinir) {}

    void ekle(const T& oge) {
        ogeler_.remove(oge);
        ogeler_.push_front(oge);
        if (ogeler_.size() > sinir_) ogeler_.pop_back();
    }

    const std::list<T>& ogeler() const { return ogeler_; }

private:
    std::size_t sinir_;
    std::list<T> ogeler_;
};

int main() {
    int sinir = 0;
    if (!(std::cin >> sinir) || sinir < 1) {
        std::cout << "Sınır en az 1 olmalı\n";
        return 0;
    }
    SonBakilanlar<std::string> son(static_cast<std::size_t>(sinir));
    std::string urun;
    while (std::cin >> urun) son.ekle(urun);

    const char* ara = "";
    for (const auto& u : son.ogeler()) {
        std::cout << ara << u;
        ara = " ";
    }
    std::cout << '\n';
}`),
      fark: "list’in remove fonksiyonu eşit öğeleri siler; kod kısalır. Her öğe bellekte ayrı düğümdür, bu yüzden uzun listede gezinmek deque’den yavaştır. Birkaç ürünlük listede fark hissedilmez. concept olmadığı için == bulunmayan bir türde hata iletisi daha uzun ve karışık olur.",
    },
    oz: [
      "Sınıfı SonBakilanlar<int> ile denedim.",
      "Silme ile eklemenin sırasını değiştirince ne olduğunu gördüm.",
      "Sınır kuralının neden main’de değil sınıfta olduğunu açıklayabiliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.acik-ocak",
    ad: "Açık unutulan ocak",
    sure: "25–35 dakika",
    senaryo:
      "Mutfak programında ocak açılıyor, iş bitince kapatılıyor. Yumurta yoksa fonksiyon erken dönüyor ve ocak açık kalıyor. Kapatma işini, fonksiyondan hangi yolla çıkılırsa çıkılsın yapılacak biçimde yaz.",
    hedefler: [
      "Açma ile kapatmayı bir nesnenin ömrüne bağlamak",
      "Erken dönüşte de temizliğin yapıldığını görmek",
      "Yok edilme sırasını tahmin etmek",
    ],
    dersler: [
      ["cpp.c07-kapsam-yasam-suresi", "Kapsam ve yaşam süresi"],
      ["cpp.c12-constructor-destructor", "Constructor ve destructor"],
      ["cpp.c19-raii", "RAII"],
    ],
    ornekler: [
      {
        ad: "Her şey yolunda",
        giris: "2 6",
        cikis:
          "Ocak açıldı\nZamanlayıcı açıldı\n2 yumurta pişti\nZamanlayıcı kapandı\nOcak kapandı",
      },
      {
        ad: "Yumurta yok",
        giris: "0 6",
        cikis: "Ocak açıldı\nYumurta yok\nOcak kapandı",
      },
      {
        ad: "Süre kısa",
        giris: "3 2",
        cikis:
          "Ocak açıldı\nZamanlayıcı açıldı\nAz pişti\nZamanlayıcı kapandı\nOcak kapandı",
      },
    ],
    adimlar: [
      {
        ad: "Hatayı gör",
        gorev:
          "Başlangıç kodunu 0 6 ile çalıştır. Hangi satır hiç yürütülmüyor ve neden?",
        ipuclari: ["return, altındaki bütün satırları atlar."],
      },
      {
        ad: "Kapatmayı nesneye ver",
        gorev:
          "Kurucusu “açıldı”, yıkıcısı “kapandı” yazan bir Cihaz sınıfı yaz ve ocağı onunla aç.",
        ipuclari: [
          "Yıkıcı, nesne kapsamdan çıkarken kendiliğinden çalışır.",
          "Kopyalamayı = delete ile kapat; yoksa aynı ocak iki kez kapatılabilir.",
        ],
      },
      {
        ad: "İkinci cihazı ekle",
        gorev:
          "Zamanlayıcıyı da aynı sınıfla aç. Kapanma sırasını çalıştırmadan önce yaz.",
        ipuclari: ["Yerel nesneler oluşturulma sırasının tersiyle yok edilir."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <string>

void pisir(int yumurta, int dakika) {
    std::cout << "Ocak açıldı\n";
    if (yumurta == 0) {
        std::cout << "Yumurta yok\n";
        return;
    }
    // zamanlayıcı ve 3 dakika denetimi
    std::cout << "Ocak kapandı\n";
}

int main() {
    int yumurta = 0, dakika = 0;
    std::cin >> yumurta >> dakika;
    pisir(yumurta, dakika);
}`),
    hatalar: [
      {
        hata: "Her return’den önce kapatma satırını yinelemek",
        neden:
          "Bugün çalışır. Yarın eklenen yeni bir return ya da fırlatılan bir istisna kapatmayı yine atlar.",
      },
      {
        hata: 'Nesneye ad vermeden Cihaz("Ocak"); yazmak',
        neden:
          "Adsız geçici nesne satırın sonunda yok edilir: ocak açılır açılmaz kapanır. Değişken adı ver.",
      },
      {
        hata: "Nesneyi new ile oluşturup delete’i unutmak",
        neden:
          "Yıkıcı yalnız nesne yok edilince çalışır. new ile oluşturulan nesne kendiliğinden yok edilmez; yerel değişken kullan.",
      },
    ],
    sinirlar: [
      "Yumurta yoksa zamanlayıcı hiç açılmaz, bu yüzden kapanma iletisi de çıkmaz.",
      "3 dakikadan kısa sürede “Az pişti” yazılır ve iki cihaz da kapanır.",
      "Yıkıcı, programın zorla sonlandırılmasında (std::exit, elektrik kesilmesi) çalışmayabilir.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <string>

class Cihaz {
public:
    explicit Cihaz(const std::string& ad) : ad_(ad) {
        std::cout << ad_ << " açıldı\n";
    }
    ~Cihaz() { std::cout << ad_ << " kapandı\n"; }

    Cihaz(const Cihaz&) = delete;
    Cihaz& operator=(const Cihaz&) = delete;

private:
    std::string ad_;
};

void pisir(int yumurta, int dakika) {
    Cihaz ocak("Ocak");
    if (yumurta == 0) {
        std::cout << "Yumurta yok\n";
        return;
    }
    Cihaz zamanlayici("Zamanlayıcı");
    if (dakika < 3) {
        std::cout << "Az pişti\n";
        return;
    }
    std::cout << yumurta << " yumurta pişti\n";
}

int main() {
    int yumurta = 0, dakika = 0;
    std::cin >> yumurta >> dakika;
    pisir(yumurta, dakika);
}`),
    alternatif: {
      ad: "Çıkışta çalışacak işi lambda ile vermek",
      kod: kod(String.raw`
#include <functional>
#include <iostream>

class Sonunda {
public:
    explicit Sonunda(std::function<void()> is) : is_(is) {}
    ~Sonunda() { is_(); }

    Sonunda(const Sonunda&) = delete;
    Sonunda& operator=(const Sonunda&) = delete;

private:
    std::function<void()> is_;
};

void pisir(int yumurta, int dakika) {
    std::cout << "Ocak açıldı\n";
    Sonunda ocak([] { std::cout << "Ocak kapandı\n"; });
    if (yumurta == 0) {
        std::cout << "Yumurta yok\n";
        return;
    }
    std::cout << "Zamanlayıcı açıldı\n";
    Sonunda zamanlayici([] { std::cout << "Zamanlayıcı kapandı\n"; });
    if (dakika < 3) {
        std::cout << "Az pişti\n";
        return;
    }
    std::cout << yumurta << " yumurta pişti\n";
}

int main() {
    int yumurta = 0, dakika = 0;
    std::cin >> yumurta >> dakika;
    pisir(yumurta, dakika);
}`),
      fark: "Her kaynak için sınıf yazmak gerekmez; tek kullanımlık temizlikte pratiktir. Açma ile kapatma iki ayrı satırda durduğu için biri unutulabilir. Aynı kaynağı birçok yerde açıyorsan kendi sınıfını yaz.",
    },
    oz: [
      "Üç örneğin çıktısını çalıştırmadan yazabildim.",
      "Zamanlayıcının neden ocaktan önce kapandığını açıklayabiliyorum.",
      "std::ofstream ve std::unique_ptr’ın da aynı yöntemle çalıştığını biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.klasor-boyutu",
    ad: "Diskte yeri kim kaplıyor?",
    sure: "40–50 dakika",
    senaryo:
      "Her klasörün kendi dosyalarının boyutu ve üst klasörü veriliyor. Alt klasörlerle birlikte her klasörün toplam boyutunu bul. Klasörlerin kaç kat iç içe olduğunu önceden bilmiyorsun.",
    hedefler: [
      "Üst–alt ilişkisini ağaç olarak saklamak",
      "Bir dalın toplamını özyinelemeyle bulmak",
      "Bilinmeyen üst klasörü zamanında fark etmek",
    ],
    dersler: [
      ["cpp.c09-referanslar", "Referanslar"],
      ["cpp.c07-ozyineleme", "Özyineleme"],
      ["cpp.c16-map", "map ve unordered_map"],
      ["cpp.c21-agac-temelleri", "Ağaç ve ikili arama ağacı"],
    ],
    ornekler: [
      {
        ad: "Üç kat",
        giris: "4\nproje - 10\nresim proje 40\neski resim 25\nkod proje 5",
        cikis: "proje 80\nresim 65\neski 25\nkod 5",
      },
      {
        ad: "Olmayan üst klasör",
        giris: "2\nproje - 10\nresim belge 40",
        cikis: "Üst klasör bulunamadı: belge",
      },
    ],
    adimlar: [
      {
        ad: "Ağacı çiz",
        gorev:
          "Birinci örneği çiz ve toplamları elle bul. resim klasörünün toplamına hangi sayılar girer?",
        ipuclari: ["Kendi 40’ı ile alt klasörü eski’nin 25’i: 65."],
      },
      {
        ad: "Klasörleri sakla",
        gorev:
          "Her klasör için ad, kendi boyutu ve alt klasörlerinin sıra numaralarını tut. Adı sıra numarasına çeviren bir map ekle.",
        ipuclari: [
          "Kök klasörün üstü - ile gösterilir.",
          "Üst klasör map’te yoksa hemen dur.",
        ],
      },
      {
        ad: "Bir dalın toplamını bul",
        gorev:
          "toplam(i) fonksiyonu kendi boyutuna alt klasörlerin toplamlarını eklesin.",
        ipuclari: [
          "Alt klasörü olmayan klasörde döngü hiç dönmez; bitiş koşulu budur.",
        ],
      },
      {
        ad: "Listeyi yazdır",
        gorev: "Klasörleri giriş sırasıyla, toplamlarıyla yazdır.",
        ipuclari: ["Her klasör için toplam fonksiyonunu çağır."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <map>
#include <string>
#include <vector>

struct Klasor {
    std::string ad;
    long long boyut = 0;
    std::vector<int> altlar;
};

// long long toplam(const std::vector<Klasor>& k, int i)

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<Klasor> klasorler;
    std::map<std::string, int> sira;
    // klasörleri oku, üstüne bağla, toplamları yazdır
}`),
    hatalar: [
      {
        hata: "Yalnız doğrudan alt klasörleri toplamak",
        neden:
          "Üç kat iç içe klasörde en alttaki boyut kaybolur: proje için 80 yerine 55 çıkar.",
      },
      {
        hata: "Üst klasörü sira[ust] ile aramak",
        neden:
          "map’te köşeli ayraç, olmayan anahtarı 0 değeriyle ekler. Bilinmeyen klasör sessizce ilk klasöre bağlanır. find ya da contains kullan.",
      },
      {
        hata: "vector içindeki klasörün adresini saklamak",
        neden:
          "vector büyürken öğeleri taşıyabilir; eski adres geçersiz kalır. Sıra numarası bundan etkilenmez.",
      },
    ],
    sinirlar: [
      "Boş klasörün boyutu 0 olabilir; yine listelenir.",
      "Üst klasör, alt klasörden önce verilir. Bu yüzden bir klasör dolaylı olarak kendisine bağlanamaz.",
      "Toplam büyük olabilir; long long kullan.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <map>
#include <string>
#include <vector>

struct Klasor {
    std::string ad;
    long long boyut = 0;
    std::vector<int> altlar;
};

long long toplam(const std::vector<Klasor>& k, int i) {
    long long t = k[i].boyut;
    for (int alt : k[i].altlar) t += toplam(k, alt);
    return t;
}

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<Klasor> klasorler;
    std::map<std::string, int> sira;
    for (int i = 0; i < n; ++i) {
        Klasor k;
        std::string ust;
        std::cin >> k.ad >> ust >> k.boyut;
        if (ust != "-") {
            auto it = sira.find(ust);
            if (it == sira.end()) {
                std::cout << "Üst klasör bulunamadı: " << ust << '\n';
                return 0;
            }
            klasorler[it->second].altlar.push_back(i);
        }
        sira[k.ad] = i;
        klasorler.push_back(k);
    }
    for (int i = 0; i < n; ++i)
        std::cout << klasorler[i].ad << ' ' << toplam(klasorler, i) << '\n';
}`),
    alternatif: {
      ad: "Sondan başa doğru üst klasöre eklemek",
      kod: kod(String.raw`
#include <iostream>
#include <map>
#include <string>
#include <vector>

struct Klasor {
    std::string ad;
    long long toplam = 0;
    int ust = -1;
};

int main() {
    int n = 0;
    std::cin >> n;
    std::vector<Klasor> klasorler;
    std::map<std::string, int> sira;
    for (int i = 0; i < n; ++i) {
        Klasor k;
        std::string ust;
        std::cin >> k.ad >> ust >> k.toplam;
        if (ust != "-") {
            auto it = sira.find(ust);
            if (it == sira.end()) {
                std::cout << "Üst klasör bulunamadı: " << ust << '\n';
                return 0;
            }
            k.ust = it->second;
        }
        sira[k.ad] = i;
        klasorler.push_back(k);
    }
    for (int i = n - 1; i >= 0; --i)
        if (klasorler[i].ust >= 0)
            klasorler[klasorler[i].ust].toplam += klasorler[i].toplam;
    for (const auto& k : klasorler) std::cout << k.ad << ' ' << k.toplam << '\n';
}`),
      fark: "Üst her zaman alttan önce verildiği için sondan başa tek geçiş yeter; her klasöre bir kez bakılır. Özyinelemeli çözüm aynı dalı üstteki her klasör için yeniden toplar, ama girişin sırasına güvenmez.",
    },
    oz: [
      "toplam fonksiyonunun birinci örnekte kaç kez çağrıldığını sayabiliyorum.",
      "Bitiş koşulunun nerede olduğunu gösterebiliyorum.",
      "Bilinmeyen üst klasör için programın neden durduğunu biliyorum.",
    ],
  },
];
