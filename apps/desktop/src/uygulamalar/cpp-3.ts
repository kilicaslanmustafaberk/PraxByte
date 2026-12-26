/** C++ uygulamalı çalışmaları, üçüncü bölüm (0.9.4). Çözümler gerçek derleyiciyle sınanır. */
import { kod, type Uygulama } from "./tip.ts";

export const CPP_3: Uygulama[] = [
  {
    id: "cpp.uygulama.geri-al",
    ad: "Geri al ve yinele",
    sure: "30–40 dakika",
    senaryo:
      "Küçük bir metin düzenleyici yazıyorsun. Kullanıcı sözcük ekliyor, son eklediğini geri alıyor, vazgeçerse yineliyor. Geri aldıktan sonra yeni bir sözcük eklerse eski yineleme geçmişi silinmeli.",
    hedefler: [
      "Son yapılanı ilk geri almak için yığın kullanmak",
      "İki yığın arasında veri taşımak",
      "Boş yığına dokunmadan önce denetlemek",
    ],
    dersler: [
      ["cpp.c06-string-temel", "std::string"],
      ["cpp.c16-vector", "vector"],
      ["cpp.c21-yigin-kuyruk", "Yığın ve kuyruk"],
    ],
    ornekler: [
      {
        ad: "Geri al, yinele",
        giris: "yaz bir\nyaz iki\ngeri\nyinele\ngeri\nson",
        cikis: "bir\nbir iki\nbir\nbir iki\nbir",
      },
      {
        ad: "Geçmiş silinir",
        giris: "yaz bir\ngeri\nyaz iki\nyinele\nson",
        cikis: "bir\n(boş)\niki\nyinelenecek işlem yok",
      },
    ],
    adimlar: [
      {
        ad: "Komutları oku",
        gorev:
          "“son” gelene kadar komut oku. “yaz” komutundan sonra bir sözcük daha oku.",
        ipuclari: [
          'while (std::cin >> komut && komut != "son") iki durumu birlikte ele alır.',
        ],
      },
      {
        ad: "Geri al",
        gorev:
          "Yazılanlardan sonuncuyu çıkar ama kaybetme: yinelenecekler yığınına koy.",
        ipuclari: [
          "Önce boş mu diye bak. Boş yığında top ya da pop tanımsız davranıştır.",
          "pop değer döndürmez; önce top ile oku.",
        ],
      },
      {
        ad: "Yinele",
        gorev: "Geri alınanların sonuncusunu yazılanlara geri taşı.",
        ipuclari: ["Aynı işin tersi: iki kabın yerini değiştir."],
      },
      {
        ad: "Yeni yazıda geçmişi sil",
        gorev:
          "“yaz” komutunda yinelenecekleri boşalt ve her başarılı işlemden sonra metni göster.",
        ipuclari: [
          "Geçmiş silinmezse eski bir sözcük yeni metnin arkasına eklenir.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <stack>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> yazilan;
    std::stack<std::string> geriAlinan;
    std::string komut;
    while (std::cin >> komut && komut != "son") {
        // yaz, geri ve yinele komutlarını burada işle
    }
}`),
    hatalar: [
      {
        hata: "Boş yığında pop çağırmak",
        neden:
          "Program çökebilir ya da rastgele davranabilir. Her pop’tan önce empty ile bak.",
      },
      {
        hata: "Yeni yazıda yineleme geçmişini silmemek",
        neden: "Yinele komutu, artık anlamı kalmamış bir sözcüğü geri getirir.",
      },
      {
        hata: "Geri alınan sözcüğü pop’tan sonra okumaya çalışmak",
        neden:
          "pop’tan sonra tepede başka bir değer vardır ya da hiçbir şey yoktur.",
      },
    ],
    sinirlar: [
      "Hiç yazılmadan “geri” gelebilir.",
      "Bütün sözcükler geri alınınca “(boş)” yazılır.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <stack>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> yazilan;
    std::stack<std::string> geriAlinan;
    std::string komut;
    while (std::cin >> komut && komut != "son") {
        if (komut == "yaz") {
            std::string s;
            std::cin >> s;
            yazilan.push_back(s);
            geriAlinan = {};
        } else if (komut == "geri") {
            if (yazilan.empty()) {
                std::cout << "geri alınacak işlem yok\n";
                continue;
            }
            geriAlinan.push(yazilan.back());
            yazilan.pop_back();
        } else {
            if (geriAlinan.empty()) {
                std::cout << "yinelenecek işlem yok\n";
                continue;
            }
            yazilan.push_back(geriAlinan.top());
            geriAlinan.pop();
        }
        if (yazilan.empty()) std::cout << "(boş)";
        for (std::size_t i = 0; i < yazilan.size(); i++)
            std::cout << (i ? " " : "") << yazilan[i];
        std::cout << "\n";
    }
}`),
    alternatif: {
      ad: "Tek vector ve bir sınır",
      kod: kod(String.raw`
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> hepsi;
    std::size_t gorunen = 0;
    std::string komut;
    while (std::cin >> komut && komut != "son") {
        if (komut == "yaz") {
            std::string s;
            std::cin >> s;
            hepsi.resize(gorunen);
            hepsi.push_back(s);
            gorunen++;
        } else if (komut == "geri") {
            if (gorunen == 0) {
                std::cout << "geri alınacak işlem yok\n";
                continue;
            }
            gorunen--;
        } else {
            if (gorunen == hepsi.size()) {
                std::cout << "yinelenecek işlem yok\n";
                continue;
            }
            gorunen++;
        }
        if (gorunen == 0) std::cout << "(boş)";
        for (std::size_t i = 0; i < gorunen; i++)
            std::cout << (i ? " " : "") << hepsi[i];
        std::cout << "\n";
    }
}`),
      fark: "Sözcükler yer değiştirmez, yalnız “kaçı görünüyor” sayısı ileri geri gider. Daha az taşıma yapar; iki yığın ise ne olduğunu daha açık anlatır.",
    },
    oz: [
      "Geri alma için neden kuyruk değil yığın gerektiğini açıklayabiliyorum.",
      "Yeni yazıda geçmişin neden silindiğini örnekle gösterebiliyorum.",
      "En çok 10 geri alma tutmak için neyi değiştireceğimi biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.odeme",
    ad: "Ödeme türleri: aynı soru, farklı hesap",
    sure: "40–50 dakika",
    senaryo:
      "Bir kasa nakit, kart ve hediye çeki kabul ediyor. Nakitte tutar 5 TL’nin katına aşağı yuvarlanıyor, kartta %2 komisyon ekleniyor, çekte çekin değeri düşülüyor ve sonuç 0’ın altına inmiyor. Yeni ödeme türü eklemek kasanın döngüsünü değiştirmemeli.",
    hedefler: [
      "Ortak bir temel sınıf tanımlamak",
      "Nesneleri unique_ptr ile saklamak",
      "Tür sormadan sanal fonksiyon çağırmak",
    ],
    dersler: [
      ["cpp.c13-kalitim", "Kalıtım"],
      ["cpp.c13-cok-bicimlilik", "Çok biçimlilik"],
      ["cpp.c13-soyut-sinif", "Soyut sınıf"],
      ["cpp.c16-vector", "vector"],
      ["cpp.c19-akilli-pointerlar", "Akıllı pointer’lar"],
    ],
    ornekler: [
      {
        ad: "Üç ödeme",
        giris: "3\nnakit 128\nkart 200\ncek 90 50",
        cikis: "nakit: 125 TL\nkart: 204 TL\nçek: 40 TL\nKasa: 369 TL",
      },
    ],
    adimlar: [
      {
        ad: "Ortak sözleşme",
        gorev:
          "Odeme adlı soyut sınıfta ad() ve tahsil() fonksiyonlarını saf sanal olarak bildir.",
        ipuclari: [
          "Temel sınıf pointer’ı ile silinecek nesneler için yıkıcı da virtual olmalıdır.",
        ],
      },
      {
        ad: "Üç tür",
        gorev:
          "Nakit, Kart ve Cek sınıflarını yaz; her biri kendi hesabını yapsın.",
        ipuclari: [
          "5’in katına aşağı yuvarlamak: tutar − tutar % 5.",
          "Çekte std::max(0, …) eksiye düşmeyi önler.",
        ],
      },
      {
        ad: "Oku ve sakla",
        gorev:
          "Girdideki türe göre make_unique ile nesne üret ve vector’e taşı.",
        ipuclari: [
          "Tür yalnız burada, nesne üretilirken sorulur.",
          "Çekte ikinci bir sayı daha okunur.",
        ],
      },
      {
        ad: "Topla",
        gorev: "Bütün ödemeleri tek döngüde yazdır ve kasayı topla.",
        ipuclari: [
          "Döngüde if ile tür sorman gerekiyorsa tasarım amacını yitirmiştir.",
        ],
      },
    ],
    baslangic: kod(String.raw`
#include <algorithm>
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Odeme {
public:
    virtual ~Odeme() = default;
    virtual std::string ad() const = 0;
    virtual int tahsil() const = 0;
};

int main() {
    int n;
    std::cin >> n;
    std::vector<std::unique_ptr<Odeme>> liste;
    // Ödemeleri oku, uygun türde nesne üret, sonra hepsini yazdır
}`),
    hatalar: [
      {
        hata: "vector<Odeme> kullanmak",
        neden:
          "Soyut sınıfın nesnesi olmaz. Somut bir temel sınıf olsaydı da türemiş bölüm kesilirdi (nesne dilimlenmesi).",
      },
      {
        hata: "Temel sınıfta sanal yıkıcı yazmamak",
        neden:
          "Türemiş nesneyi temel pointer’la silmek tanımsız davranış olur.",
      },
      {
        hata: "override yazmamak",
        neden:
          "İmza uymadığında derleyici uyarmaz; sınıf soyut kalır ya da yanlış sürüm çağrılır.",
      },
    ],
    sinirlar: [
      "Çekin değeri tutardan büyük olabilir; tahsilat 0 olur.",
      "Hiç ödeme yoksa kasa 0’dır.",
    ],
    cozum: kod(String.raw`
#include <algorithm>
#include <iostream>
#include <memory>
#include <string>
#include <utility>
#include <vector>

class Odeme {
public:
    virtual ~Odeme() = default;
    virtual std::string ad() const = 0;
    virtual int tahsil() const = 0;
};

class Nakit : public Odeme {
public:
    explicit Nakit(int t) : tutar(t) {}
    std::string ad() const override { return "nakit"; }
    int tahsil() const override { return tutar - tutar % 5; }
private:
    int tutar;
};

class Kart : public Odeme {
public:
    explicit Kart(int t) : tutar(t) {}
    std::string ad() const override { return "kart"; }
    int tahsil() const override { return tutar + tutar * 2 / 100; }
private:
    int tutar;
};

class Cek : public Odeme {
public:
    Cek(int t, int d) : tutar(t), deger(d) {}
    std::string ad() const override { return "çek"; }
    int tahsil() const override { return std::max(0, tutar - deger); }
private:
    int tutar;
    int deger;
};

int main() {
    int n;
    std::cin >> n;
    std::vector<std::unique_ptr<Odeme>> liste;
    for (int i = 0; i < n; i++) {
        std::string tur;
        int tutar;
        std::cin >> tur >> tutar;
        if (tur == "nakit") {
            liste.push_back(std::make_unique<Nakit>(tutar));
        } else if (tur == "kart") {
            liste.push_back(std::make_unique<Kart>(tutar));
        } else {
            int deger;
            std::cin >> deger;
            liste.push_back(std::make_unique<Cek>(tutar, deger));
        }
    }
    int kasa = 0;
    for (const auto& o : liste) {
        std::cout << o->ad() << ": " << o->tahsil() << " TL\n";
        kasa += o->tahsil();
    }
    std::cout << "Kasa: " << kasa << " TL\n";
}`),
    alternatif: {
      ad: "Tür alanı ve switch",
      kod: kod(String.raw`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

enum class Tur { nakit, kart, cek };
struct Odeme {
    Tur tur;
    int tutar;
    int deger = 0;
};

int tahsil(const Odeme& o) {
    switch (o.tur) {
        case Tur::nakit: return o.tutar - o.tutar % 5;
        case Tur::kart: return o.tutar + o.tutar * 2 / 100;
        case Tur::cek: return std::max(0, o.tutar - o.deger);
    }
    return 0;
}

int main() {
    int n;
    std::cin >> n;
    std::vector<Odeme> liste;
    std::vector<std::string> adlar;
    for (int i = 0; i < n; i++) {
        std::string tur;
        Odeme o{Tur::nakit, 0};
        std::cin >> tur >> o.tutar;
        if (tur == "kart") o.tur = Tur::kart;
        if (tur == "cek") {
            o.tur = Tur::cek;
            std::cin >> o.deger;
            tur = "çek";
        }
        liste.push_back(o);
        adlar.push_back(tur);
    }
    int kasa = 0;
    for (std::size_t i = 0; i < liste.size(); i++) {
        std::cout << adlar[i] << ": " << tahsil(liste[i]) << " TL\n";
        kasa += tahsil(liste[i]);
    }
    std::cout << "Kasa: " << kasa << " TL\n";
}`),
      fark: "Türler az ve değişmiyorsa daha kısadır. Yeni tür eklenince enum, switch ve okuma bölümü birlikte değişir; ilk çözümde yeni sınıf ve üretim satırı yeter.",
    },
    oz: [
      "Döngüde neden tür sormadığımı açıklayabiliyorum.",
      "unique_ptr yerine doğrudan nesne koysaydım ne olacağını söyleyebiliyorum.",
      "Havale türünü eklemek için hangi satırları yazacağımı biliyorum.",
    ],
  },
  {
    id: "cpp.uygulama.ayarlar",
    ad: "Ayar satırlarını güvenle okuma",
    sure: "30–40 dakika",
    senaryo:
      "Bir oyunun ayarları “ad=değer” satırlarıyla geliyor. Kullanıcı dosyayı elle değiştirdiği için bozuk satır olabilir. Geçerli ayarları ada göre sırala, bozuk satırların numarasını bildir, programı durdurma.",
    hedefler: [
      "Satırı ayırıcıdan ikiye bölmek",
      "Sayıya çevirme hatasını yakalamak",
      "Aynı ad yinelenince son değeri tutmak",
    ],
    dersler: [
      ["cpp.c06-getline", "getline"],
      ["cpp.c15-istisnalar", "İstisnalar"],
      ["cpp.c16-map", "map"],
    ],
    ornekler: [
      {
        ad: "Bir bozuk satır",
        giris: "ses=70\nparlaklik=yuksek\nhiz=3\nses=55",
        cikis: "2. satır okunamadı\nhiz = 3\nses = 55",
      },
    ],
    adimlar: [
      {
        ad: "Satır satır oku",
        gorev:
          "getline ile bütün satırları oku ve satır numarasını say. Boş satırı atla.",
        ipuclari: [
          "Numara boş satırlarda da artmalıdır; kullanıcı dosyadaki yeri arar.",
        ],
      },
      {
        ad: "İkiye böl",
        gorev:
          "Eşittir işaretinin yerini find ile bul, solunu ad, sağını değer olarak al.",
        ipuclari: [
          "find bulamazsa std::string::npos verir. Önce bunu denetle.",
          "Ad boşsa satır bozuktur.",
        ],
      },
      {
        ad: "Sayıya çevir",
        gorev: "std::stoi ile çevir; hata olursa satırı bildir ve devam et.",
        ipuclari: [
          'stoi("12abc") hata vermez, 12 döndürür. İkinci parametresi kaç karakter okunduğunu söyler.',
          "try bloğu döngünün içinde olmalıdır.",
        ],
      },
      {
        ad: "Sıralı yazdır",
        gorev: "Ayarları std::map içinde tut ve sonunda yazdır.",
        ipuclari: ["ayar[ad] = deger eski değerin üzerine yazar."],
      },
    ],
    baslangic: kod(String.raw`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> ayar;
    std::string satir;
    int no = 0;
    while (std::getline(std::cin, satir)) {
        no++;
        // Satırı böl, sayıya çevir, bozuksa numarasını yaz
    }
}`),
    hatalar: [
      {
        hata: "npos denetlemeden substr çağırmak",
        neden: "Eşittir işareti olmayan satırda ad ve değer anlamsız çıkar.",
      },
      {
        hata: "Yalnız stoi’nin hata vermesine güvenmek",
        neden: "“70x” yazımı sessizce 70 diye okunur.",
      },
      {
        hata: "try bloğunu döngünün dışına koymak",
        neden: "İlk bozuk satırdan sonraki geçerli ayarlar hiç okunmaz.",
      },
    ],
    sinirlar: [
      "“=5” satırında ad yoktur.",
      "int’e sığmayan sayı da bozuk satır sayılır.",
    ],
    cozum: kod(String.raw`
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>

int main() {
    std::map<std::string, int> ayar;
    std::string satir;
    int no = 0;
    while (std::getline(std::cin, satir)) {
        no++;
        if (satir.empty()) continue;
        try {
            const std::size_t yer = satir.find('=');
            if (yer == std::string::npos || yer == 0)
                throw std::invalid_argument("biçim");
            const std::string deger = satir.substr(yer + 1);
            std::size_t okunan = 0;
            const int sayi = std::stoi(deger, &okunan);
            if (okunan != deger.size())
                throw std::invalid_argument("artık");
            ayar[satir.substr(0, yer)] = sayi;
        } catch (const std::exception&) {
            std::cout << no << ". satır okunamadı\n";
        }
    }
    for (const auto& a : ayar)
        std::cout << a.first << " = " << a.second << "\n";
}`),
    alternatif: {
      ad: "optional döndüren fonksiyon",
      kod: kod(String.raw`
#include <iostream>
#include <map>
#include <optional>
#include <stdexcept>
#include <string>
#include <utility>

using Ayar = std::pair<std::string, int>;

std::optional<Ayar> coz(const std::string& satir) {
    const std::size_t yer = satir.find('=');
    if (yer == std::string::npos || yer == 0) return std::nullopt;
    const std::string deger = satir.substr(yer + 1);
    try {
        std::size_t okunan = 0;
        const int sayi = std::stoi(deger, &okunan);
        if (okunan != deger.size()) return std::nullopt;
        return Ayar{satir.substr(0, yer), sayi};
    } catch (const std::exception&) {
        return std::nullopt;
    }
}

int main() {
    std::map<std::string, int> ayar;
    std::string satir;
    for (int no = 1; std::getline(std::cin, satir); no++) {
        if (satir.empty()) continue;
        if (const auto a = coz(satir)) ayar[a->first] = a->second;
        else std::cout << no << ". satır okunamadı\n";
    }
    for (const auto& a : ayar)
        std::cout << a.first << " = " << a.second << "\n";
}`),
      fark: "Çözümleme ayrı bir fonksiyona geçti ve tek başına denenebilir. Bozuk satır beklenen bir durum olduğu için sonuç türünde görünmesi daha açıktır.",
    },
    oz: [
      "stoi’nin hangi iki durumda hata verdiğini söyleyebiliyorum.",
      "“70x” satırının neden bozuk sayıldığını açıklayabiliyorum.",
      "Satır başındaki # ile açıklama yazmayı nasıl ekleyeceğimi biliyorum.",
    ],
  },
];
